// The customer's side of Farzii. The two i's of the logo are people: the first
// brings the food, the second is hungry. They carry the whole order, from the
// logo on Home to the slide that places it.
import {cast,riderMark,walkerMark,customerMark} from './logo.js';
import {scooterBody,scooterArt,street} from './road.js';
import {buzz,chime,slideParts} from '../feel.js';
import {hop,inLogo} from './buddy.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)');
const rise='cubic-bezier(.2,.7,.4,1)',fall='cubic-bezier(.6,0,.9,.5)',brake='cubic-bezier(.12,.7,.3,1)',go='cubic-bezier(.6,0,.9,.4)';

// Cut-out plates for the shortcuts, in the order people crave them. A plate is
// shown only when a kitchen nearby serves it. Dosa keeps its illustration.
export const plates={
    Biryani:'chicken-biryani',Momos:'veg-steam-momos',Pizza:'mini-pizza-combo',Burger:'cheese-burger',
    Dosa:'',Rolls:'paneer-roll',Noodles:'veg-hakka-noodles',Thali:'thali',Paneer:'paneer-kadhai',
    Chicken:'chicken-tikka',Paratha:'aloo-paratha',Sandwich:'chij-sandwich',Manchurian:'veg-manchurian-dry',
    'Fried Rice':'veg-fried-rice',Egg:'egg-curry'
};

// ── Home ── The logo stands on the road, and its first i does the delivery.
// The sky behind it keeps the hour: a gold morning, a hot noon, a red dusk.
const hour=()=>+new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'});
const skies=[[5,'#6e2a0c','#eaa75c'],[11,'#73280b','#db8440'],[16,'#671f07','#cf6428'],[19,'#421104','#a8431a'],[24]];
export function daylight(root=document.documentElement){
    const h=hour(),[,sky,sun]=skies.findLast(([from])=>h>=from)||skies[3];
    root.style.setProperty('--sky',sky);root.style.setProperty('--sun',sun);
    root.toggleAttribute('data-night',h>=19||h<5);
}
const mood=()=>{
    const h=hour();
    return h<5?'Still up?':h<11?'Breakfast?':h<15?'Lunch?':h<19?'Snack time?':'Dinner?';
};
const lamps=[[35,99],[42,99],[35,109],[134,112],[143,112],[152,121],[300,106],[300,118],[354,118],[12,124]].map(([x,y])=>'M'+x+' '+y+'h3.500v4.500h-3.500z').join('');
// With an order on the way the logo is its tracker: he rides over the letters
// as the order moves, down to the i that is waiting for food.
const reached={pending:[40,10],confirmed:[56,10],preparing:[103,32],ready:[112,32],picked_up:[160,32],on_the_way:[206,32]};
export const isLive=o=>o.status in reached;
export const scene=(order,words,still)=>`<${still?'div':'button type="button" data-do="ask"'} class="scene" ${order?'data-live="'+order.status+'"':''} ${still?'role="img" aria-label="Farzii"':'aria-label="Farzii. '+(order?words+'. Track your order':'Find me something to eat')+'"'}>
    <svg viewBox="0 -14 390 180" aria-hidden="true"><defs><linearGradient id="beam"><stop stop-color="#ffd58a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></linearGradient></defs>
    <g class="far back" transform="translate(-120 47) scale(1.5)">${street}</g><g class="far" transform="translate(-20 62) scale(1.24)">${street}</g><g class="far" transform="translate(377 62) scale(1.24)">${street}</g><path class="windows" d="${lamps}"/>
    <path class="tar" d="M0 136H390V166H0Z"/><path class="kerb" d="M0 135H390V136.500H0Z"/>${order?'<path class="gone" d="M0 136H'+(43+reached[order.status][0])+'"/>':''}<path class="dash" d="M-30 151H420"/>
    <g class="name" transform="translate(43 36)">${cast.letters}<g class="s-ghost">${cast.partner}</g><g class="s-two">${cast.customer}</g>
    <g class="s-ride" ${order?'transform="translate('+(reached[order.status][0]-105.6)+' '+(reached[order.status][1]-40.8)+') scale(.4)"':''}><g class="s-scoot"><g transform="translate(16 -4)"><path class="beam" fill="url(#beam)" d="M288 47 420 26V100L288 53Z"/>${scooterBody}</g></g>
    <g class="s-one"><g class="s-hop">${cast.partner}</g></g></g></g></svg><q aria-hidden="true">${order?words:still?mood():mood()+' Tap me'}</q></${still?'div':'button'}>`;
