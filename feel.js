// Touch and motion for the Partner app. Screens only describe a control;
// this file decides how it answers a finger.
import {buzz,chime,tapSounds} from './chime.js';
export {buzz,chime,tapSounds};
const root=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let drag;

// A slide is a real button. Dragging it, tapping twice, the keyboard and a
// screen reader all work, but a single stray tap does nothing.
export const slideParts=(text,knob)=>'<span class="slide-fill"></span><span class="slide-text">'+text+'</span><span class="knob">'+knob+'</span>';
const travel=el=>el.clientWidth-el.querySelector('.knob').offsetWidth-2*el.querySelector('.knob').offsetLeft;
function place(el,x){
    const max=travel(el);
    el.style.setProperty('--x',x+'px');
    el.style.setProperty('--part',max>0?x/max:0);
}
function finish(el){
    el.classList.remove('again','held');el.classList.add('done');
    place(el,travel(el));
    buzz('lock');chime('lock');
}
export function settle(){
    for(const el of document.querySelectorAll('.slide.done')){el.classList.remove('done');place(el,0);}
    refuse(document.querySelector('#sheet[open]'));
}
export function refuse(el){
    buzz('no');chime('no');
    if(el&&!calm.matches)el.animate({translate:['0','-9px','8px','-6px','4px','0']},{duration:380,easing:'ease-out'});
}
export const dragging=()=>!!drag;

// Digits typed on our own keys: large, fast, and with a click for each one.
const keys=[...'123456789'].map(k=>[k,k,k]);
keys.push(['','',''],['0','0','0'],['back','Delete digit','<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M10 4h13q2 0 2 2v12q0 2-2 2H10L3 12ZM13 9l6 6m0-6-6 6"/></svg>']);
export const keypad=()=>'<div class="keypad">'+keys.map(([key,label,face])=>key?
    '<button type="button" class="key'+(key==='back'?' key-back':'')+'" data-key="'+key+'" aria-label="'+label+'">'+face+'</button>':'<span></span>').join('')+'</div>';
export const digits=(name,label,size,{secret=false,auto=false,attrs=''}={})=>'<label class="digits'+(secret?' secret':'')+'"><span class="digits-label">'+label+'</span>'+
    '<span class="cells" aria-hidden="true">'+'<i></i>'.repeat(size)+'</span>'+
    '<input name="'+name+'" type="'+(secret?'password':'text')+'" data-size="'+size+'" '+(auto?'data-auto ':'')+
    'required inputmode="none" pattern="[0-9]{'+size+'}" maxlength="'+size+'" '+attrs+'></label>';
function paint(field){
    const cells=field.parentElement.querySelectorAll('.cells i'),secret=field.type==='password';
    cells.forEach((cell,i)=>{
        cell.className=i<field.value.length?'on':i===field.value.length?'next':'';
        cell.textContent=secret?'':field.value[i]||'';
    });
    const form=field.form;
    form?.classList.toggle('ready',form.checkValidity());
}
export function clearDigits(form){
    for(const field of form.querySelectorAll('[data-size]')){field.value='';paint(field);}
}
function press(key){
    const form=key.closest('form'),fields=[...form.querySelectorAll('[data-size]')];
    if(!fields.length)return;
    const full=f=>f.value.length>=+f.dataset.size;
    let field;
    if(key.dataset.key==='back'){
        field=fields.findLast(f=>f.value);
        if(!field)return;
        field.value=field.value.slice(0,-1);
    }else{
        field=fields.find(f=>!full(f));
        if(!field)return;
        field.value+=key.dataset.key;
    }
    field.dispatchEvent(new Event('input',{bubbles:true}));
    if(key.dataset.key!=='back'&&field.hasAttribute('data-auto')&&fields.every(full))setTimeout(()=>form.isConnected&&form.requestSubmit(),140);
}

document.addEventListener('pointerdown',e=>{
    const control=e.target.closest('button,a,summary');
    if(control&&!control.disabled)buzz('tap');
    if(control?.dataset.key)chime('key');
    const el=e.target.closest('.slide');
    if(!el||e.button||el.classList.contains('done'))return;
    el.setPointerCapture(e.pointerId);el.classList.add('held');
    drag={el,start:e.clientX,max:travel(el),x:0,step:0,moved:false};
});
document.addEventListener('pointermove',e=>{
    if(!drag)return;
    const x=Math.max(0,Math.min(drag.max,e.clientX-drag.start));
    if(x>6)drag.moved=true;
    drag.x=x;place(drag.el,x);
    const step=Math.floor(x/drag.max*6);
    if(step!==drag.step){drag.step=step;buzz('tick');}
});
let ended={};
function release(e){
    if(!drag)return;
    const {el,x,max,moved}=drag;drag=null;
    el.classList.remove('held');
    ended={el,moved,at:performance.now()};
    if(e.type==='pointerup'&&x>max*.68){finish(el);el.dataset.go='';el.click();}
    else place(el,0);
}
document.addEventListener('pointerup',release);
document.addEventListener('pointercancel',release);
document.addEventListener('click',e=>{
    const key=e.target.closest('[data-key]');
    if(key){press(key);return;}
    // Marks what was pressed, so it can show that it is working.
    document.querySelector('.busy')?.classList.remove('busy');
    e.target.closest('.big,.tab,.seg button,.toggle,.primary,.batch-dish')?.classList.add('busy');
    const el=e.target.closest('.slide');
    if(!el)return;
    if('go' in el.dataset){delete el.dataset.go;return;}
    const stop=()=>{e.stopPropagation();e.preventDefault();};
    if(el.classList.contains('done')||ended.el===el&&ended.moved&&performance.now()-ended.at<90)return stop();
    if(!e.detail||el.classList.contains('again')){finish(el);return;}
    stop();
    const text=el.querySelector('.slide-text'),words=text.textContent;
    el.classList.add('again');text.textContent='Tap again to confirm';
    setTimeout(()=>{if(!el.classList.contains('done')){el.classList.remove('again');text.textContent=words;}},2600);
},true);
document.addEventListener('input',e=>{if(e.target.matches('[data-size]'))paint(e.target);});

// Pull a sheet down by its top edge to close it.
const sheet=document.querySelector('#sheet');
let pull;
sheet.addEventListener('pointerdown',e=>{
    if(!root.dataset.partner||e.target.closest('button,input')||e.clientY-sheet.getBoundingClientRect().top>64)return;
    pull={y:e.clientY,by:0};sheet.setPointerCapture(e.pointerId);
});
sheet.addEventListener('pointermove',e=>{
    if(!pull)return;
    pull.by=Math.max(0,e.clientY-pull.y);sheet.style.translate='0 '+pull.by+'px';
});
const drop=()=>{
    if(!pull)return;
    const {by}=pull;pull=null;
    sheet.style.translate='';
    if(by>110){buzz('tick');sheet.close();}
    else if(by)sheet.animate({translate:['0 '+by+'px','0 0']},{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});
};
sheet.addEventListener('pointerup',drop);
sheet.addEventListener('pointercancel',drop);
