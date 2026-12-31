// Two ways to play with him. His wardrobe: what you choose, he wears everywhere,
// in the logo, on the street and on the scooter that brings the food. And a
// ride over Bengaluru's potholes for the minutes a kitchen needs to cook.
import {gear,riderMark} from './logo.js';
import {scooterArt,dabba,street} from './road.js';
import {buzz,chime} from '../feel.js';

const root=document.documentElement;
const paints={orange:['Orange','#ff5a1c'],red:['Red','#d3200b'],amber:['Yellow','#ffb020'],cream:['Cream','#f6e6d8']};
const hats={none:'Just him',pagdi:'Pagdi',taj:'Crown',topi:'Cap',phool:'Flower'},faces={none:'Bare face',chashma:'Shades',mooch:'Moustache'};
const sets={hat:hats,face:faces,paint:paints};
let look={hat:'none',face:'none',paint:'orange'};
try{
    const kept=JSON.parse(localStorage.getItem('farzii-look')||'{}');
    for(const k in sets)if(Object.hasOwn(sets[k],kept[k]))look[k]=kept[k];
}catch{/* He starts plain. */}
export function wear(yes=true){
    for(const k of ['hat','face'])if(yes&&look[k]!=='none')root.dataset[k]=look[k];else delete root.dataset[k];
    if(yes)root.style.setProperty('--ride',paints[look.paint][1]);else root.style.removeProperty('--ride');
}
export function choose(kind,value){
    if(!Object.hasOwn(sets[kind]||{},value))return;
    look[kind]=value;wear();
    try{localStorage.setItem('farzii-look',JSON.stringify(look));}catch{/* For this visit only. */}
}
export function surprise(){
    for(const k in sets){const all=Object.keys(sets[k]).filter(v=>v!==look[k]);choose(k,all[Math.floor(Math.random()*all.length)]);}
}
const rider='<span class="mini"><span class="who">'+riderMark+'</span>'+scooterArt+'</span>';
const face=(kind,v)=>kind==='paint'?'<i style="background:'+paints[v][1]+'"></i>':
    '<svg viewBox="222 -24 48 56" aria-hidden="true"><circle cx="246" cy="13.7" r="15"/><g class="eyes"><ellipse cx="244" cy="13" rx="2" ry="2.9"/><ellipse cx="253" cy="13" rx="2" ry="2.9"/></g>'+(gear[v]||'')+'</svg>';
const rack=(kind,title)=>'<fieldset class="rack"><legend>'+title+'</legend><div>'+Object.keys(sets[kind]).map(v=>
    '<button type="button" data-do="wear:'+kind+'.'+v+'" aria-pressed="'+(look[kind]===v)+'"><span>'+face(kind,v)+'</span>'+(kind==='paint'?paints[v][0]:sets[kind][v])+'</button>').join('')+'</div></fieldset>';
export const wardrobe=()=>'<div class="stage" aria-hidden="true">'+rider+'</div>'+rack('hat','On his head')+rack('face','On his face')+rack('paint','His scooter')+
    '<button type="button" class="primary" data-do="surprise">Surprise me</button>';
// After a choice only the buttons change, so the rack never jumps.
export function fitted(sheet){
    for(const b of sheet.querySelectorAll('.rack button')){const [k,v]=b.dataset.do.slice(5).split('.');b.setAttribute('aria-pressed',look[k]===v);}
    const him=sheet.querySelector('.stage .mini');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)him?.animate({translate:['0','0 -1.3em','0'],rotate:['0deg','-9deg','0deg']},{duration:420,easing:'cubic-bezier(.3,.7,.4,1)'});
}
export const funRow=()=>'<section class="fun"><button type="button" data-do="wardrobe"><span class="mini"><span class="who">'+riderMark+'</span>'+scooterArt+'</span><b>Dress him up</b></button>'+
    '<button type="button" data-do="gaddha"><svg class="pit" viewBox="0 0 90 34" aria-hidden="true">'+pit+'</svg><b>Gaddha Run</b></button></section>';

// ── Gaddha Run ──
const pit='<path class="hole" d="M4 18Q2 8 20 8 34 3 48 7 70 3 82 12 92 21 76 26 58 32 40 28 12 31 4 18Z"/><path class="water" d="M18 18Q30 11 48 15 68 13 70 19 60 25 42 23 22 25 18 18Z"/>';
const cone='<path class="cone" d="M17 4h6l11 34H6Z"/><path class="band" d="M14 14h12l3 9H11Z"/><rect class="cone" x="1" y="37" width="38" height="6" rx="3"/>';
const cow='<path class="cow" d="M10 26Q10 12 26 12H58Q70 12 72 24V44H64V33H26V44H18V34Q10 33 10 26Z"/><path class="cow" d="M64 6q3-6 8-2l3 3 9-1q6 0 6 6 0 7-8 8l-8 6-9-4Z"/><path class="patch" d="M30 12h14q2 11-8 12-9-1-6-12ZM54 22q8-3 10 5-8 5-10-5Z"/><circle class="patch" cx="78" cy="11" r="1.8"/><path class="horn" d="M70 3q-3-5 1-8M76 3q3-4 1-8"/>';
const things={pit:{art:pit,box:'0 0 90 34',w:74,h:0},cone:{art:cone,box:'0 0 40 44',w:32,h:30},cow:{art:cow,box:'0 -8 96 54',w:74,h:36},tin:{art:dabba,box:'0 -2 44 48',w:30,h:30}};
let best=0,ride=null;
try{best=+localStorage.getItem('farzii-run')||0;}catch{/* No record yet. */}
export const gaddha=()=>'<div class="run" tabindex="0" role="application" aria-label="Gaddha Run. Tap or press space to jump."><div class="skyline"><svg viewBox="0 0 330 60" aria-hidden="true">'+street+'</svg><svg viewBox="0 0 330 60" aria-hidden="true">'+street+'</svg></div><div class="tarline"></div>'+rider.replace('mini','mini hero-him')+
    '<p class="count"><b>0 m</b><span>'+(best?'Best '+best+' m':'')+'</span></p><div class="call"><h3>Mind the potholes</h3><p>Tap to jump. Catch the tins.</p></div></div>';
