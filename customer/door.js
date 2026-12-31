// Pick the delivery door on a map. The hungry i from the logo is the pin: move
// the map until they stand at your door. Coordinates are typed by hand only when
// the map cannot load.
import {createMap,placed} from '../map.js';
import {customerMark} from './logo.js';
import {buzz} from '../feel.js';

let open=null;
export const closeDoor=()=>{open?.stop();open=null;};
export function doorMap(form,start){
    closeDoor();
    const box=form.querySelector('.door-map'),{lat,lng,area}=form.elements,map=open=createMap();
    box.innerHTML='<span class="you" aria-hidden="true"><i></i><b>'+customerMark+'</b></span><p class="spot" role="status">Finding the map</p>';
    box.prepend(map.el);map.el.classList.add('open','choose');
    const words=box.querySelector('.spot');
    let known=placed({lat:parseFloat(lat.value),lng:parseFloat(lng.value)}),ready=false,rest;
    const need=yes=>{lat.required=lng.required=yes;};
    need(false);
    const giveUp=()=>{if(!ready&&form.isConnected){box.classList.add('no-map');need(true);}};
    const slow=setTimeout(giveUp,7000);
    function tell(){
        if(!ready)return;
        const {street,place}=map.about();
        words.textContent=known?[street,place].filter(Boolean).join(', ')||'Your door is here':'Move the map to your door';
        if(known&&place&&(!area.value||area.dataset.auto===area.value))area.value=area.dataset.auto=place;
    }
    function land(){
        if(!form.isConnected)return;
        box.classList.remove('lifting');
        if(map.el.classList.contains('moved')){
            const at=map.centre();
            known=true;lat.value=at.lat.toFixed(6);lng.value=at.lng.toFixed(6);buzz('tick');
        }
        tell();
    }
    map.pick(known?{lat:+lat.value,lng:+lng.value}:start,{
        moving(){
            if(!ready)return;
            if(map.el.classList.contains('moved'))box.classList.add('lifting');
            clearTimeout(rest);rest=setTimeout(land,170);
        },
        loaded(ok){
            if(!ok)return giveUp();
            clearTimeout(slow);
            if(!ready){ready=true;box.classList.remove('no-map');need(false);}
            tell();
        }
    });
    for(const el of [lat,lng])el.addEventListener('change',()=>{
        const p={lat:parseFloat(lat.value),lng:parseFloat(lng.value)};
        if(placed(p)){known=true;map.pick(p);}
    });
    return {
        go(p){known=true;lat.value=p.lat;lng.value=p.lng;map.pick(p);tell();},
        note(text){words.textContent=text;}
    };
}
