// The first i of the logo is one person, and there is only ever one of him.
// He stands in the logo, on the tab you are in, on the cart once it has food,
// and on the scooter that rides past the shops. When the screen changes he walks to his
// next place. Tap him and he finds you a dish. Pick him up and drop him on a
// dish or a kitchen, and he goes and gets it.
import {walkerMark} from './logo.js';
import {buzz,chime} from '../feel.js';

const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)');
const el=document.createElement('div');
el.id='him';el.setAttribute('aria-hidden','true');
el.innerHTML='<q></q><span><i></i>'+walkerMark+'</span>';
const body=el.querySelector('span'),talk=el.querySelector('q');
// Places inside a drawing. There he becomes part of the picture.
const parts=[['logo','.scene .s-ghost .one'],['slide','#pay .knob .one'],['road','.road .rider .one'],['pair','.pair .one'],['riding','.riding .who .one'],['street','.tarmac .passer .one']];
const bright=new Set(['logo','slide','road']);
let app,hooks,own,at='',pos=null,flight=null,held=null,since=0,hush;

const box=n=>{const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.bottom,h:r.height};};
function stand(){
    const post=app.querySelector('#bag .post')?.getBoundingClientRect(),nav=app.querySelector('nav');
    if(post)return {key:'bag',x:post.x+post.width/2,y:post.bottom,h:48};
    if(!nav)return {key:'floor',x:36,y:innerHeight+24,h:66};
    const tab=nav.querySelector('[aria-current]')||nav.querySelector('[href="#orders"]'),r=tab.firstElementChild.getBoundingClientRect();
    return {key:tab.hash,x:r.x+r.width/2,y:nav.getBoundingClientRect().top+1,h:46};
}
function aim(){
    for(const [key,where] of parts){
        const n=app.querySelector(key==='logo'&&app.querySelector('.scene[data-live]')?'.scene .s-one .one':where);
        if(!n)continue;
        const r=box(n);
        if(!r.h||r.y<(key==='logo'?100:80)||r.y-r.h>innerHeight-50)continue;
        // A quick load is over before he could get there.
        if(key==='riding'){
            since||=performance.now();
            if(pos&&performance.now()-since<340){setTimeout(look,360);return {...pos,key:at};}
        }else since=0;
        return {...r,key,inside:true,light:bright.has(key)||!!n.closest('.trip')};
    }
    since=0;
    return stand();
}
function put(p,lean=0){
    pos={x:p.x,y:p.y,h:p.h};
    side();
    el.style.transform='translate('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px) rotate('+lean.toFixed(1)+'deg) scale('+(p.h/own).toFixed(3)+')';
}
function arrive(t){
    flight=null;put(t);
    root.dataset.him=t.inside?t.key:'out';
    el.className=t.inside?'inside at-'+t.key:'';
    if(t.key==='street'||!t.inside&&t.key[0]==='#')tell('Drop me on a dish');
}
const squash=(x,y,ms)=>!calm.matches&&body.animate({transform:['none','scale('+x+','+y+')','none']},{duration:ms,easing:'ease-out'});
function go(t){
    at=t.key;
    if(!pos||calm.matches||document.hidden)return arrive(t);
    const far=Math.hypot(t.x-pos.x,t.y-pos.y);
    if(far<8)return arrive(t);
    const level=Math.abs(t.y-pos.y)<34;
    root.dataset.him='out';talk.className='';
    // Level ground is walked in short hops, a change of height is one leap.
    const next={from:pos,began:performance.now(),ms:Math.min(level?900:620,250+far*(level?1.35:.6)),steps:level?Math.max(2,Math.round(far/34)):1,high:level?6:Math.min(120,30+far*.2)};
    el.className=level?'walk':'leap';
    const running=flight;
    flight=next;
    if(!running)requestAnimationFrame(step);
}
function step(now){
    if(!flight)return;
    const t=aim();
    if(t.key!==at)go(t);
    const f=flight;
    if(!f)return;
    const p=Math.min(1,Math.max(0,(now-f.began)/f.ms)),k=f.steps>1?p:p*p*(3-2*p);
    if(p===1){arrive(t);squash(1.16,.8,240);return;}
    const lift=Math.abs(Math.sin(Math.PI*p*f.steps))*f.high,way=Math.sign(t.x-f.from.x);
    el.classList.toggle('light',!!t.light&&p>.55);
    put({x:f.from.x+(t.x-f.from.x)*k,y:f.from.y+(t.y-f.from.y)*k-lift,h:f.from.h+(t.h-f.from.h)*k},way*(f.steps>1?7:15*Math.sin(Math.PI*p)));
    requestAnimationFrame(step);
}
function look(){
    if(!el.isConnected||held)return;
    const t=aim();
    if(t.key!==at)go(t);
    else if(!flight)put(t);
}
let queued=false;
const soon=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;look();});}};

