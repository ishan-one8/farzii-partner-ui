// One order, from the kitchen to the door. The drawing says what is happening,
// the line under it says how far along it is. While food is on the road, he
// moves with the rider's last known place, or with the route estimate when
// there is none.
import {clay,him} from './clay.js';
import {pose} from './shop.js';

export const light=status=>lights[status]||'over';
const lights={pending:'new',confirmed:'cook',preparing:'cook',ready:'cook',picked_up:'move',on_the_way:'move',delivered:'done'};
const start={pending:.03,confirmed:.14,preparing:.33,ready:.45,picked_up:.6,on_the_way:.67,delivered:1};
const stops=['Sent','Cooking','On the way','Delivered'],reached={pending:0,confirmed:0,preparing:1,ready:1,picked_up:2,on_the_way:2,delivered:3};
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
    const [title,copy]=words(o,esc);
    return '<section class="trip" data-stage="'+o.status+'" data-light="'+light(o.status)+'">'+him(pose(o.status))+'<h2>'+title+'</h2>'+(copy?'<p>'+copy+'</p>':'')+'<p class="eta" hidden></p>'+
        (o.status in start?'<div class="way" style="--at:'+start[o.status]+'"><div class="lane" aria-hidden="true"><i></i>'+(o.status==='delivered'?'':'<span>'+clay('mini')+'</span>')+'</div>'+
            '<ol>'+stops.map((stop,i)=>'<li'+(i<=reached[o.status]?' class="on"':'')+(i===reached[o.status]?' aria-current="step"':'')+'>'+stop+'</li>').join('')+'</ol></div>':'')+'</section>';
}

const calm=matchMedia('(prefers-reduced-motion: reduce)');
let last={};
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
function measure(trip,o){
    if(o.status!=='on_the_way')return start[o.status];
    const part=ridden(o),left=Math.ceil(o.routeMin*(1-part)),eta=trip.querySelector('.eta');
    if(o.routeMin){eta.textContent=left>0?'About '+left+' min':'Any minute now';eta.hidden=false;}
    return start.on_the_way+(.97-start.on_the_way)*part;
}
export function mountTrip(root,o){
    const trip=root.querySelector('.trip'),way=trip?.querySelector('.way');
    if(!way){last={id:o.orderId,status:o.status};return;}
    const same=last.id===o.orderId,moved=same&&last.status!==o.status,from=last.at,at=measure(trip,o);
    last={id:o.orderId,status:o.status,at};
    way.style.setProperty('--at',at);
    if(calm.matches||!same||from===undefined)return;
    if(Math.abs(from-at)>.001)way.animate({'--at':[from,at]},{duration:1100,easing:'cubic-bezier(.45,0,.15,1)'});
    if(moved)trip.querySelector('.him').animate({opacity:[0,1],translate:['0 10px','0 0']},{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
}
