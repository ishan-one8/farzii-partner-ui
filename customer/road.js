// The road between the kitchen and the customer: the two people from the logo,
// living through one order. It only shows what the order already says. While
// food is on the road the scooter follows the rider's last known place, or the
// route estimate when there is none.
import {courierMark,customerMark,pair} from './logo.js';
import {buzz,chime} from '../feel.js';

const art=(box,body,cls)=>'<svg class="art '+cls+'" viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const wheel=x=>'<g class="wheel"><circle class="tyre" cx="'+x+'" cy="95" r="11"/><circle class="hub" cx="'+x+'" cy="95" r="4.6"/><path class="spoke" d="M'+(x-7.4)+' 95h2M'+(x+5.4)+' 95h2"/></g>';
export const scooterBody='<g class="scoot"><path class="bar" d="m270 42 14-3"/><path class="shield" d="M281 45q1 24 9 37"/><path class="floor" d="M246 86h40"/>'+
    '<path class="shell" d="M203 85c-3-16 6-25 22-25h28c9 0 11 7 10 15-1 7-5 13-13 13h-40c-4 0-6-1-7-3Z"/><path class="stripe" d="M213 74h30"/><circle class="lamp" cx="287" cy="49" r="5"/>'+wheel(218)+wheel(291)+'</g>';
export const scooterArt=art('190 34 116 72',scooterBody,'scooter');
export const dabba='<g class="tins"><path class="hoop" d="M12 15C12 1 32 1 32 15"/><rect x="4" y="13" width="36" height="13.5" rx="5.5"/><rect x="3" y="28" width="38" height="15" rx="6"/><path class="clasp" d="M22 21v13"/></g>';
const tiffinArt=art('0 0 44 44',dabba,'dabba');
const steam='<span class="steam"><s></s><s></s><s></s></span>';
const potArt=art('0 -4 80 88','<g class="flame"><path d="M22 84q-7-7 1-15 9 8 3 15ZM38 85q-9-9 2-19 11 10 4 19ZM56 84q-7-7 1-15 9 8 3 15Z"/></g>'+
    '<path class="belly" d="M11 31C3 57 19 71 40 71S77 57 69 31Z"/><g class="lid"><path d="M14 25C17 12 29 8 40 8s23 4 26 17Z"/><circle cx="40" cy="4.5" r="4.6"/></g><rect class="rim" x="5" y="24" width="70" height="9.5" rx="4.75"/>','handi');
// A soft skyline, drawn twice so it can loop without a seam.
export const street='<path d="M0 60V37q0-6 6-6h18q6 0 6 6v23ZM36 60V21q0-7 7-7h16q7 0 7 7v39ZM112 60V31q0-6 6-6h28q6 0 6 6v29ZM158 60l5-13h5l2-11h5l2-10h6l2 10h5l2 11h5l5 13ZM246 60V27q0-7 7-7h12q7 0 7 7v33ZM278 60V41q0-6 6-6h20q6 0 6 6v19Z"/>'+
    '<path class="trunk" d="M88 60q3-14 0-29M224 60q-3-12 1-24"/><path d="M88 32q-9-9-18 1 10-3 18 0-5 4-6 11 6-3 7-10 3 7 9 9-1-8-7-11 9-3 16 2-6-12-18-3 0-8-7-10 0 7 6 11ZM225 37q-8-8-16 1 9-3 16 0-4 3-5 9 5-2 6-8 2 6 8 8-1-7-6-9 8-3 14 2-5-10-16-3 0-7-6-9 0 6 5 9Z"/>';
const town='<svg class="art" viewBox="0 0 640 60" aria-hidden="true"><g>'+street+'</g><g transform="translate(320)">'+street+'</g></svg>';

const start={pending:.02,confirmed:.05,preparing:.09,ready:.14,picked_up:.27,on_the_way:.42};
const lines={
    pending:['Knock knock','Any food yet?'],confirmed:['They said yes!','So hungry'],preparing:['Smells so good','Is it ready?'],
    ready:['Hot hot hot!','I can smell it'],picked_up:['Got it!','Come fast!'],on_the_way:['Beep beep!','Is that you?'],near:['Almost!','I see you!']
};

const roadView=o=>`<div class="road" data-stage="${o.status}" data-order="${o.orderId.slice(1)}" style="--at:${start[o.status]}">
    <p class="eta" hidden></p><div class="town" aria-hidden="true">${town}</div>
    <div class="lane" aria-hidden="true"><i></i><s></s></div>
    <span class="pot" aria-hidden="true">${potArt}${steam}</span>
    <span class="eater" data-poke="1" aria-hidden="true">${customerMark}</span>
    <span class="hero" data-poke="0" aria-hidden="true"><u></u><span class="ride"><span class="puffs"><s></s><s></s><s></s></span><span class="rider">${courierMark}</span>${scooterArt}<span class="food"><span>${tiffinArt}${steam}</span></span></span></span>
    <q aria-hidden="true"></q></div>`;