let acting=[],arrived=false;
// Times are in milliseconds, distances in the drawing's own units.
function play(root,length,cast){
    const box=root.querySelector('.scene');
    for(const a of acting)a.cancel();
    acting=[];
    for(const [name,frames] of Object.entries(cast))acting.push(box.querySelector('.s-'+name).animate(
        frames.map(([at,x,y,easing='linear',opacity=1])=>({offset:at/length,transform:'translate('+x+'px,'+y+'px)',easing,opacity})),{duration:length}));
    for(const w of box.querySelectorAll('.wheel'))acting.push(w.animate({rotate:['0turn',length/260+'turn']},{duration:length}));
    box.classList.add('busy');
    return acting[0].finished.then(()=>box.classList.remove('busy'),()=>{});
}
// Once, when the app opens: he rides in and takes his place in the name.
export function opening(root){
    const box=root.querySelector('.scene');
    if(arrived||!box)return;
    arrived=true;
    if(calm.matches||box.dataset.live||!inLogo())return;
    play(root,1700,{scoot:[[0,-420,0,brake],[850,0,0],[1000,0,0,go],[1700,420,0]],one:[[0,-420,0,brake],[850,0,0],[1700,0,0]],
        hop:[[0,0,-26],[800,0,-26,rise],[960,0,-54,fall],[1120,0,0],[1700,0,0]]});
}
// The search bar turns brown once the road has scrolled under it.
let waiting=false;
function ground(){
    waiting=false;
    const scene=document.querySelector('.scene');
    if(scene)document.querySelector('.dock')?.classList.toggle('on',scrollY>scene.offsetTop+scene.offsetHeight-90);
    patrol();
}
addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(ground);}},{passive:true});

// ── Farzii Street ── Every kitchen is a shop on one long road. Scrolling is
// riding: he crosses in front of the shop you are looking at, leaves by one side
// and comes back past the next. A stone on the kerb says how far the shop is.
const roofs=[
    '<path d="M20 26V11q0-3 3-3h22q3 0 3 3v15ZM17 5h34v4H17Z"/><path class="wire" d="M24 14h20M24 19h20"/>',
    '<path class="wire" d="M14 26V6M74 26V6M14 8q30 9 60 0"/><path d="M22 10h11l-1 11h-9ZM39 12h8v12h-8ZM54 11l12-2 1 5-3 1v7h-8v-7Z"/>',
    '<path d="M16 26v-8h12v8ZM36 26v-6h10v6Z"/><path class="wire" d="M22 18V7m0 6-6-5m6 3 6-6M41 20v-9m0 4 5-5m-5 7-4-4"/>',
    '<path d="M18 26 23 14h4l5 12Z"/><path class="wire" d="M12 4q3 13 17 11M22 10l7-7"/><circle cx="30" cy="3" r="2"/>'
];
const lot=id=>[...id].reduce((n,c)=>(n*31+c.charCodeAt())%997,7);
export const roof=id=>'<svg class="roof r'+lot(id)%3+'" viewBox="0 0 90 26" aria-hidden="true">'+roofs[lot(id)%4]+'</svg>';
export const awning=id=>'<i class="shade w'+lot(id+id)%3+'" aria-hidden="true"></i>';
const ride=document.createElement('span');
ride.className='mini passer';ride.setAttribute('aria-hidden','true');
ride.innerHTML='<span class="who">'+riderMark+'</span>'+scooterArt;
function patrol(){
    const lanes=[...document.querySelectorAll('#app .tarmac')];
    if(!lanes.length||calm.matches)return ride.remove();
    // The road he should be on is the one nearest the lower middle of the screen.
    const eye=innerHeight*.66;
    let now=null,best=1e9,at=0;
    for(const [i,lane] of lanes.entries()){
        const off=lane.getBoundingClientRect().bottom-eye;
        if(Math.abs(off)<best){best=Math.abs(off);now=lane;at=i;}
    }
    const span=now.parentElement.offsetHeight||360,part=.5-(now.getBoundingClientRect().bottom-eye)/span;
    if(part<0||part>1)return ride.remove();
    if(ride.parentElement!==now)now.append(ride);
    const back=at%2===1,wide=now.offsetWidth,size=ride.offsetWidth,x=(back?1-part:part)*(wide+size)-size;
    ride.style.transform='translateX('+x.toFixed(1)+'px)'+(back?' scaleX(-1)':'');
    ride.style.setProperty('--roll',(part*wide/52).toFixed(3)+'turn');
}

