// The Partner app's look: white pages, one yellow header, one orange action.
// The scooter shows where a drop stands and the awning marks the kitchen.
//   haldi  working    chai  switched off    pudina  just delivered
const root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)');

export function dress(side,hue,full=false){
    const key=side+hue+full;
    if(root.dataset.look===key)return;
    root.dataset.look=key;root.dataset.partner=side;root.dataset.hue=hue;
    root.toggleAttribute('data-full',full);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(root).getPropertyValue('--pop').trim());
}
export function undress(){
    for(const name of ['data-look','data-partner','data-hue','data-full'])root.removeAttribute(name);
}

// ── The road ──
const roads={
    trip:['0 -50 400 62','M0 0H400'],
    hills:['0 0 400 190','M-40 140C30 140 60 86 130 86S230 156 300 144S380 96 440 100']
};
const wheel=x=>'<g transform="translate('+x+' -8)"><g class="wheel"><circle r="8" fill="#2e0c01" stroke="#fff" stroke-width="2.4"/><path d="M-5 0H5M0-5V5" stroke="#fff" stroke-width="1.6"/></g></g>';
const scooter='<g class="hop"><path class="ink" d="m20-37-8-6"/><path class="shell" d="M-29-13q-1-15 12-15h10q5 0 6 6l1 7h9l7-23h6l4 24q0 4-5 4h-46q-4 0-4-3Z"/><rect x="-14" y="-33" width="16" height="6" rx="3" fill="#fff" stroke="#2e0c01" stroke-width="2"/>'+
    '<circle cx="24" cy="-33" r="4" fill="#fff" stroke="#2e0c01" stroke-width="2"/><rect class="box" x="-40" y="-57" width="28" height="28" rx="5"/><path class="ink" d="M-40-47h28M-30-57v10"/></g>'+wheel(-18)+wheel(21);
// at is how far along the road the scooter stands, in percent. No value means
// it keeps riding, which is how the app shows that it is still looking.
export function road(kind,at,stops=[]){
    const [box,d]=roads[kind];
    return `<svg class="road ${kind}" viewBox="${box}" aria-hidden="true"><path class="tar" d="${d}"/><path class="lane" d="${d}"/>`+
        (kind==='trip'?`<path class="gone" pathLength="100" stroke-dasharray="${at} 100" d="${d}"/>`:'')+
        stops.map(([x,y,done])=>'<g class="stop'+(done?' done':'')+'" transform="translate('+x+' '+y+')"><circle r="9"/>'+(done?'<path d="m-4 0 3 3 5-6"/>':'')+'</g>').join('')+
        `<g class="bike${at==null?' looking':''}" ${at==null?'':'data-at="'+at+'"'} style="offset-path:path('${d}');offset-distance:${at??0}%">${scooter}</g></svg>`;
}
const places=[[100,0,25],[300,0,75]];
export const trip=(stage,names)=>'<div class="trip">'+road('trip',places[stage][2],places.map(([x,y],i)=>[x,y,i<stage]).filter((_,i)=>i!==stage))+
    '<ol class="steps">'+['Pick up','Deliver'].map((name,i)=>'<li class="'+(i<stage?'past':i===stage?'now':'')+'"'+(i===stage?' aria-current="step"':'')+'>'+name+'<b>'+names[i]+'</b></li>').join('')+'</ol></div>';

// ── The awning ── It rolls up when the kitchen closes.
export const awning=open=>'<div class="awning'+(open?'':' up')+'" aria-hidden="true">'+'<i></i>'.repeat(41)+'</div>';

// One burst when an order is done.
export const burst='<span class="burst" aria-hidden="true">'+'<i></i>'.repeat(16)+'</span>';

// A change of step is the only thing that sets the page moving:
// the scooter rides to its new stop and the awning flaps.
let last={};
export function perform(app,key){
    const bike=app.querySelector('.bike[data-at]'),cloth=app.querySelector('.awning'),open=cloth&&!cloth.classList.contains('up');
    const before=last;
    last={key,at:bike?+bike.dataset.at:null,open};
    if(calm.matches||before.key===undefined||before.key===key&&before.at===last.at&&before.open===open)return;
    if(bike){
        const from=before.at??-6;
        if(from!==last.at){
            const ride={duration:from<last.at?1150:500,easing:'cubic-bezier(.5,0,.15,1)'};
            bike.animate({offsetDistance:[from+'%',last.at+'%']},ride);
            for(const w of bike.querySelectorAll('.wheel'))w.animate({rotate:['0deg',(last.at-from)*22+'deg']},ride);
            app.querySelector('.gone')?.animate({strokeDasharray:[Math.max(0,from)+' 100',last.at+' 100']},ride);
        }
    }
    if(cloth)[...cloth.children].forEach((flap,i)=>flap.animate(before.open===open?
        {transform:['none','scaleY(.72)','scaleY(1.14)','none']}:{transform:open?['scaleY(.3)','scaleY(1.2)','none']:['scaleY(3)','scaleY(.8)','none']},
        {duration:520,delay:Math.abs(i-20)*28,easing:'ease-out',fill:'backwards'}));
}
