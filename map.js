// The Farzii map. It draws OpenStreetMap data in our own two materials, so there
// is no map library to load. The route comes from the order. If the street data
// cannot load, the route and both places still show.
import {icon} from './desk-icons.js';

const SOURCE='https://tiles.openfreemap.org/planet';
const SIZE=512,DEEPEST=14,UNITS=4096,HOME=SIZE*2**DEEPEST;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
export const world=({lat,lng})=>({x:(lng+180)/360,y:(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2});
export const placed=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<85&&Math.abs(p.lng)<=180;
// The order stores its route as an encoded polyline with five decimals.
export function unpack(line){
    const points=[];
    if(typeof line!=='string'||!/^[?-~]{4,}$/.test(line))return points;
    let i=0,lat=0,lng=0;
    const next=()=>{
        let shift=0,value=0,c;
        do{c=line.charCodeAt(i++)-63;value|=(c&31)<<shift;shift+=5;}while(c>=32&&i<line.length&&shift<30);
        return value&1?~(value>>1):value>>1;
    };
    while(i<line.length){lat+=next();lng+=next();points.push({lat:lat/1e5,lng:lng/1e5});}
    return points.every(placed)?points:[];
}

// ── Street data: a small reader for the vector tile format ──
const text=new TextDecoder();
function reader(bytes){
    let at=0;
    const int=()=>{let n=0,shift=1,c;do{c=bytes[at++];n+=(c&127)*shift;shift*=128;}while(c>127);return n;};
    const each=(end,visit)=>{
        while(at<end){
            const key=int(),kind=key&7,field=key>>>3;
            if(kind===2){const stop=int()+at;visit(field,at,stop);at=stop;}
            else if(kind===0)visit(field,int());
            else{const from=at;at+=kind===5?4:8;visit(field,from,at);}
        }
    };
    return {int,each,seek(n){at=n;},get at(){return at;}};
}
const zig=n=>n%2?-(n+1)/2:n/2;
const wanted=new Set(['water','park','landcover','landuse','building','transportation','transportation_name','place']);
const roads={motorway:3,trunk:3,primary:3,secondary:2,tertiary:2,minor:1,service:0,track:0,path:0,rail:4,transit:4};
const areas={wood:'green',grass:'green',park:'green',pitch:'green',cemetery:'green',playground:'green',school:'campus',college:'campus',university:'campus',hospital:'campus',retail:'busy',commercial:'busy'};
function parse(bytes){
    const r=reader(bytes),out={water:new Path2D(),green:new Path2D(),campus:new Path2D(),busy:new Path2D(),
        roads:Array.from({length:5},()=>new Path2D()),towers:new Map(),places:[],names:[]};
    const layer=(from,to)=>{
        let name='',extent=UNITS;const keys=[],values=[],features=[];
        r.seek(from);
        r.each(to,(field,a,b)=>{
            if(field===1)name=text.decode(bytes.subarray(a,b));
            else if(field===2)features.push([a,b]);
            else if(field===3)keys.push(text.decode(bytes.subarray(a,b)));
            else if(field===4)values.push([a,b]);
            else if(field===5)extent=a;
        });
        if(!wanted.has(name))return;
        const zoom=UNITS/extent,cache=[],view=new DataView(bytes.buffer,bytes.byteOffset);
        const value=n=>{
            if(n in cache)return cache[n];
            let v;const [a,b]=values[n];
            r.seek(a);r.each(b,(kind,c,d)=>{v=kind===1?text.decode(bytes.subarray(c,d)):kind===2?view.getFloat32(c,true):kind===3?view.getFloat64(c,true):kind===6?zig(c):c;});
            return cache[n]=v;
        };
        for(const [a,b] of features){
            let tags,shape,type=0;
            r.seek(a);r.each(b,(field,c,d)=>{if(field===2)tags=[c,d];else if(field===3)type=c;else if(field===4)shape=[c,d];});
            if(!shape)continue;
            const props={};
            if(tags){
                const pairs=[];r.seek(tags[0]);while(r.at<tags[1])pairs.push(r.int());
                for(let n=0;n+1<pairs.length;n+=2)props[keys[pairs[n]]]=value(pairs[n+1]);
            }
            const kind=props.class,label=props['name:en']||props['name:latin']||props.name;
            let path,line;
            if(name==='water')path=out.water;
            else if(name==='park')path=out.green;
            else if(name==='landcover'||name==='landuse')path=out[areas[kind]];
            else if(name==='building'){
                const tall=clamp(Math.round((props.render_height||5)/4)*4,4,60);
                if(!out.towers.has(tall))out.towers.set(tall,new Path2D());
                path=out.towers.get(tall);
            }else if(name==='transportation')path=type===2&&props.brunnel!=='tunnel'?out.roads[roads[kind]]:null;
            else if(label)line=[];
            if(!path&&!line)continue;
            let x=0,y=0;
            r.seek(shape[0]);
            while(r.at<shape[1]){
                const command=r.int(),what=command&7,times=command>>>3;
                if(what===7){path?.closePath();continue;}
                for(let n=0;n<times;n++){
                    x+=zig(r.int())*zoom;y+=zig(r.int())*zoom;
                    if(line)line.push([x,y]);
                    else if(what===1)path.moveTo(x,y);else path.lineTo(x,y);
                }
            }
            if(name==='place'&&line)out.places.push({label,x,y,rank:(kind==='suburb'?0:kind==='quarter'?1:kind==='neighbourhood'?2:-1)*100+(props.rank||0)});
            else if(line?.length>1)out.names.push({label,line,rank:3-(roads[kind]??0)});
        }
    };
    const layers=[];
    r.each(bytes.length,(field,a,b)=>{if(field===3)layers.push([a,b]);});
    for(const [a,b] of layers)layer(a,b);
    out.places.sort((a,b)=>a.rank-b.rank);out.names.sort((a,b)=>a.rank-b.rank);
    out.towers=[...out.towers].sort((a,b)=>a[0]-b[0]);
    return out;
}

const store=new Map();
let address,failedAt=0;
async function template(){
    const reply=await fetch(SOURCE,{credentials:'omit',referrerPolicy:'origin',signal:AbortSignal.timeout(12000)});
    const url=(await reply.json()).tiles?.[0];
    if(!/^https:\/\/tiles\.openfreemap\.org\/[\w./{}-]+$/.test(url||''))throw Error('Unexpected map source');
    return url;
}
function tile(z,x,y,done){
    const key=z+'/'+x+'/'+y,known=store.get(key);
    if(known){store.delete(key);store.set(key,known);return known.map;}
    if(Date.now()-failedAt<8000)return null;
    const entry={map:null};store.set(key,entry);
    (async()=>{
        try{
            const url=await (address??=template());
            const reply=await fetch(url.replace('{z}',z).replace('{x}',x).replace('{y}',y),{credentials:'omit',referrerPolicy:'origin',signal:AbortSignal.timeout(20000)});
            if(!reply.ok)throw Error('No tile');
            entry.map=parse(new Uint8Array(await reply.arrayBuffer()));
            failedAt=0;done(true);
        }catch{
            store.delete(key);address=undefined;
            failedAt=Date.now();done(false);
        }
    })();
    for(const old of store.keys()){if(store.size<=28)break;if(store.get(old).map)store.delete(old);}
    return null;
}

const ink={land:'#f6f3ef',busy:'#f1ede8',campus:'#f3ece9',green:'#d6ebcd',water:'#bfe0f5',edge:'#e3dcd5',
    roads:['#ffffff','#ffffff','#ffffff','#ffe3a3','#eee7e0'],wall:'#e6dfd8',roof:'#efe9e3',place:'#2e0c01',street:'#7a6a60',halo:'#ffffff'};
const wide=[1.3,3.4,5.6,8.4,1.1];

export function createMap(){
    const el=document.createElement('div');
    el.className='map';
    el.innerHTML='<canvas aria-hidden="true"></canvas><svg class="map-route" aria-hidden="true"><g><path/></g></svg>'+
        '<span class="pin kitchen-pin" aria-hidden="true"><i>'+icon('utensils')+'</i></span><span class="pin home-pin" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="m3.500 11 8.500-7.500L20.500 11M6 9.500V20h12V9.500"/></svg></i></span>'+
        '<span class="pin me-pin" aria-hidden="true" hidden><i></i></span>'+
        '<p class="map-note" role="status" hidden>Street map didn’t load</p><small class="credit">© OpenStreetMap, OpenMapTiles, OpenFreeMap</small>';
    const canvas=el.querySelector('canvas'),pen=canvas.getContext('2d',{alpha:false}),group=el.querySelector('.map-route g');
    const pins=[el.querySelector('.kitchen-pin'),el.querySelector('.home-pin'),el.querySelector('.me-pin')];
    let w=0,h=0,dpr=1,cam={x:.5,y:.5,z:12},spots=[],line=[],key='',me=null,frame=0,flight=0,drawn=null,cost=0,drawnAt=0,watch=null;
    let pad={top:20,right:20,bottom:20,left:20},close='route',wide='route',free=false,retry=0;

    const px=()=>SIZE*2**cam.z;
    const spot=p=>({x:(p.x-cam.x)*px()+w/2,y:(p.y-cam.y)*px()+h/2});
    function paint(){
        const deep=clamp(Math.floor(cam.z+.4),10,DEEPEST),many=2**deep,size=px()/many,unit=size/UNITS,tiles=[];
        pen.setTransform(dpr,0,0,dpr,0,0);pen.fillStyle=ink.land;pen.fillRect(0,0,w,h);
        const left=cam.x*many-w/2/size,top=cam.y*many-h/2/size;
        for(let x=Math.floor(left);x<=left+w/size;x++)for(let y=Math.floor(top);y<=top+h/size;y++){
            const map=y>=0&&y<many&&tile(deep,((x%many)+many)%many,y,arrived);
            // A map kept from last time never "arrives", so say it is here.
            if(map&&watch&&!watch.seen){watch.seen=true;setTimeout(()=>watch.loaded(true));}
            if(map)tiles.push({map,x:(x-left)*size,y:(y-top)*size});
        }
        const on=(t,up=0)=>pen.setTransform(dpr*unit,0,0,dpr*unit,dpr*t.x,dpr*(t.y-up));
        for(const part of ['busy','campus','green','water']){pen.fillStyle=ink[part];for(const t of tiles){on(t);pen.fill(t.map[part]);}}
        pen.lineCap=pen.lineJoin='round';
        const grow=1.55**(cam.z-14.4);
        for(const edge of [true,false])for(const n of [4,0,1,2,3]){
            if(edge&&n<1||n===0&&cam.z<14.2||n===4&&edge)continue;
            pen.strokeStyle=edge?ink.edge:ink.roads[n];pen.lineWidth=(Math.max(.7,wide[n]*grow)+(edge?2.4:0))/unit;
            for(const t of tiles){on(t);pen.stroke(t.map.roads[n]);}
        }
        // Buildings stand up as you come closer.
        const near=clamp((cam.z-14.1)/.7,0,1);
        if(near>0){
            const lat=Math.atan(Math.sinh(Math.PI*(1-2*cam.y))),metre=px()/(40075016*Math.cos(lat))*.75*near;
            pen.globalAlpha=near;
            for(const t of tiles)for(const [tall,shape] of t.map.towers){
                const up=tall*metre,steps=Math.min(7,Math.ceil(up/2));
                pen.fillStyle=ink.wall;
                for(let n=0;n<steps;n++){on(t,up*n/steps);pen.fill(shape);}
                pen.fillStyle=ink.roof;on(t,up);pen.fill(shape);
            }
            pen.globalAlpha=1;
        }
        // Behind the page's own words the map stays quiet.
        if(live())names(tiles,unit);
        drawn={...cam};canvas.style.transform='';
    }
    function names(tiles,unit){
        pen.setTransform(dpr,0,0,dpr,0,0);pen.textAlign='center';pen.textBaseline='middle';pen.lineJoin='round';
        const taken=[...spots,me].filter(Boolean).map(p=>{const s=spot(p);return [s.x-24,s.y-24,s.x+24,s.y+24];}),said=new Set();
        const room=(x,y,a,b)=>{
            const box=[x-a,y-b,x+a,y+b];
            if(box[0]<4||box[2]>w-4||box[1]<4||box[3]>h-4||taken.some(t=>box[0]<t[2]&&box[2]>t[0]&&box[1]<t[3]&&box[3]>t[1]))return false;
            taken.push(box);return true;
        };
        const write=(label,color)=>{pen.strokeStyle=ink.halo;pen.lineWidth=4;pen.strokeText(label,0,0);pen.fillStyle=color;pen.fillText(label,0,0);};
        pen.font='650 13px Outfit,system-ui,sans-serif';
        for(const t of tiles)for(const p of t.map.places){
            if(p.rank>=200&&cam.z<14.3||p.rank>=100&&cam.z<12.6||said.has(p.label))continue;
            const x=t.x+p.x*unit,y=t.y+p.y*unit,half=pen.measureText(p.label).width/2+8;
            if(!room(x,y,half,14))continue;
            said.add(p.label);pen.save();pen.translate(x,y);write(p.label,ink.place);pen.restore();
        }
        if(cam.z<14.4)return;
        pen.font='600 10.5px Geist,system-ui,sans-serif';
        for(const t of tiles)for(const {label,line} of t.map.names){
            if(said.has(label)||label.length>30)continue;
            const need=pen.measureText(label).width+14,points=line.map(([x,y])=>[t.x+x*unit,t.y+y*unit]);
            let total=0;const steps=points.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-points[i][0],p[1]-points[i][1]);total+=d;return d;});
            if(total<need)continue;
            const at=want=>{for(let i=0;i<steps.length;i++){if(want<=steps[i]){const k=want/(steps[i]||1);return [points[i][0]+(points[i+1][0]-points[i][0])*k,points[i][1]+(points[i+1][1]-points[i][1])*k];}want-=steps[i];}return points.at(-1);};
            const a=at((total-need)/2),b=at((total+need)/2);
            if(Math.hypot(b[0]-a[0],b[1]-a[1])<need*.965)continue;
            let turn=Math.atan2(b[1]-a[1],b[0]-a[0]);if(Math.abs(turn)>Math.PI/2)turn+=Math.PI;
            const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
            if(!room(x,y,Math.abs(Math.cos(turn))*need/2+6,Math.abs(Math.sin(turn))*need/2+9))continue;
            said.add(label);pen.save();pen.translate(x,y);pen.rotate(turn);write(label,ink.street);pen.restore();
        }
    }
    function overlay(){
        if(spots[0]){
            const from=spot(spots[0]);
            group.style.transform='translate('+from.x+'px,'+from.y+'px) scale('+px()/HOME+')';
        }
        [spots[0],spots[1],me].forEach((p,i)=>{if(p){const s=spot(p);pins[i].style.transform='translate('+s.x+'px,'+s.y+'px)';}});
    }
    // Slow phones slide the last picture along and redraw it a few times a second.
    function render(){
        frame=0;
        if(!w||!h||!el.isConnected)return;
        overlay();
        if(watch&&(cam.x!==watch.x||cam.y!==watch.y)){watch.x=cam.x;watch.y=cam.y;watch.moving();}
        const now=performance.now();
        if(drawn&&cost>13&&now-drawnAt<110&&(flight||grip.size)){
            const k=2**(cam.z-drawn.z);
            canvas.style.transform='translate('+(drawn.x-cam.x)*px()+'px,'+(drawn.y-cam.y)*px()+'px) scale('+k+')';
            clearTimeout(retry);retry=setTimeout(ask,120);
            return;
        }
        paint();drawnAt=performance.now();cost=cost*.6+(drawnAt-now)*.4;
    }
    const ask=()=>{frame||=requestAnimationFrame(render);};
    let coming;
    function arrived(ok){
        watch?.loaded(ok);
        el.querySelector('.map-note').hidden=ok;
        clearTimeout(coming);coming=setTimeout(ask,ok?30:9000);
    }
    const online=()=>{failedAt=0;ask();};
    addEventListener('online',online);

    function frameOf(points){
        const xs=points.map(p=>p.x),ys=points.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
        const z=clamp(Math.min(Math.log2(Math.max(40,w-pad.left-pad.right)/SIZE/Math.max(x1-x0,1e-7)),Math.log2(Math.max(40,h-pad.top-pad.bottom)/SIZE/Math.max(y1-y0,1e-7))),10.5,close==='route'?16:15.6);
        const scale=SIZE*2**z;
        return {z,x:(x0+x1)/2+(pad.right-pad.left)/2/scale,y:(y0+y1)/2+(pad.bottom-pad.top)/2/scale};
    }
    const goal=()=>frameOf(close==='kitchen'?[spots[0]]:close==='home'?[spots[1]]:close==='me'&&me?[me]:line.length?line:spots);
    function fly(to,ms=1300){
        cancelAnimationFrame(flight);flight=0;
        if(calm.matches||!ms||!w){cam={...to};ask();return;}
        const from={...cam},began=performance.now(),far=Math.hypot(to.x-from.x,to.y-from.y)*px()>Math.max(w,h)*2;
        const step=now=>{
            const p=clamp((now-began)/ms,0,1),e=p<.5?4*p**3:1-(-2*p+2)**3/2;
            cam={z:from.z+(to.z-from.z)*e-(far?Math.sin(p*Math.PI)*.8:0),x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e};
            flight=p<1&&el.isConnected?requestAnimationFrame(step):0;ask();
        };
        flight=requestAnimationFrame(step);
    }
    const settle=ms=>{if(spots.length){free=false;el.classList.remove('moved');fly(goal(),ms);}};
    new ResizeObserver(()=>{
        const box=el.getBoundingClientRect();
        if(!box.width||Math.round(box.width)===w&&Math.round(box.height)===h)return;
        const first=!w;
        w=Math.round(box.width);h=Math.round(box.height);dpr=Math.min(2,devicePixelRatio||1);
        canvas.width=w*dpr;canvas.height=h*dpr;drawn=null;
        if(spots.length){
            if(first&&!calm.matches){const to=goal();cam={...to,z:to.z-.7};fly(to,1500);}
            else if(!free)settle(700);
        }
        if(!flight)render();
    }).observe(el);

    // Fingers: drag, throw, pinch, double tap and the wheel. Only when opened up.
    const grip=new Map();let speed=[0,0],lastTap=0;
    const live=()=>el.classList.contains('open');
    const moved=()=>{free=true;el.classList.add('moved');};
    function zoomAt(by,x=w/2,y=h/2){
        const z=clamp(cam.z+by,10,18),before=px();cam.z=z;
        const k=1/before-1/px();cam.x+=(x-w/2)*k;cam.y+=(y-h/2)*k;
    }
    el.addEventListener('pointerdown',e=>{
        if(!live()||e.target.closest('button,a'))return;
        el.setPointerCapture(e.pointerId);cancelAnimationFrame(flight);flight=0;speed=[0,0];
        grip.set(e.pointerId,{x:e.clientX,y:e.clientY,at:performance.now()});
    });
    el.addEventListener('pointermove',e=>{
        const old=grip.get(e.pointerId);if(!old)return;
        const others=[...grip].filter(([id])=>id!==e.pointerId).map(([,p])=>p),dx=e.clientX-old.x,dy=e.clientY-old.y,box=el.getBoundingClientRect();
        if(others[0]){
            const o=others[0],a=Math.hypot(old.x-o.x,old.y-o.y),b=Math.hypot(e.clientX-o.x,e.clientY-o.y);
            if(a>8&&b>8)zoomAt(Math.log2(b/a),(e.clientX+o.x)/2-box.left,(e.clientY+o.y)/2-box.top);
            cam.x-=dx/2/px();cam.y-=dy/2/px();speed=[0,0];
        }else{
            cam.x-=dx/px();cam.y-=dy/px();
            const time=Math.max(1,performance.now()-old.at);speed=[speed[0]*.6+dx/time*.4,speed[1]*.6+dy/time*.4];
        }
        Object.assign(old,{x:e.clientX,y:e.clientY,at:performance.now()});
        if(Math.abs(dx)+Math.abs(dy)>1)moved();
        ask();
    });
    const drop=e=>{
        const last=grip.get(e.pointerId);if(!last)return;
        grip.delete(e.pointerId);
        const box=el.getBoundingClientRect(),now=performance.now(),still=Math.hypot(...speed)<.08;
        if(e.type==='pointerup'&&still&&!grip.size){
            if(now-lastTap<300){const from={...cam};zoomAt(1,e.clientX-box.left,e.clientY-box.top);const to={...cam};cam=from;moved();fly(to,320);lastTap=0;return;}
            lastTap=now;
        }
        if(!grip.size&&!still&&now-last.at<60&&!calm.matches){
            let before=now;
            const glide=t=>{
                const gap=Math.min(40,t-before);before=t;
                cam.x-=speed[0]*gap/px();cam.y-=speed[1]*gap/px();speed=speed.map(v=>v*.94**(gap/16));
                flight=Math.hypot(...speed)>.02?requestAnimationFrame(glide):0;ask();
            };
            flight=requestAnimationFrame(glide);
        }else ask();
    };
    el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop);
    el.addEventListener('wheel',e=>{
        if(!live())return;
        e.preventDefault();cancelAnimationFrame(flight);flight=0;
        const box=el.getBoundingClientRect();zoomAt(clamp(-e.deltaY/300,-.5,.5),e.clientX-box.left,e.clientY-box.top);moved();ask();
    },{passive:false});

    return {
        el,
        // focus: 'kitchen', 'route' or 'home'. A new order or stage moves the camera.
        show({id,kitchen,home,route,focus}){
            const next=id+focus,fresh=!key.startsWith(id);
            if(next===key)return;
            key=next;close=focus;
            if(fresh){
                spots=[world(kitchen),world(home)];me=null;pins[2].hidden=true;
                line=unpack(route).map(world);
                el.classList.toggle('guess',!line.length);
                const points=line.length?[spots[0],...line,spots[1]]:spots;
                const d=points.map((p,i)=>(i?'L':'M')+((p.x-spots[0].x)*HOME).toFixed(1)+' '+((p.y-spots[0].y)*HOME).toFixed(1)).join('');
                for(const path of group.children)path.setAttribute('d',d);
                line=points;
                if(w){const to=goal();cam={...to,z:to.z-.7};drawn=null;}
            }
            // Before pickup only the restaurant matters, so the rest stays off the map.
            el.classList.toggle('to-kitchen',focus==='kitchen');
            wide=focus==='kitchen'?focus:'route';
            settle(1400);
        },
        frame(padding,open){
            pad=padding;el.classList.toggle('open',open);
            if(!open&&close==='me')close=wide;
            free=false;settle(700);
        },
        whole(){close=wide;settle(700);},
        zoom(by){const from={...cam};zoomAt(by);const to={...cam};cam=from;moved();fly(to,260);},
        // Choosing a place: the map moves under a pin that stays in the middle.
        pick(p,see){
            if(see)watch=see;
            // The map failed a moment ago: say so now, and look again shortly.
            if(see&&Date.now()-failedAt<8000){setTimeout(()=>see.loaded(false));setTimeout(ask,8100);}
            const to={...world(p),z:Math.max(16,w?cam.z:0)};
            free=true;el.classList.remove('moved');
            if(w&&!see)fly(to,900);else{cam=to;ask();}
        },
        centre:()=>({lat:Math.atan(Math.sinh(Math.PI*(1-2*cam.y)))*180/Math.PI,lng:cam.x*360-180}),
        // The nearest street and neighbourhood that the map has a name for.
        about(){
            const many=2**DEEPEST,metre=1/(40075016*Math.cos(Math.atan(Math.sinh(Math.PI*(1-2*cam.y))))),near={street:[120*metre],place:[2500*metre]};
            const check=(kind,label,x,y)=>{const d=Math.hypot(x-cam.x,y-cam.y);if(d<near[kind][0])near[kind]=[d,label];};
            for(const [id,{map}] of store){
                const [z,x,y]=id.split('/').map(Number);
                if(!map||z!==DEEPEST||Math.abs(x-cam.x*many)>3||Math.abs(y-cam.y*many)>3)continue;
                const at=(a,b)=>[(x+a/UNITS)/many,(y+b/UNITS)/many];
                for(const p of map.places)if(p.rank>=0)check('place',p.label,...at(p.x,p.y));
                for(const {label,line} of map.names)for(const p of line)check('street',label,...at(...p));
            }
            return {street:near.street[1],place:near.place[1]};
        },
        me(p){me=world(p);pins[2].hidden=false;close='me';settle(900);},
        stop(){removeEventListener('online',online);cancelAnimationFrame(flight);cancelAnimationFrame(frame);clearTimeout(coming);clearTimeout(retry);el.remove();}
    };
}