// ── The thali ── Eight dishes on one plate. Spin it with a finger, and the
// dish that stops at the top is the one he picks for you.
export function thali(box,dishes,picture,land){
    const n=dishes.length,gap=360/n;
    box.innerHTML='<div class="plate-spin">'+dishes.map(({d},i)=>'<span class="bowl" style="--a:'+i*gap+'deg">'+picture(d).replace('loading="lazy"','')+'</span>').join('')+'</div><span class="middle">'+walkerMark+'</span>';
    const plate=box.querySelector('.plate-spin'),bowls=[...plate.children];
    let turn=0,speed=0,frame=0,last=0,hold=null,tick=0,done=false;
    const top=()=>((Math.round(-turn/gap)%n)+n)%n;
    function draw(){
        plate.style.setProperty('--turn',turn.toFixed(2)+'deg');
        bowls.forEach((b,i)=>{
            const far=Math.abs(((i*gap+turn)%360+540)%360-180);
            b.style.setProperty('--near',Math.max(0,1-far/gap).toFixed(3));
        });
        const now=Math.round(turn/gap);
        if(now!==tick){tick=now;buzz('tick');}
    }
    function stop(){
        frame=0;speed=0;done=true;
        box.classList.remove('spinning');box.classList.add('landed');
        chime('yum');buzz('lock');land(dishes[top()]);
    }
    // It slows like a heavy plate and settles on the nearest dish.
    function roll(t){
        if(!box.isConnected)return;
        const ms=Math.min(40,t-last);last=t;
        if(Math.abs(speed)>.05){turn+=speed*ms;speed*=Math.exp(-ms/620);}
        else{
            const to=Math.round(turn/gap)*gap;
            turn+=(to-turn)*(1-Math.exp(-ms/90));
            if(Math.abs(to-turn)<.15){turn=to;draw();return stop();}
        }
        draw();frame=requestAnimationFrame(roll);
    }
    function start(){
        box.classList.add('spinning');box.classList.remove('landed');done=false;
        if(!frame){last=performance.now();frame=requestAnimationFrame(roll);}
    }
    const spin=()=>{
        if(calm.matches){turn=-gap*Math.floor(Math.random()*n);draw();return stop();}
        speed=(Math.random()<.5?-1:1)*(.75+Math.random()*.45);start();
    };
    const angle=e=>{const r=box.getBoundingClientRect();return Math.atan2(e.clientY-r.y-r.height/2,e.clientX-r.x-r.width/2)*180/Math.PI;};
    box.onpointerdown=e=>{
        if(e.button||hold)return;
        cancelAnimationFrame(frame);frame=0;speed=0;
        hold={id:e.pointerId,a:angle(e),t:e.timeStamp};
        box.setPointerCapture(e.pointerId);box.classList.add('spinning');box.classList.remove('landed');
    };
    box.onpointermove=e=>{
        if(hold?.id!==e.pointerId)return;
        const a=angle(e),by=((a-hold.a+540)%360)-180,ms=Math.max(1,e.timeStamp-hold.t);
        turn+=by;speed=speed*.5+by/ms*.5;hold.a=a;hold.t=e.timeStamp;draw();
    };
    box.onpointerup=box.onpointercancel=e=>{
        if(hold?.id!==e.pointerId)return;
        if(e.timeStamp-hold.t>90)speed=0;
        speed=Math.max(-1.8,Math.min(1.8,speed));
        hold=null;start();
    };
    draw();spin();
    return {spin,photo:()=>done&&bowls[top()].firstElementChild};
}

