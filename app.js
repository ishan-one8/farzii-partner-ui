// Runs one side of the Partner app: app.html?as=rider or app.html?as=kitchen.
// The screens come from partner.js. This file draws them, passes taps on and
// refreshes every few seconds. To use a real server, replace the api import.
import {api,people} from './sample-api.js';
import {createPartner} from './partner.js';

const query=new URLSearchParams(location.search);
document.documentElement.classList.toggle('framed',query.has('frame'));
const staff=people[query.get('as')==='kitchen'?'kitchen':'rider'];
const app=document.querySelector('#app'),sheet=document.querySelector('#sheet'),toast=document.querySelector('#toast');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');

// ── Building blocks the screens ask for ──
let actions=[],forms=[];
// What the buttons on screen do. A refresh builds its own lists, so a tap that
// lands while it waits for the server still finds its handler.
let shown={actions,forms};
const action=(label,fn,content,cls,attrs='')=>`<button type="button" data-do="${actions.push(fn)-1}" aria-label="${esc(label)}" class="${cls}" ${attrs}>${content}</button>`;
const cmd=(name,text,cls)=>`<button type="button" data-cmd="${name}" class="${cls}">${esc(text)}</button>`;
const input=(name,title,value='',type='text',attrs='')=>`<label>${esc(title)}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const cross='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
function dialog(title,html){
    sheet.innerHTML=`<div class="line"><h2 id="sheet-title">${title}</h2><button type="button" data-cmd="dismiss" aria-label="Close" class="round">${cross}</button></div>${html}`;
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
}
const ask=(title,fields,label,fn)=>dialog(esc(title),`<form data-job="${forms.push(fn)-1}">${fields}<button class="primary" type="submit">${esc(label)}</button></form>`);
let hiding;
function notify(text){
    clearTimeout(hiding);
    toast.textContent=text;toast.classList.add('show');
    hiding=setTimeout(()=>toast.classList.remove('show'),2200);
}
const locate=()=>new Promise((resolve,reject)=>{
    if(!navigator.geolocation)return reject(Error('GPS unavailable'));
    navigator.geolocation.getCurrentPosition(({coords})=>resolve({lat:coords.latitude,lng:coords.longitude}),
        ()=>reject(Error('Location unavailable')),{enableHighAccuracy:true,timeout:5000});
});

// ── The bell for a new order ── Made on the phone, so there is no sound file.
let bell=null,known=null;
function ring(){
    if(!bell)return;
    for(let i=0;i<6;i++){
        const note=bell.createOscillator(),gain=bell.createGain(),at=bell.currentTime+i*.22;
        note.frequency.value=i%2?880:660;
        gain.gain.setValueAtTime(.0001,at);
        gain.gain.exponentialRampToValueAtTime(.18,at+.015);
        gain.gain.exponentialRampToValueAtTime(.0001,at+.21);
        note.connect(gain).connect(bell.destination);note.start(at);note.stop(at+.22);
    }
}
const sound={
    get on(){return !!bell;},
    async set(on){
        if(!on){bell?.close();bell=null;}
        else if(!bell){const next=new AudioContext();await next.resume();bell=next;}
    },
    again:ring
};
function ringing(orders){
    const ids=orders.map(o=>o.orderId),fresh=known&&ids.some(id=>!known.includes(id));
    known=ids;
    if(!fresh)return;
    notify(staff.role==='rider'?'New order available':'New order received');
    ring();
}
// Phone notifications need a server, so here the switch only remembers itself.
let alertsOn=false;
const alerts={on:()=>alertsOn,async toggle(){alertsOn=!alertsOn;}};

const partner=createPartner({app,api:(...a)=>api(staff.role,...a),staff,esc,cmd,input,action,ask,dialog,notify,native:false,
    ringing,resetRing(){known=null;},sound,alerts,locate,later:()=>setTimeout(refresh,60)});

// ── Drawing ──
let last=null,working=false,polling=null;
const spots='button,a,input';
async function render(){
    actions=[];forms=[];
    let html;
    try{html=await partner.view();}catch(error){({actions,forms}=shown);throw error;}
    shown={actions,forms};
    app.className='partner';
    if(html===last)return;
    // The keyboard and screen readers stay on the control they were using.
    const held=app.contains(document.activeElement)?document.activeElement:null,at=held?[...app.querySelectorAll(spots)].indexOf(held):-1;
    app.innerHTML=last=html;
    if(partner.mounted())scrollTo(0,0);
    if(!held)return;
    const all=[...app.querySelectorAll(spots)],again=all.find(el=>el.getAttribute('aria-label')===held.getAttribute('aria-label'))||all[at];
    again?.focus({preventScroll:true});
    if(held.selectionStart!=null&&again?.type===held.type)again.setSelectionRange(held.selectionStart,held.selectionEnd);
}
async function run(fn){
    try{await fn();}
    catch(error){
        if(!sheet.open)return notify(error.message);
        sheet.querySelector('.warning')?.remove();
        sheet.insertAdjacentHTML('afterbegin','<p class="warning" role="alert">'+esc(error.message)+'</p>');
        sheet.scrollTop=0;
    }
}
async function perform(fn,keepOpen=false){
    if(working||!fn)return;
    working=true;app.inert=true;
    try{
        await polling;
        if(!keepOpen&&sheet.open)sheet.close();
        await fn();
        if(!sheet.open)await render();
    }finally{working=false;app.inert=false;}
}
function refresh(){
    if(working||polling||partner.held()||sheet.open||document.hidden&&!sound.on||document.activeElement.matches('input:not([data-find])'))return;
    polling=run(render).finally(()=>{polling=null;});
}

document.addEventListener('click',e=>{
    const button=e.target.closest('[data-do],[data-cmd]');
    if(!button)return;
    if(button.dataset.do){const fn=shown.actions[button.dataset.do];run(()=>perform(fn));}
    else if(button.dataset.cmd==='dismiss')sheet.close();
    else if(button.dataset.cmd==='signout'){sheet.close();notify('Signing in and out belongs to the full app.');}
});
document.addEventListener('submit',e=>{
    const form=e.target;
    if(!form.dataset.job)return;
    e.preventDefault();
    const fn=shown.forms[form.dataset.job],data=Object.fromEntries(new FormData(form));
    run(()=>perform(async()=>{
        try{await fn(data);}
        catch(error){
            const code=form.querySelector('[name=code]');
            if(code){
                code.value='';code.dispatchEvent(new Event('input',{bubbles:true}));
                if(error.code==='CODE_LOCKED')form.querySelector('[type=submit]').disabled=true;
                else code.focus();
            }
            throw error;
        }
        if(form.isConnected&&sheet.open)sheet.close();
    },true));
});
sheet.addEventListener('close',()=>setTimeout(refresh,60));
document.addEventListener('visibilitychange',refresh);
// The other side changed an order, in this window or another tab.
addEventListener('storage',refresh);
setInterval(refresh,6000);
run(render);