// His words stay on the screen wherever he is.
function side(){
    if(!talk.classList.contains('on')||!pos)return;
    talk.classList.toggle('left',pos.x>innerWidth*.6);talk.classList.toggle('mid',pos.x>innerWidth*.35&&pos.x<=innerWidth*.6);
    if(at==='street'&&(pos.x<20||pos.x>innerWidth-20))talk.classList.remove('on');
}
export function say(words,ms=2400){
    talk.textContent=words;
    talk.className='on';side();
    if(!held)el.classList.add('wave');
    clearTimeout(hush);hush=setTimeout(()=>{talk.className='';el.classList.remove('wave');},ms);
}
// Said once on a phone, when there is something to drop him on.
function tell(words){
    try{
        if(localStorage.getItem('farzii-met')||!app.querySelector('a[href^="#menu/"]'))return;
    }catch{return;}
    setTimeout(()=>{
        if(flight||held||at!=='street'&&at[0]!=='#')return;
        say(words,3600);
        try{localStorage.setItem('farzii-met','1');}catch{/* Said again next time. */}
    },500);
}
export function hop(){
    if(!calm.matches)body.animate({transform:['none','scale(1.14,.8)','translateY(-16px) scale(.94,1.1)','scale(1.08,.9)','none']},{duration:460,easing:'ease-out'});
}
export const inLogo=()=>at==='logo'&&!flight;
// ── What he looks at ── Your finger, and the way the page is moving.
let glance=0,rest;
function watch(x,y){
    if(!pos||calm.matches||glance)return;
    glance=requestAnimationFrame(()=>{
        glance=0;
        const scene=app.querySelector('.scene'),where=at==='logo'&&scene?scene.getBoundingClientRect():null;
        const dx=x-(where?where.right-90:pos.x),dy=y-(where?where.y+60:pos.y-pos.h*.85),far=Math.hypot(dx,dy)||1,reach=Math.min(1,far/60);
        for(const n of [el,scene])if(n){n.style.setProperty('--lx',(dx/far*reach*3.4).toFixed(1)+'px');n.style.setProperty('--ly',(dy/far*reach*3).toFixed(1)+'px');}
        clearTimeout(rest);rest=setTimeout(()=>{for(const n of [el,scene])n?.style.removeProperty('--lx'),n?.style.removeProperty('--ly');},1400);
    });
}
for(const type of ['pointerdown','pointermove'])addEventListener(type,e=>watch(e.clientX,e.clientY),{passive:true});
let lastY=0;
addEventListener('scroll',()=>{if(pos&&at!=='logo')watch(pos.x,pos.y+(scrollY>lastY?200:-300));lastY=scrollY;},{passive:true});

// ── Picking him up ──
let hit=null;
function over(x,y){
    const under=document.elementsFromPoint(x,y).find(n=>!el.contains(n)),found=under&&app.contains(under)?hooks.target(under):null;
    if(found?.node!==hit?.node){
        hit?.node.classList.remove('drop');
        found?.node.classList.add('drop');
        if(found)buzz('tick');
    }
    hit=found;
    if(found)say(found.say,60000);
    else say('Drop me on a dish',60000);
}
function carry(){
    if(!held?.up)return;
    const {x,y}=held,edge=y<130?-1:y>innerHeight-110?1:0;
    if(edge)scrollBy(0,edge*9);
    held.lean+=((x-held.was)*2.4-held.lean)*.2;held.was=x;
    put({x,y:y+16,h:72},Math.max(-32,Math.min(32,held.lean)));
    over(x,y);
    requestAnimationFrame(carry);
}
el.addEventListener('pointerdown',e=>{
    if(e.button||held)return;
    held={id:e.pointerId,x:e.clientX,y:e.clientY,fromX:e.clientX,fromY:e.clientY,was:e.clientX,lean:0};
    el.setPointerCapture(e.pointerId);
});
el.addEventListener('pointermove',e=>{
    if(held?.id!==e.pointerId)return;
    held.x=e.clientX;held.y=e.clientY;
    if(held.up||Math.hypot(held.x-held.fromX,held.y-held.fromY)<7)return;
    held.up=true;flight=null;at='hand';
    root.dataset.him='out';el.className='held';
    buzz('tap');chime('key');requestAnimationFrame(carry);
});
function release(e,dropped){
    if(held?.id!==e.pointerId)return;
    const {up}=held,chosen=hit;
    held=null;hit=null;
    chosen?.node.classList.remove('drop');
    if(up){
        talk.className='';el.className='';
        if(dropped&&chosen){buzz('lock');chosen.drop();}
        look();
    }else tapped=dropped;
}
// A phone sends its click after the finger lifts. Answering before that would
// let the same click close whatever he has just opened.
let tapped=false;
el.addEventListener('click',()=>{
    if(!tapped)return;
    tapped=false;buzz('tick');hooks.tap(at==='logo');
});
el.addEventListener('pointerup',e=>release(e,true));
el.addEventListener('pointercancel',e=>release(e,false));

export function meet(where,what){
    app=where;hooks=what;
    new MutationObserver(look).observe(app,{childList:true,subtree:true});
    addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
}
// Only customers have him. The partner screens stay as they are.
export function show(yes){
    if(!yes){el.remove();delete root.dataset.him;at='';pos=null;flight=null;return;}
    if(el.isConnected)return;
    document.body.append(el);
    // His height and his feet, measured in the logo's own drawing.
    const k=72/108;
    own=100.4*k;
    body.querySelector('svg').style.cssText='left:'+-20.4*k+'px;top:'+-104.4*k+'px';
    look();
}