// ── Into a kitchen ── The photo you press is the photo the menu opens with.
let lifted=null;
export const lift=photo=>{lifted=photo;};
export function morph(change,landing){
    const from=lifted;
    lifted=null;
    if(!from?.isConnected||calm.matches||document.hidden||!document.startViewTransition)return change();
    let to;
    from.style.viewTransitionName='dish';
    const show=document.startViewTransition(()=>{
        from.style.viewTransitionName='';
        change();
        to=landing();
        if(to)to.style.viewTransitionName='dish';
    });
    show.ready.catch(()=>{});
    show.finished.catch(()=>{}).then(()=>{if(to)to.style.viewTransitionName='';});
}

// ── The bag ── A tin for every dish, stacked beside him on the cart button.
const tins=n=>'<svg class="stack" viewBox="0 '+(30-13*Math.min(n,5))+' 44 '+(17+13*Math.min(n,5))+'" style="--n:'+Math.min(n,5)+'" aria-hidden="true"><path class="hoop" d="M12 '+(44-13*Math.min(n,5))+'q0-11 10-11t10 11"/>'+
    Array.from({length:Math.min(n,5)},(_,i)=>'<rect x="'+(4-i%2)+'" y="'+(34-13*i)+'" width="'+(36+i%2*2)+'" height="12" rx="4.5"/>').join('')+'</svg>';
export const courier=n=>'<span class="courier" aria-hidden="true"><span class="post"></span>'+tins(n)+'</span>';
// The photo of the dish flies into his tins.
export function toss(photo,from=photo?.getBoundingClientRect()){
    buzz('tick');
    if(calm.matches||!photo?.isConnected||!from.width)return;
    const copy=photo.cloneNode(true);
    copy.className='flying';copy.removeAttribute('role');copy.removeAttribute('aria-label');copy.setAttribute('aria-hidden','true');
    Object.assign(copy.style,{left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px'});
    document.body.append(copy);
    // The menu is drawn again right after this, so look for him then.
    requestAnimationFrame(()=>{
        const to=document.querySelector('.courier .stack')?.getBoundingClientRect();
        if(!to){copy.remove();return;}
        const x=to.x+to.width/2-from.x-from.width/2,y=to.y+to.height/2-from.y-from.height/2,time={duration:560,fill:'forwards'};
        copy.animate({translate:['0',x+'px']},{...time,easing:'cubic-bezier(.3,0,.7,1)'});
        copy.firstElementChild.animate({translate:['0 0','0 -70px','0 '+y+'px'],scale:[1,.6,.12],offset:[0,.32,1]},{...time,easing:'ease-in'}).onfinish=()=>{copy.remove();hop();chime('yum');};
    });
}

// ── Checkout ── The slide is the road home.
export const orderSlide=(text,amount)=>slideParts('<b>'+text+'</b><span>'+amount+'</span>','<span class="who">'+riderMark+'</span>'+scooterArt);
export const doorstep='<span class="door" aria-hidden="true">'+customerMark+'</span>';

// ── The front door ── What someone sees before they sign in.
export const welcome=(out,action)=>'<section class="front">'+scene(null,'',true)+'<div>'+(out?'<p class="tag" role="status">Signed out</p>':'')+
    '<h1>Hungry?<br>He’s on it.</h1><p>Food from kitchens near you, brought to your door.</p>'+action+'</div></section>';
// A dish without a photo gets a covered pot, never a broken picture.
export const lunchbox='<svg class="lunchbox" viewBox="0 0 60 50" aria-hidden="true"><circle cx="30" cy="6" r="4"/><path d="M11 19a19 11 0 0 1 38 0Z"/><rect x="3" y="21" width="54" height="6" rx="3"/><path d="M8 29.5h44c0 12-8 18.5-16 18.5H24c-8 0-16-6.5-16-18.5Z"/></svg>';

// ── Waiting ──
export const riding=text=>'<section class="riding" role="status"><span class="mini"><span class="who">'+riderMark+'</span>'+scooterArt+'</span><p>'+text+'</p></section>';