// What the customer reads above the scene.
export const light=status=>lights[status]||'over';
const lights={pending:'new',confirmed:'cook',preparing:'cook',ready:'cook',picked_up:'move',on_the_way:'move',delivered:'done'};
function words(o,esc){
    const shop=esc(o.restaurant.name),rider=esc(o.rider?.name||'Your rider');
    return {
        pending:['Order sent',shop+' has not accepted it yet.'],confirmed:['Order accepted',shop+' will start cooking soon.'],
        preparing:['Cooking now','Your food is on the stove at '+shop+'.'],ready:['Packed and ready',o.rider?rider+' is picking it up from '+shop+'.':'Waiting for a rider at '+shop+'.'],
        picked_up:[rider+' has your food','Picked up from '+shop+'.'],on_the_way:[rider+' is on the way','Keep your delivery code ready.'],
        delivered:['Delivered','Enjoy your food.'],cancelled:['Order cancelled',esc(o.endReason||'')],not_delivered:['Not delivered',esc(o.endReason||'')]
    }[o.status]||[esc(o.status.replaceAll('_',' ')),esc(o.endReason||'')];
}
export function tripView(o,esc){
    const [title,copy]=words(o,esc),done=o.status==='delivered';
    return '<section class="trip" data-light="'+light(o.status)+'"><h2>'+title+'</h2>'+(copy?'<p>'+copy+'</p>':'')+
        (start[o.status]?roadView(o):'<div class="party">'+pair(done?'joy':'sleep',done?dabba:'')+(done?'<span class="rice">'+'<s></s>'.repeat(12)+'</span>':'')+'</div>')+'</section>';
}

const calm=matchMedia('(prefers-reduced-motion: reduce)');
let last={},hush;
const far=(a,b)=>Math.hypot(a.lat-b.lat,(a.lng-b.lng)*Math.cos(a.lat*Math.PI/180));
const placed=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lng);
// How much of the ride is done, from 0 to 1.
function ridden(o){
    const seen={lat:o.riderLat,lng:o.riderLng};
    if(placed(seen)&&placed(o.restaurant)&&placed(o.address)&&Date.now()-Date.parse(o.riderAt)<4*60000){
        const whole=far(o.restaurant,o.address);
        if(whole)return Math.max(0,Math.min(1,1-far(seen,o.address)/whole));
    }
    const left=o.history?.findLast(h=>h.status==='on_the_way')?.at||o.updatedAt;
    return o.routeMin?Math.min(1,Math.max(0,Date.now()-Date.parse(left))/60000/o.routeMin):.4;
}
function say(road,who){
    const words=lines[road.classList.contains('near')?'near':road.dataset.stage][who],talk=road.querySelector('q');
    talk.textContent=words;const side=who?'right':last.at>.6?'behind':'';talk.className='on '+side;
    clearTimeout(hush);hush=setTimeout(()=>{talk.className=side;},1700);
}
function hop(el,high){
    if(!calm.matches)el.animate([{transform:'none'},{transform:'scale(1.12,.84)',offset:.16},{transform:'translateY(-'+high+'px) scale(.94,1.08)',offset:.45},{transform:'scale(1.1,.88)',offset:.8},{transform:'none'}],{duration:520,easing:'ease-out',composite:'add'});
}
function tick(road,o){
    if(o.status!=='on_the_way')return start[o.status];
    const part=ridden(o),at=start.on_the_way+(1-start.on_the_way)*part*.97,eta=road.querySelector('.eta'),left=Math.ceil(o.routeMin*(1-part));
    road.style.setProperty('--at',at);
    road.classList.toggle('near',part>.72);
    if(o.routeMin){
        eta.innerHTML=left>0?'<b>About '+left+' min</b>':'<b>Any minute now</b>';
        eta.hidden=false;
    }
    return at;
}
export function mountTrip(root,o){
    const road=root.querySelector('.road');
    if(!road){last={id:o.orderId,stage:o.status};return;}
    const same=last.id===o.orderId,moved=same&&last.stage!==o.status,from=last.at,at=tick(road,o);
    const now=document.timeline.currentTime;
    if(!same||moved)last={id:o.orderId,stage:o.status,since:now};
    last.at=at;
    // A redraw must not restart anyone mid-step: every loop keeps its old clock.
    for(const loop of road.getAnimations({subtree:true}))if(loop.effect.getTiming().iterations===Infinity)loop.startTime=last.since;
    if(calm.matches||!same||from===undefined||Math.abs(from-at)<.001)return;
    road.animate({'--at':[from,at]},{duration:1100,easing:'cubic-bezier(.45,0,.15,1)'});
    if(moved){hop(road.querySelector('.rider'),10);say(road,0);}
}
document.addEventListener('click',e=>{
    const who=e.target.closest('[data-poke]');
    if(!who)return;
    const road=who.closest('.road'),customer=who.dataset.poke==='1',riding=road.dataset.stage==='on_the_way';
    say(road,+customer);hop(who.querySelector('.figure'),customer?16:12);
    buzz('tick');chime(customer?'yum':riding?'horn':'yum');
});