export function play(box){
    ride?.();
    const him=box.querySelector('.hero-him'),count=box.querySelector('.count b'),call=box.querySelector('.call'),sky=box.querySelector('.skyline'),tar=box.querySelector('.tarline'),wide=box.offsetWidth;
    let on=false,over=0,y=0,up=0,far=0,tins=0,next=0,last=0,frame=0,list=[],shown=-1,wait=0;
    const metres=()=>Math.floor(far/26)+tins*10;
    const put=()=>{him.style.transform='translateY('+-y+'px) rotate('+(y?Math.max(-16,Math.min(14,-up*22)):0)+'deg)';};
    function add(){
        // The first stretch has only potholes. Cows come when you are ready.
        const pick=far<2600?'pit':['pit','pit','cone','cow','cone'][Math.floor(Math.random()*5)],kinds=[[pick,0]];
        if(Math.random()<.55)kinds.push(['tin',pick==='pit'?98:122]);
        for(const [kind,high] of kinds){
            const t=things[kind],el=document.createElement('span');
            el.className='thing '+kind;el.style.width=t.w+'px';el.innerHTML='<svg viewBox="'+t.box+'" aria-hidden="true">'+t.art+'</svg>';
            box.append(el);list.push({kind,el,high,x:wide+30+(kind==='tin'?(things[pick].w-30)/2:0),...t});
        }
    }
    function crash(kind){
        on=false;over=performance.now();cancelAnimationFrame(frame);frame=0;
        const got=metres(),record=got>best;
        if(record){best=got;try{localStorage.setItem('farzii-run',best);}catch{/* Not kept. */}}
        buzz('no');chime(record?'done':'no');
        him.classList.add('fell');
        box.querySelector('.count span').textContent='Best '+best+' m';
        call.innerHTML='<h3>'+(kind==='pit'?'Gaddha!':kind==='cow'?'Sorry, gau mata!':'That was a cone')+'</h3><p>'+got+' m'+(record?', your best ride yet':'')+'. Tap to ride again.</p>';
        call.hidden=false;
    }
    function step(now){
        frame=0;
        if(!box.isConnected||!box.closest('dialog').open)return stop();
        const ms=Math.min(34,now-last);last=now;
        const pace=Math.min(.52,.25+far/90000);
        far+=pace*ms;next-=pace*ms;
        if(y>0||up>0){up-=.0021*ms;y=Math.max(0,y+up*ms);if(!y){up=0;buzz('tick');if(wait&&now-wait<130)jump();}}
        put();
        him.style.setProperty('--roll',(far/52).toFixed(2)+'turn');
        sky.style.transform='translateX('+-(far*.16%(box.offsetWidth*1.5)).toFixed(1)+'px)';
        tar.style.backgroundPositionX=-(far%62).toFixed(1)+'px';
        if(next<=0){add();next=250+pace*620+Math.random()*230;}
        const left=wide*.12+12,right=left+44;
        for(const t of list){
            t.x-=pace*ms;t.el.style.transform='translate('+t.x.toFixed(1)+'px,'+-t.high+'px)';
            const meets=t.x<right&&t.x+t.w>left;
            if(t.kind==='tin'){if(meets&&!t.got&&Math.abs(y+42-t.high-15)<46){t.got=true;tins++;t.el.classList.add('got');buzz('tick');chime('yum');}}
            else if(t.kind==='pit'){if(y<4&&t.x+16<right-8&&t.x+t.w-16>left+8)return crash('pit');}
            else if(t.x+8<right&&t.x+t.w-8>left&&y<t.h-6)return crash(t.kind);
        }
        list=list.filter(t=>t.x>-110||t.el.remove());
        const m=metres();if(m!==shown){shown=m;count.textContent=m+' m';}
        frame=requestAnimationFrame(step);
    }
    function begin(){
        for(const t of list)t.el.remove();
        list=[];y=up=far=tins=0;next=260;shown=-1;on=true;last=performance.now();
        him.classList.remove('fell');call.hidden=true;chime('horn');
        frame||=requestAnimationFrame(step);
    }
    function jump(){wait=0;if(y===0){up=.66;y=.1;buzz('tap');}else wait=performance.now();}
    function press(){
        if(on)jump();
        else if(performance.now()-over>450)begin();
    }
    function stop(){cancelAnimationFrame(frame);frame=0;on=false;ride=null;}
    box.addEventListener('pointerdown',e=>{if(!e.button){e.preventDefault();press();}});
    box.addEventListener('keydown',e=>{if([' ','ArrowUp','Enter'].includes(e.key)&&!e.repeat){e.preventDefault();press();}});
    box.focus({preventScroll:true});ride=stop;
}
