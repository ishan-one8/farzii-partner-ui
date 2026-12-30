// How the two codes work, in four short scenes. The order code gets the right
// bag to the rider. The delivery code gets it to the right customer.
import {icon} from './desk-icons.js';
import {road} from './theme.js';
import {buzz} from './feel.js';

const tick='<svg class="ic" viewBox="0 0 24 24"><path d="m5 12.5 4.6 4.6L19.5 7"/></svg>';
const tag=code=>'<span class="ordercode"><small>Order code</small><b class="token">'+code+'</b></span>';
const mini=(name,symbol,body)=>'<div class="mini"><p>'+icon(symbol)+name+'</p>'+body+'</div>';
// Made up: the real delivery code is only ever on the customer's own phone.
const sample=[...'4821'];
const scenes=(start,code)=>[
    '<p class="long">'+start+'<b>'+code+'</b></p>'+tag(code),
    mini('Kitchen','chef','<b class="token">'+code+'</b>')+'<i class="ok">'+tick+'</i>'+mini('Rider','bike','<b class="token">'+code+'</b>'),
    road('hills'),
    mini('Customer','phone','<b class="token">'+sample.join('')+'</b>')+'<i class="ok">'+tick+'</i>'+mini('Rider','bike','<div class="four">'+sample.map(n=>'<i>'+n+'</i>').join('')+'</div>')
];
const first=['Every order has an order code','It is the last 4 characters of the order number. The kitchen and the rider both see it.'];
const words={
    rider:[first,
        ['Say it at the kitchen','The kitchen has the same code on its ticket. If both match, that bag is yours.'],
        ['Take the bag and ride','Slide to receive the package once you have it. The app then shows where to deliver it.'],
        ['Ask for the delivery code','This is a different, 4-digit code on the customer’s phone. Enter it to finish the order.']],
    kitchen:[first,
        ['Ask the rider for it','The rider has the same code on their phone. If both match, hand over the bag.'],
        ['The rider takes it from here','The order leaves your Ready list when the rider receives the package.'],
        ['The customer has a different code','The rider asks for that 4-digit code at the door. Your kitchen never needs it.']]
};
export function guide(side,id,esc){
    const start=esc(id.slice(0,-4)),code=esc(id.slice(-4));
    return '<div class="guide" data-step="0"><div class="stage" aria-hidden="true">'+scenes(start,code).map((s,i)=>'<div class="scene s'+i+'"'+(i?' hidden':'')+'>'+s+'</div>').join('')+'</div>'+
        '<div aria-live="polite">'+words[side].map(([title,text],i)=>'<div class="lesson"'+(i?' hidden':'')+'><h3>'+title+'</h3><p>'+text+'</p></div>').join('')+'</div>'+
        '<div class="bits" role="img" aria-label="Step 1 of 4">'+'<i></i>'.repeat(4)+'</div>'+
        '<div class="turn"><button type="button" data-guide="-1" class="big plain" hidden>Back</button><button type="button" data-guide="1" class="big">Next</button></div></div>';
}
// Turning a page stays on this phone, so it never waits for the server.
export function turnGuide(e){
    const button=e.target.closest?.('[data-guide]');if(!button)return;
    const box=button.closest('.guide'),at=+box.dataset.step+ +button.dataset.guide;
    if(at>3)return box.closest('dialog').close();
    buzz('tap');box.dataset.step=at;
    for(const part of ['.scene','.lesson'])box.querySelectorAll(part).forEach((el,i)=>{el.hidden=i!==at;});
    const [back,next]=box.querySelectorAll('[data-guide]');
    if(!at&&document.activeElement===back)next.focus();
    back.hidden=!at;next.textContent=at===3?'Got it':'Next';
    box.querySelector('.bits').setAttribute('aria-label','Step '+(at+1)+' of 4');
}
