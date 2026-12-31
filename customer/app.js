// The Farzii customer app. Every screen is drawn here from the sample data in
// ../sample-api.js.
import {api as ask_} from '../sample-api.js';
import {tripView,mountTrip,light} from './road.js';
import {him} from './clay.js';
import {lead,now,isLive,opening,press,morph,added,orderSlide,riding,plates,welcome,cover} from './shop.js';
import {settle} from '../feel.js';
const storage={
    getItem:key=>sessionStorage.getItem('farzii:'+key),
    setItem:(key,value)=>sessionStorage.setItem('farzii:'+key,value),
    clear:()=>Object.keys(sessionStorage).filter(k=>k.startsWith('farzii:')).forEach(k=>sessionStorage.removeItem(k))
};
const $ = selector => document.querySelector(selector);
const app = $('#app'), sheet = $('#sheet');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const drawings = {
    search:'<circle cx="10" cy="10" r="8"/><path d="m16 16 6 6"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
    back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
    chevron:'<path d="m6 9 6 6 6-6"/>',
    next:'<path d="m9 6 6 6-6 6"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l5 3"/>',
    sort:'<path d="M2 5h5m5 0h10M2 12h11m5 0h4M2 19h4m5 0h11"/><circle cx="9.5" cy="5" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><circle cx="8.5" cy="19" r="2.5"/>',
    price:'<path d="M21 3h-9L2 13l9 9 11-11z"/><circle cx="17" cy="7.5" r="1"/>',
    swap:'<path d="M6 3v18l-4-4m4 4 4-4M18 21V3l4 4m-4-4-4 4"/>',
    leaf:'<path d="M4 19C0 3 14 6 21 2c0 7 3 22-14 19M2 22l13-11"/>',
    star:'<path d="m12 2 3.15 6.42 7.13 1.04-5.15 5.02 1.23 7.1L12 18.2l-6.36 3.38 1.23-7.1-5.15-5.02 7.13-1.04z"/>',
    pin:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 1C6.7 1 3 4.9 3 10c0 4.8 7 12.2 8.3 13.1a1 1 0 0 0 1.4 0C14 22.2 21 14.8 21 10c0-5.1-3.7-9-9-9Zm0 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/>',
    user:'<circle cx="12" cy="6.5" r="5"/><path d="M2.5 22c0-10.5 19-10.5 19 0"/>',
    home:'<path d="m2 11 9-9q1-1 2 0l9 9q1 1-1 1h-1v8q0 2-2 2h-3v-7H9v7H6q-2 0-2-2v-8H3q-2 0-1-1Z"/>',
    orders:'<path d="M5 22V4q0-2 2-2h11q2 0 2 2v18l-4-2-4 2-3.5-2-3.5 2ZM9 8h7m-7 4h7m-7 4h4"/>',
    cart:'<path d="M4 6.5h16l1.5 13a2 2 0 0 1-2 2.5h-15a2 2 0 0 1-2-2.5ZM8 9V5a4 4 0 0 1 8 0v4"/>',
    bike:'<path d="M2 16h12l3-5-2-7h-3m5 2h3M2 15l2-6h7l1 4m4-4h3l3 6"/><circle cx="5" cy="18" r="2.5"/><circle cx="19.5" cy="18" r="2.5"/>',
    heart:'<path d="M12 21 3.5 12.6C-3 5.6 6-1 12 5.7 18-1 27 5.6 20.5 12.6Z"/>',
    share:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v10q0 2 2 2h12q2 0 2-2V10h-2"/>',
    bell:'<path d="M12 2a7 7 0 0 0-7 7v5l-2 4h18l-2-4V9a7 7 0 0 0-7-7ZM9.5 21h5"/>',
    edit:'<path d="m4 20 1-5L16 4l4 4L9 19Z"/>',
    bin:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15"/>',
    repeat:'<path d="M4 11a8 8 0 0 1 14-4l3 3m0-6v6h-6M20 13a8 8 0 0 1-14 4l-3-3m0 6v-6h6"/>',
    aim:'<circle cx="12" cy="12" r="6"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
    out:'<path d="M10 3H5v18h5M9 12h12m-5-5 5 5-5 5"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    check:'<path d="m3 12 6 6L21 5"/>',
    plus:'<path d="M4 12h16M12 4v16"/>', minus:'<path d="M4 12h16"/>'
};
const icon = (name, cl = '') => `<svg class="icon ${name} ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[name]}</svg>`;
const button = (act, label, html, cls = '') => `<button type="button" class="${cls}" data-do="${act}" aria-label="${esc(label)}">${html}</button>`;
function picture(id,name,cls=''){
    const content=id?'<img alt="" loading="lazy" src="'+id+'">':'<span class="placeholder">'+cover+'</span>';
    return `<span class="photo ${cls}" role="img" aria-label="${esc(name)}">${content}</span>`;
}

// Keep a missing or withdrawn photo from breaking the menu layout.
document.addEventListener('error',event=>{
    if(event.target instanceof HTMLImageElement){
        const frame=event.target.closest('.photo');
        if(frame)frame.innerHTML='<span class="placeholder">'+cover+'</span>';
    }
},true);
const spot = id => restaurants.find(r => r.id === id);
let state,restaurants=[],locations=[],signedIn=false,zone,quote,busy=false;
const save = () => storage.setItem('cart',JSON.stringify(state));
const items = () => state.lines;
const quantity = () => items().reduce((n,d)=>n+d.qty,0);
const total = () => items().reduce((n,d)=>n+d.price*d.qty,0);
const pin = ({lat,lng})=>({lat,lng});
const orderLines = () => items().map(({id,qty,portionId,addons})=>({itemId:id,qty,portionId,addons}));
const cmd=(key,text,cls='pill')=>button(key,text,esc(text),cls);
const input=(name,title,value='',type='text',attrs='')=>`<label>${esc(title)}<input name="${name}" type="${type}" value="${esc(value)}" ${attrs}></label>`;
const submit=text=>`<button class="primary" type="submit">${esc(text)}</button>`;
const city='Bengaluru';
const api=(path,body,method)=>ask_('customer',path,body,method);
let contact=null;
const addressFields=({lat,lng,area='',line,landmark})=>({lat,lng,area,line,landmark});
function contactFields(optional=false){
    return input('recipient','Recipient name',contact?.name||'','text',(optional?'':'required ')+'maxlength="100" autocomplete="name"')+
        input('phone','Mobile number',contact?.phone||'','tel',(optional?'':'required ')+'maxlength="20" autocomplete="tel"');
}
async function saveContact(fields){
    const next={name:fields.recipient.trim(),phone:fields.phone.trim()};
    if(!next.name||!next.phone)throw Error('Enter your name and mobile number.');
    contact=(await api('/me/profile',next,'PUT')).contact;
}
function editContact(){
    dialog('Delivery contact','<form id="contact">'+contactFields()+submit('Save contact')+'</form>');
}
let menuRequest=0;
async function loadMenu(address,{change=false,remember=null}={}){
    const request=++menuRequest,out=await api('/zones/resolve',pin(address)),list=(await api('/catalog')).restaurants;
    if(remember){
        const result=await api('/me/addresses',{...address,...remember},'PUT');
        state.addressId=result.address.id;state.addressLabel=result.address.label;
        if(result.contact)contact=result.contact;
    }
    if(request!==menuRequest)return;
    if(change)quote=null;
    state.address=address;zone=out;
    locations=[esc(address.area||address.line)];
    restaurants=list.map(r=>describeMenu(r,address)).sort((a,b)=>Number(b.open)-Number(a.open));
    save();
    if(change)visit();
}
function describeMenu({items,...r},address){
    const dishes=items.map(d=>({...d,name:esc(d.name),group:esc(d.category),description:esc(d.description||''),keywords:'',
        price:d.price??Math.min(...d.portions.map(p=>p.price)),photo:d.image||(d.id==='dosa'?'media/food/dosa.svg':'')}));
    return {...r,name:esc(r.name),types:r.cuisines.map(esc),dishes,veg:dishes.every(d=>d.veg),minutes:r.prepMinutes,
        distance:Math.hypot(r.lat-address.lat,(r.lng-address.lng)*.975)*111.2};
}
const countText = n => `${n} item${n===1?'':'s'}`;
let view, current, homeFilters = {}, searchFilters = {}, query = '', menuQuery = '', section = 'Popular', veg = false, collapsed = false, tab = 'dishes';
let resultsLimit=40;
let previous, scrollPositions = {}, timer;
// Keep each restaurant's place when navigating back from a dish. A change
// to the menu or filters invalidates its saved position.
const dishPositions = new Map();
function enableDishRows(container) {
    const [before, after] = ['Previous dishes','Next dishes'];
    for (const row of container.querySelectorAll('.restaurant .tiles')) {
        const link = row.previousElementSibling;
        const key = link.getAttribute('href');
        const cards = row.children;
        if (cards.length <= 3) {
            dishPositions.delete(key);
            continue;
        }
        const name = link.querySelector('h2').textContent.trim();
        const controls = document.createElement('div');
        controls.className = 'dish-controls';
        link.after(controls);
        row.setAttribute('role','group');
        row.setAttribute('aria-label',name);
        function button(direction, label) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('aria-label',label+' · '+name);
            btn.innerHTML = icon('next');
            btn.addEventListener('click', e=>{
                e.stopPropagation();
                const step = cards[1].getBoundingClientRect().x - cards[0].getBoundingClientRect().x;
                row.scrollBy({left:direction*step*3,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
            });
            controls.append(btn);
            return btn;
        }
        const prev = button(-1,before);
        const next = button(1,after);
        prev.disabled = true;
        const signature = Array.from(cards, card=>card.getAttribute('href')).join('|');
        const saved = dishPositions.get(key);
        function update() {
            const end = row.scrollWidth-row.clientWidth;
            prev.disabled = row.scrollLeft <= 1;
            next.disabled = row.scrollLeft >= end-1;
            if (end>0) dishPositions.set(key,{signature,fraction:row.scrollLeft/end});
        }
        if (saved?.signature === signature) {
            row.scrollLeft = saved.fraction*(row.scrollWidth-row.clientWidth);
            update();
        } else dishPositions.delete(key);
        row.addEventListener('scroll',update,{passive:true});
        row.addEventListener('keydown',event=>{
            const step = event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;
            if(!step) return;
            const target = event.target.closest('a');
            const adjacent = step===1 ? target?.nextElementSibling : target?.previousElementSibling;
            if(adjacent) {
                event.preventDefault();
                adjacent.focus();
            }
        });
    }
}
const rating = r => !r.dishes.length?'<b class="tag">Menu unavailable</b>':!r.open?'<b class="tag">Closed</b>':'';
const duration = r => `${r.minutes} min prep`;
const distance = r => `${r.distance.toFixed(1)} km direct`;
function navigation() {
    return `<nav aria-label="Main">${['Home','Search','Orders','Cart'].map(label=>{
        const id = label.toLowerCase();
        return `<a href="#${id}" ${view===id?'aria-current="page"':''}><span>${icon(id)}${id==='cart'&&quantity()?`<b>${quantity()}</b>`:''}</span>${label}</a>`;
    }).join('')}</nav>`;
}
const profileButton = () => button('profile','Profile',icon('user'),'profile round');
function profile(){
    const favourites=state.favourites.filter(spot).map(id=>
        `<a class="fav" href="#menu/${id}">${picture(spot(id).dishes[0]?.photo,spot(id).name)}<b>${spot(id).name}</b></a>`).join('');
    const row=(act,text,mark)=>button(act,text,icon(mark)+'<span>'+esc(text)+'</span>'+icon('next'),'option row'),name=contact?.name||'You';
    dialog('Your profile',`<div class="me"><span class="face" aria-hidden="true">${esc((name||'F').slice(0,1).toUpperCase())}</span><p><b>${esc(name)}</b>${contact?.phone?'<br>'+esc(contact.phone):''}</p></div>
        <a class="option row" href="#orders">${icon('orders')}<span>Your orders</span>${icon('next')}</a>
        ${row('location','Delivery address','pin')}
        ${row('contact',contact?.phone?'Edit contact, '+contact.phone:'Add delivery contact','user')}
        <h3 class="favourites-title">Your favourites</h3>
        ${favourites?'<div class="favs">'+favourites+'</div>':'<p>Tap the heart on a restaurant menu to save it here.</p>'}
        ${row('signout','Sign out','out')}`);
}
const placeButton=()=>button('location','Delivery location, '+locations[state.area],
    `${icon('pin')}<span><b>${state.addressLabel?esc(state.addressLabel):locations[state.area]}${icon('chevron')}</b><small>${esc(state.address?.line||city)}</small></span>`,'location');
const header=()=>'<header>'+placeButton()+profileButton()+'</header>';
const chip = (key, symbol, label, active) => `<button class="chip" data-do="filter:${key}" aria-pressed="${!!active}">${icon(symbol)}${label}${key==='sort'&&view==='home'?icon('chevron'):''}</button>`;
function filters() {
    const home=view==='home', f=home?homeFilters:searchFilters;
    return `<div class="chips">${chip('sort',home?'sort':'swap','Sort',f.sort)}
        ${home?chip('veg','leaf','All items veg',f.veg):chip('budget','price','Under ₹250',f.budget)}
        ${chip('fast',home?'clock':'bike','Prep under 30 min',f.fast)}
</div>`;
}
function sortBy(list, f) {
    const value = item => {
        const r = item.r || item;
        if (f.sort==='fastest') return r.minutes;
        if (f.sort==='nearest') return r.distance;
        if (f.sort==='price') return item.d?.price ?? Math.min(...r.dishes.map(d=>d.price));
        return 0;
    };
    return list.sort((a,b)=>value(a)-value(b));
}
const qualifies = (r, f) => (!f.veg || r.veg) && (!f.fast || r.minutes < 30);
// The symbol is a drawing's name, or the two people from the logo.
const blank = (title,text,act='reset',label='Clear filters',symbol=him('shrug'),also='') => `<div class="blank">${symbol[0]==='<'?symbol:icon(symbol)}<h2>${title}</h2><p>${text}</p>${button(act,label,label,'outline')}${also}</div>`;

const facts=r=>`<p class="meta"><span>${icon('clock')}${duration(r)}</span><span>${distance(r)}</span><span>${r.types[0]}</span></p>`;
const heart=r=>{
    const kept=state.favourites.includes(r.id);
    return button('keep:'+r.id,(kept?'Remove ':'Save ')+r.name,icon('heart'),'keep'+(kept?' saved':''));
};
function card(r) {
    return `<article class="restaurant${r.open?'':' shut'}">
    <a class="restaurant-link" href="#menu/${r.id}">
      <div class="line"><h2>${r.name}</h2>${rating(r)}</div>${facts(r)}
    </a>
    <div class="tiles">${r.dishes.map(d=>`<a href="#menu/${r.id}/${d.id}">
        ${picture(d.photo,d.name)}
        <strong>${d.name}</strong><b>₹${d.price}</b>
    </a>`).join('')}</div>${heart(r)}</article>`;
}
const plate=cat=>'<span class="plate">'+(plates[cat]?'<img src="media/dishes/'+plates[cat]+'.webp" alt="" loading="lazy">':'<img src="media/food/dosa.svg" alt="" loading="lazy">')+'</span>';
// Keep shortcuts useful when a zone only offers part of the illustrated menu.
const served=()=>Object.keys(plates).filter(cat=>restaurants.some(r=>r.dishes.some(d=>
    matching([d.name,d.keywords,d.group,r.name].join(' '),cat))));
function seeAll(kind){
    const value=kind==='value';
    const choices=value?restaurants.filter(r=>r.open).flatMap(r=>r.dishes.filter(d=>d.available&&d.price<150).map(d=>({r,d}))).sort((a,b)=>a.d.price-b.d.price):served();
    const grid=choices.map(entry=>{
        if(!value)return `<a href="#search/${encodeURIComponent(entry)}">${plate(entry)}${entry}</a>`;
        const {r,d}=entry;
        return `<a href="#menu/${r.id}/${d.id}">${picture(d.photo,d.name)}${d.name}<b>₹${d.price}</b></a>`;
    }).join('');
    dialog(value?'Under ₹150':'Explore all food','<div class="browse-all">'+grid+'</div>');
}
const allFood=kind=>button('seeAll:'+kind,kind==='value'?'See all under ₹150':'See all categories',icon('arrow')+'See all','all-food');
function categoryStrip(){
    const available=served();
    if(!available.length)return '';
    return `<food-arc class="categories">${available.map(cat=>
        `<a href="#search/${cat}">${plate(cat)}${cat}</a>`).join('')}${allFood('categories')}</food-arc>`;
}
// A short shelf of small prices, two dishes a kitchen at most.
function bargains(){
    const seen={};
    const list=restaurants.filter(r=>r.open).flatMap(r=>r.dishes.filter(d=>d.available&&d.price<150&&d.photo).map(d=>({r,d})))
        .sort((a,b)=>a.d.price-b.d.price).filter(({r})=>(seen[r.id]=(seen[r.id]||0)+1)<3).slice(0,10);
    return list.length<4?'':`<section class="shelf"><h2>Under ₹150</h2><div class="shelf-row">${list.map(({r,d})=>`<a href="#menu/${r.id}/${d.id}">${picture(d.photo,d.name)}<strong>${d.name}</strong><span>${r.name}</span><b>₹${d.price}</b></a>`).join('')}${allFood('value')}</div></section>`;
}
function discoveryBar(){
    const categories=served().slice(0,3);
    const hints=categories.length===3?'<span aria-hidden="true" class="hints">'+[...categories,categories[0]].map(cat=>'<span>“'+cat+'”</span>').join('')+'</span>':'a dish';
    return `<div class="dock discover">
        <a href="#search" aria-label="Search restaurants or dishes" class="searchbox fake">${icon('search')}<span>Search</span> ${hints}</a>
        <button class="pick-one" type="button" data-do="ask" aria-label="Choose for me">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M10 2Q11 12 20 13Q11 14 10 23Q9 14 1 13Q9 12 10 2M19 0Q19 5 24 6Q19 6 19 11Q18 6 14 6Q18 5 19 0"/></svg>
          Pick for me
        </button>
    </div>`;
}
function home() {
    const places = sortBy(restaurants.filter(r=>qualifies(r,homeFilters)),homeFilters);
    return `${header()}
        ${discoveryBar()}
        ${lead(restaurants)}
        <div id="live-order">${liveCard()}</div>
        ${categoryStrip()}
        <div id="again">${againShelf()}</div>
        ${bargains()}
        <div class="line nearby"><h1>Restaurants near you</h1><span>${places.length} ${places.length===1?'place':'places'}</span></div>
        ${filters()}
        <div class="listing">${places.map(card).join('')||blank('No nearby matches','Try removing a filter.')}</div><div id="bag">${cartBar()}</div>${navigation()}`;
}
function field(text, placeholder) {
    return `<div class="searchbox">${icon('search')}<input id="query" type="search" value="${esc(text)}" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off" spellcheck="false">
      ${button('clear','Clear search',icon('close'),'clear'+(text?'':' hide'))}</div>`;
}
let recent=[];
function recentSearches(){
    if(!signedIn||!recent.length)return '';
    return `<section class="recents"><div class="line"><h2>Recent searches</h2><button data-do="forgetSearch">Clear</button></div>
        <div class="queries">${recent.map(q=>`<a href="#search/${encodeURIComponent(q)}">${icon('clock')}${esc(q)}</a>`).join('')}</div></section>`;
}
function searchPage() {
    return `<div class="dock searchline">${button('back','Go back',icon('back'),'round')}${field(query,'Search restaurants or dishes')}</div>
        <div id="results">${searchResults()}</div><div id="bag">${cartBar()}</div>${navigation()}`;
}
function matching(value, q) {
    return q.toLowerCase().trim().split(/\s+/).every(word=>value.toLowerCase().includes(word.replace(/^rolls$/, 'roll')));
}
function searchResults() {
    const results=[], places=[];
    for(const r of restaurants) {
        if(!qualifies(r,searchFilters)) continue;
        const hits = r.dishes.filter(d=>(!searchFilters.budget || d.price<250) && matching([d.name,d.keywords,d.group,r.name].join(' '),query));
        if((!r.dishes.length&&!searchFilters.budget&&matching(r.name,query))||hits.length || (matching(r.types.join(' '),query) && r.dishes.some(d=>!searchFilters.budget||d.price<250))) places.push(r);
        for(const d of hits) results.push({r,d});
    }
    const tabs = [['dishes','Dishes',results.length],['restaurants','Restaurants',places.length]];
    const list = tab==='dishes' ? sortBy(results,searchFilters).slice(0,resultsLimit).map(({r,d})=>`<article class="hit">
      <a class="hit-body" href="#menu/${r.id}/${d.id}">
        ${picture(d.photo,d.name)}
        <div><h3>${d.name}</h3><p>${r.name}</p>${r.open?`<p class="meta"><span>${icon('clock')}${duration(r)}</span></p>`:rating(r)}</div><strong>₹${d.price}</strong>
      </a></article>`).join('') : sortBy(places,searchFilters).map(card).join('');
    return `${query?'':recentSearches()+categoryStrip()}<div class="tabs">${tabs.map(([id,name,n])=>`<button data-do="tab:${id}" aria-pressed="${tab===id}">${name} (${n})</button>`).join('')}</div>
        ${filters()}<div class="listing ${tab}">${list||blank('No matches found','Try a different dish or restaurant.','reset','Reset search')}</div>${tab==='dishes'&&results.length>resultsLimit?cmd('loadMore','More dishes','secondary'):''}`;
}
function counter(d) {
    if(!current.open||!d.available)return '<b class="tag">Unavailable</b>';
    const custom=d.portions?.length||d.addonGroups?.length;
    const lines=state.store===current.id?state.lines.filter(l=>l.id===d.id):[];
    const qty=lines.reduce((sum,line)=>sum+line.qty,0);
    if(custom && !qty)return cmd('options:'+d.id,'Customise','add');
    // Multiple portions can share an item id. Pick the exact line to decrease.
    const subtract=lines.length>1?'chooseLine:'+d.id:'less:'+state.lines.indexOf(lines[0]);
    const add=(custom?'options:':'plus:')+d.id;
    return qty ? `<span class="stepper">${button(subtract,'Remove one '+d.name,icon('minus'))}<b>${qty}</b>${button(add,'Add one '+d.name,icon('plus'))}</span>`
        : button('plus:'+d.id,'Add '+d.name,'Add'+icon('plus'),'add');
}
const menuGroups = r => ['Popular',...new Set(r.dishes.map(d=>d.group))];
function menu() {
    const r = current;
    const saved = state.favourites.includes(r.id);
    return `<div class="hero">
        ${picture(r.dishes[0]?.photo,r.name)}
        <div class="hero-actions">${button('back','Go back',icon('back'),'round')}
            ${button('favourite',saved?'Remove favourite':'Save favourite',icon('heart'),'round '+(saved?'saved':''))}
            ${button('share','Share menu',icon('share'),'round')}</div>
    </div>
    <div class="menu-head">
      <div class="line"><h1>${r.name}</h1>${rating(r)}</div>
      ${cmd('reviews','Customer reviews','pill review-link')}
      ${facts(r)}</div>
    <div class="menu-panel">
      <div class="menu-tools"><div class="searchline">${field(menuQuery,'Search this menu')}
        <button class="veg-toggle" role="switch" aria-checked="${veg}" data-do="veg">Veg<span></span></button>
      </div><div id="groups">${groupTabs()}</div></div>
      <div id="dishes">${menuItems()}</div>
    </div>
    <div id="bag">${cartBar()}</div>`;
}
const groupTabs = () => `<div class="tabs menu-tabs">${menuGroups(current).map((g,i)=>`<button data-do="section:${i}" aria-pressed="${g===section && !menuQuery}">${g}</button>`).join('')}</div>`;
function menuItems() {
    if(!current.dishes.length)return '<p class="warning">This restaurant hasn’t published a menu yet.</p>';
    const dishes = current.dishes.filter(d => (!veg || d.veg) &&
        (menuQuery?matching(d.name+' '+d.keywords+' '+d.group,menuQuery):section==='Popular'||section===d.group));
    return `<button class="line group-title" data-do="collapse" aria-expanded="${!collapsed}"><h2>${menuQuery?'Search results':section} (${dishes.length})</h2>${icon('chevron')}</button>
    ${collapsed?'':`<div class="listing">${dishes.map(d=>`<article class="dish" id="dish-${d.id}">
       <div><div class="badges"><span role="img" class="diet ${d.veg?'green':''}" aria-label="${d.veg?'Vegetarian':'Non-vegetarian'}"></span></div>
        <h3>${d.name}</h3><strong>₹${d.price}</strong><p>${d.description}</p>
       </div>
       <div class="portion">${picture(d.photo,d.name)}<div class="control">${counter(d)}</div></div>
    </article>`).join('')||blank('No dishes found','Try another search or filter.','reset','Show all dishes')}</div>`}`;
}
function cartBar() {
    return quantity() ? `<a class="cta" href="#cart">${him('mini','parcel')}<b>${countText(quantity())}<span>₹${total()}</span></b><strong>View cart ${icon('arrow')}</strong></a>` : '';
}
const pageTitle = name => `<div class="page-title">${button('back','Go back',icon('back'),'round')}<h1>${name}</h1>${profileButton()}</div>`;
function cart(){
    return pageTitle('Your cart')+(!quantity()?blank('Your cart is empty','Choose a dish, or let him find you one.','home','Browse restaurants',him('carry'),findOne):`
        <section class="basket"><h2>${spot(state.store)?.name||'Your items'}</h2>
        ${items().map((d,i)=>`<div class="order-item">${picture(d.photo,d.name)}<div><h3>${d.name}</h3>${d.detail?'<p>'+esc(d.detail)+'</p>':''}<b>₹${d.price*d.qty}</b></div>
        <span class="stepper">${button('less:'+i,'Remove one '+d.name,icon('minus'))}<b>${d.qty}</b>${button('more:'+i,'Add one '+d.name,icon('plus'))}</span></div>`).join('')}
        <a class="more" href="#menu/${state.store}">${icon('plus')}Add more dishes</a></section>
                <section class="box where"><div><h3>Deliver to ${esc(state.addressLabel||"")||locations[0]}</h3><p>${esc(state.address.line)}, ${esc(state.address.landmark)}</p></div>
        ${button('location','Change address','Change','pill')}</section><section id="quote"><p class="box">Checking the latest prices…</p></section>`)+(quantity()?'':navigation());
}
let payWith='cash';
// The last step is a slide, so a stray tap cannot place an order.
function payBar(){
    if(!payWith||!quote)return '';
    const cash=payWith==='cash';
    return button('pay:'+payWith,(cash?'Place cash order · ₹':'Pay online · ₹')+quote.total,orderSlide(cash?'Slide to order':'Slide to pay','₹'+quote.total),'slide');
}
async function priceCart(){
    quote=null;
    const key=JSON.stringify(orderLines()),address=state.address;
    try{
        const q=await api('/cart/quote',{restaurantId:state.store,address:pin(address),lines:orderLines()});
        if(!$('#quote')||state.address!==address||key!==JSON.stringify(orderLines()))return;
        quote=q;
        $('#quote').innerHTML=`<section class="box contact">${contact?.phone?'<div class="line recipient"><span><b>'+esc(contact.name)+'</b> '+esc(contact.phone)+'</span>'+button('contact','Edit contact','Edit','pill')+'</div>':
            '<div id="newContact">'+contactFields()+'</div>'}
            ${input('note','Note for the kitchen','','text','maxlength="200" placeholder="Less spicy, no onion"')}</section>
        <section class="receipt"><h3>Your bill</h3><ul class="bill"><li><span>Food</span><span>₹${q.subtotal}</span></li>
            <li><span>Delivery, ${q.roadKm} km</span><span>${q.deliveryFee?'₹'+q.deliveryFee:'Free'}</span></li></ul>
            <div class="line"><h2>Total</h2><h2>₹${q.total}</h2></div></section>
        <fieldset class="ways"><legend>How will you pay?</legend>
            ${['cash','online'].map(way=>`<label><input type="radio" name="pay" value="${way}" ${way===payWith?'checked':''}><span>${way==='cash'?'Cash at the door':'Pay online now'}</span></label>`).join('')}</fieldset>
        <div id="pay">${payBar()}</div>`;
    }catch(e){if($('#quote')&&state?.address===address&&key===JSON.stringify(orderLines()))$('#quote').innerHTML=esc(e.message)+cmd('refresh','Try again');}
}
// Review text is always treated as plain text, including in the kitchen.
const reviewCard=r=>`<article class="review-card">
    <b aria-label="${r.stars} out of 5">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</b>
    <small>Verified order, ${new Date(r.submittedAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric'})}</small>
    <p>${esc(r.comment)}</p></article>`;
async function showReviews(path){
    dialog('Customer reviews','<div id="reviewFeed" aria-live="polite">Loading reviews…</div>');
    const feed=$('#reviewFeed');
    async function page(after){
        const data=await api(path+(after?'?after='+encodeURIComponent(after):''));
        if(!feed.isConnected||!sheet.open)return;
        if(!after)feed.innerHTML=data.count?
            '<h3>'+data.average.toFixed(1)+' ★ · '+data.count+(data.count===1?' review':' reviews')+'</h3>':
            '<p>No reviews yet. Reviews appear after a verified delivery.</p>';
        feed.querySelector('button')?.remove();
        feed.insertAdjacentHTML('beforeend',data.reviews.map(reviewCard).join(''));
        if(data.next){
            const more=document.createElement('button');
            more.type='button';more.className='pill';more.textContent='More reviews';
            more.onclick=()=>run(async()=>{more.disabled=true;try{await page(data.next);}finally{more.disabled=false;}});
            feed.append(more);
        }
    }
    try{await page();}catch(error){if(feed.isConnected)feed.textContent='Reviews are unavailable. Try again.';throw error;}
}
function writeReview(id){
    dialog('Review your order',`<form id="review" data-order="${esc(id)}"><div class="verdict">${him('shrug')}</div>
        <fieldset class="score"><legend>How was the food?</legend>
        ${[1,2,3,4,5].map(n=>`<label><input type="radio" name="stars" value="${n}" aria-label="${n} stars" required><span>★</span></label>`).join('')}
        </fieldset>
        <label>Tell others about your meal<textarea required maxlength="500" rows="4" name="comment" placeholder="What did you like? What could be better?"></textarea></label>
        <p>Your rating and comment will be shared with the restaurant and other customers. We leave your name out. Keep personal details out of your comment.</p>
        ${submit('Post review')}</form>`);
}
function orders(){return pageTitle('Your orders')+'<div id="history">'+riding('Getting your orders')+'</div>'+navigation();}
async function historyList(){
    const rows=(await api('/orders/mine')).orders;
    if(!$('#history'))return;
    rows.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
    const day=at=>new Date(at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
    const html=rows.map(o=>{
        const id=o.orderId.slice(1),shop=shopOf(o),tone=light(o.status);
        return `<article class="past" data-light="${tone}"><a href="#track/${id}">${picture(shop?.dishes[0]?.photo,o.restaurantName)}<div><div class="line"><h2>${esc(o.restaurantName)}</h2><b>₹${o.total}</b></div>
        <p>${o.itemCount?countText(o.itemCount)+', ':''}${day(o.createdAt)}</p><small>${city}, ${o.orderId}</small></div></a>
        <div class="line"><b class="tag">${esc(stages[o.status]||o.status.replaceAll('_',' '))}</b>${isLive(o)?button('follow:'+id,'Track order','Track','pill'):shop?button('repeat:'+id,'Order again from '+shop.name,icon('repeat')+'Order again','pill'):''}</div></article>`;
    }).join('')||
        blank('No orders yet','Your orders will appear here.','home','Browse restaurants',him('carry'),findOne);
    // Checked every few seconds, drawn only when something changed.
    if($('#history').dataset.shown!==html){$('#history').innerHTML=html;$('#history').dataset.shown=html;}
}
const stages={pending:'Order sent',confirmed:'Accepted',preparing:'Cooking',ready:'Packed and ready',picked_up:'Picked up',on_the_way:'On the way',delivered:'Delivered',cancelled:'Cancelled',not_delivered:'Not delivered'};
function track(){return pageTitle('Track order')+'<div id="tracking" aria-live="polite">'+riding('Checking your order')+'</div>'+navigation();}
async function tracking(){
    const id=location.hash.split('/')[1];
    if(!id||!(/^(Z[A-Z0-9]{6,30}|SP[A-Z0-9]{6,30})$/.test(id)))throw Error('Invalid order number.');
    const {order:o}=await api('/orders/'+id);
    const refund=o.refundStatus;
    if(!$('#tracking')||location.hash!=='#track/'+id)return;
    const live=['picked_up','on_the_way'].includes(o.status),phone=/^[+\d ]+$/.test(o.rider?.phone||'')?o.rider.phone:'';
    const html=`<div ${o.status==='delivered'?'data-delivered':''}>${tripView(o,esc)}
      ${o.deliveryCode?`<section class="hand"><div><h3>Delivery code</h3><p>Share it only when the food is in your hands.</p></div><div class="code"><b>${esc(o.deliveryCode)}</b></div></section>`:''}
      ${o.rider&&(live||o.status==='ready')?`<section class="hand rider"><span class="face" aria-hidden="true">${esc((o.rider.name||'R').slice(0,1).toUpperCase())}</span><div><h3>${esc(o.rider.name)}</h3><p>Your rider</p></div>${phone?`<a class="ring" href="tel:${esc(phone)}" aria-label="Call ${esc(o.rider.name)}">Call</a>`:''}</section>`:''}
      ${o.status==='delivered'?'<section class="box">'+(o.review?'<h3>Your review</h3>'+reviewCard(o.review):cmd('review:'+id,'Review your order','primary'))+'</section>':''}
      <section class="box"><div class="line"><h2>${esc(o.restaurant.name)}</h2><b>₹${o.total}</b></div><p>${o.orderId}, ${city}</p>
      <ul class="bill">${[...o.items.map(i=>[i.qty+' × '+i.name,'₹'+i.lineTotal]),['Delivery fee',o.deliveryFee?'₹'+o.deliveryFee:'Free'],...(o.discount?[['Discount','−₹'+o.discount]]:[]),['Payment',(o.paymentMethod==='cash'?'Cash':'Online')+', '+(refund||o.paymentStatus)]]
          .map(([k,v])=>`<li><span>${esc(k)}</span><span>${esc(v)}</span></li>`).join('')}</ul><p>Deliver to ${esc(o.address.line)}</p></section>
      <section class="box"><h3>Updates</h3><ul class="bill updates">${o.history.filter((h,i,all)=>h.status!==all[i-1]?.status).map(h=>`<li><span>${esc(stages[h.status]||h.status.replaceAll('_',' '))}</span><time>${new Date(h.at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}</time></li>`).join('')}</ul></section>
      ${o.canCancel!==false&&o.status==='pending'?cmd('cancel:'+id,'Cancel order'):''}</div>`;
    // The same page is left alone, so the scene never restarts between checks.
    const box=$('#tracking');
    if(box.dataset.shown!==html){box.innerHTML=html;box.dataset.shown=html;}
    mountTrip(box,o);
}
function notify(text) {
    clearTimeout(timer);
    $('#toast').textContent=text;
    $('#toast').classList.add('show');
    timer=setTimeout(()=>$('#toast').classList.remove('show'),2200);
}
function dialog(title, html) {
    sheet.innerHTML=`<div class="line"><h2 id="sheet-title">${title}</h2>${button('dismiss','Close',icon('close'),'round')}</div>${html}`;
    sheet.showModal();sheet.scrollTop=0;
}
function choices(title,action,options,chosen) {
    dialog(title,options.map(([key,label])=>button(action+':'+key,label,label+(key===chosen?icon('check'):''),'option')).join(''));
}
const findOne=cmd('ask','Choose for me','pill');
let past=[],again=null;
let live=null,liveAt=0,picked=null;
const liveCard=()=>signedIn&&live?now(live,stages[live.status],esc(live.restaurantName)):'';
async function watchLive(){
    if(!signedIn||document.hidden||Date.now()-liveAt<(live?9000:30000))return;
    liveAt=Date.now();
    const was=live?.orderId+live?.status;
    try{
        const rows=(await api('/orders/mine')).orders;
        if(!signedIn)return;
        const shelf=againShelf();
        past=rows.sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt));
        if(view==='home'&&$('#again')&&againShelf()!==shelf)$('#again').innerHTML=againShelf();
        live=rows.filter(isLive).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))[0]||null;
        if(was!==live?.orderId+live?.status&&view==='home'&&$('#live-order')){
            $('#live-order').innerHTML=liveCard();
            const update=$('#live-order .order-update');
            if(update&&was)update.textContent=stages[live.status];
        }
    }catch{/* Home works without it. */}
}
// ── Order again ── The same dishes at today's prices.
const shopOf=o=>restaurants.find(r=>r.name===esc(o.restaurantName));
function againShelf(){
    const met=new Set(),list=past.filter(o=>o.status==='delivered'&&shopOf(o)?.open&&!met.has(o.restaurantName)&&met.add(o.restaurantName)).slice(0,6);
    return !list.length?'':'<section class="shelf reorders"><div class="line"><h2>Order again</h2><a href="#orders">Past orders '+icon('arrow')+'</a></div><div class="shelf-row">'+list.map(o=>{
        const shop=shopOf(o);
        return button('repeat:'+o.orderId.slice(1),'Order again from '+shop.name,picture(shop.dishes[0]?.photo,shop.name)+'<span><strong>'+shop.name+'</strong><small>'+(o.itemCount?countText(o.itemCount)+' · ':'')+'₹'+o.total+' last time'+'</small></span><b>'+icon('repeat')+'Reorder</b>','usual');
    }).join('')+'</div></section>';
}
async function repeat(id){
    if(busy)return;
    busy=true;
    try{await run(async()=>{
        const {order:o}=await api('/orders/'+id),r=spot(o.restaurantId);
        if(!r?.open)return notify(o.restaurant.name+' isn’t taking orders right now.');
        const lines=[],count={};
        for(const i of o.items){
            const d=r.dishes.find(d=>d.id===i.itemId&&d.available),size=d?.portions?.find(p=>p.id===i.portion?.id);
            if(!d||!!d.portions?.length!==!!size)continue;
            const addons=[],names=size?[size.name]:[];
            let price=size?.price??d.price,left=(i.addons||[]).length;
            for(const g of d.addonGroups||[]){
                const chosen=g.options.filter(x=>x.available!==false&&(i.addons||[]).some(a=>a.optionId===x.id&&a.groupId===g.id));
                if(chosen.length<g.min||chosen.length>g.max){left=-1;break;}
                left-=chosen.length;
                if(chosen.length)addons.push({groupId:g.id,optionIds:chosen.map(x=>x.id)});
                for(const x of chosen){price+=x.price;names.push(x.name);}
            }
            if(left)continue;
            const qty=Math.min(i.qty,(d.maxQty||99)-(count[d.id]||0));
            if(qty<1)continue;
            count[d.id]=(count[d.id]||0)+qty;
            lines.push({id:d.id,qty,price,photo:d.photo,name:d.name,...(size||addons.length||d.addonGroups?.length?{portionId:size?.id,addons,detail:names.join(', ')}:{})});
        }
        if(!lines.length)return notify('These dishes aren’t on the menu right now.');
        again={store:r.id,lines,missing:o.items.length-lines.length};
        if(quantity())return dialog('Replace cart?',`<p>Start a new cart with your last order from ${r.name}?</p>${cmd('repeatNow','Replace cart','primary')}${cmd('dismiss','Keep cart')}`);
        fillAgain();
    });}finally{busy=false;}
}
function fillAgain(){
    if(!again)return;
    const {store,lines,missing}=again;
    again=null;state.store=store;state.lines=lines;delete state.key;save();
    if(location.hash==='#cart')render();else location.hash='cart';
    if(missing)notify(missing===1?'1 dish isn’t available today.':missing+' dishes aren’t available today.');
}
const suits=()=>{
    const h=+new Date().toLocaleString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'});
    return h>=5&&h<11?/paratha|sandwich|dosa|idli|poha|upma|egg|toast|chai|tea|coffee/i:h>=15&&h<19?/momo|roll|burger|sandwich|pizza|noodle|fries|samosa|pakod|chai|tea|coffee|shake/i:/biryani|thali|paneer|chicken|mutton|dal|rice|curry|noodle|kadhai|tikka|pizza/i;
};
function choose(){
    const onlyVeg=view==='menu'?veg:homeFilters.veg;
    const all=(view==='menu'?[current]:restaurants).filter(r=>r.open).flatMap(r=>r.dishes.filter(d=>d.available&&d.photo&&(!onlyVeg||d.veg)).map(d=>({r,d})));
    for(let i=all.length;i>1;){const j=Math.floor(Math.random()*i--);[all[i],all[j]]=[all[j],all[i]];}
    // What suits the hour comes first.
    const fits=({d})=>suits().test(d.name+' '+d.group);
    return [...all.filter(fits),...all.filter(x=>!fits(x))].slice(0,12);
}
let offers=[];
function suggest(){
    if(!zone)return;
    offers=choose();
    if(!offers.length)return notify('No kitchen is taking orders right now.');
    dialog('How about this?','<div class="found" aria-live="polite"></div>');
    another();
}
function another(){
    picked=offers.shift();offers.push(picked);
    const {r,d}=picked;
    $('.found').innerHTML=`${picture(d.photo,d.name).replace('loading="lazy"','')}<h3>${d.name}<b>₹${d.price}</b></h3><p>${r.name}, ${duration(r)}</p>${cmd('pickAdd','Add to cart','primary')}
        <div class="line">${offers.length>1?cmd('pickNext','Show another','pill'):''}${view==='menu'?'':`<a class="pill" href="#menu/${r.id}/${d.id}">See the menu</a>`}</div>`;
}
function ask(){if(signedIn)suggest();else signIn();}
async function addFrom(r,id){
    await run(async()=>{
        current=r;
        const d=r.dishes.find(d=>d.id===id);
        if(!r.open||!d?.available)return notify((d?.name||'This dish')+' isn’t available right now.');
        btnForDish(id);
    });
}
// The first of these photos that is on the screen now.
const seen=where=>[...app.querySelectorAll(where)].find(n=>{const b=n.getBoundingClientRect();return b.width&&b.bottom>90&&b.top<innerHeight-90&&b.right>0&&b.left<innerWidth;});
// What he can be dropped on, what he says over it, and what he then does.
function refreshMenu() {
    $('#groups').innerHTML=groupTabs();
    $('#dishes').innerHTML=menuItems();
    $('#bag').innerHTML=cartBar();
}
function changeQty(id,delta,extra={}){
    if(state.store && state.store!==current.id && quantity()) {
        return dialog('Replace cart?',`<p>Start a new cart with ${current.name}?</p>${cmd('replace:'+id,'Replace cart','primary')}${cmd('dismiss','Keep cart')}`);
    }
    const d=current.dishes.find(d=>d.id===id);
    if(delta>0&&d.maxQty&&state.lines.filter(l=>l.id===id).reduce((n,l)=>n+l.qty,0)>=d.maxQty)return notify('Maximum '+d.maxQty+' per order.');
    if(delta>0)added(!quantity());
    const match=state.lines.find(l=>l.id===id&&l.detail===extra.detail);
    if(match)match.qty+=delta;
    else if(delta>0)state.lines.push({id,qty:1,price:d.price,photo:d.photo,name:d.name,...extra});
    state.store=current.id;
    changed();
}
function changed(){
    state.lines=state.lines.filter(d=>d.qty>0);
    if(!quantity())state.store='';
    delete state.key;save();
    if(view==='menu')refreshMenu();
    else if(['home','search'].includes(view)&&$('#bag')&&$('nav')){$('#bag').innerHTML=cartBar();$('nav').outerHTML=navigation();}
    else render();
}
function options(id){
    const d=current.dishes.find(d=>d.id===id);
    if(state.store && state.store!==current.id && quantity())return changeQty(id,1);
    dialog(d.name,`<form id="custom" data-id="${id}">${picture(d.photo,d.name)}${(d.portions||[]).map((p,i)=>`<label class="pick"><input type="radio" name="size" value="${p.id}" ${i?'':'checked'}> <span>${esc(p.name)}</span><b>₹${p.price}</b></label>`).join('')}
    ${(d.addonGroups||[]).map(g=>`<h3>${esc(g.name)}<small>${g.min?'Choose '+g.min+(g.max>g.min?' to '+g.max:''):'Up to '+g.max}</small></h3>${g.options.filter(o=>o.available!==false).map(o=>`<label class="pick"><input type="checkbox" name="group-${g.id}" value="${o.id}"> <span>${esc(o.name)}</span><b>+ ₹${o.price}</b></label>`).join('')}`).join('')}${submit('Add to cart')}</form>`);
}
function render(){
    app.className=view;
    app.innerHTML=({home,search:searchPage,menu,cart,orders,track})[view]();

    if(view==='home'){enableDishRows(app);opening(true);watchLive();}
    dispatchEvent(new Event('scroll'));
    if(view==="cart"&&quantity())priceCart();
    if(view==="orders")run(historyList);
    if(view==="track")run(tracking);
    document.title=(view==='menu'?current.name:view==='home'?'Farzii':view[0].toUpperCase()+view.slice(1));
}
function goBack(){
    if(history.state?.localDepth>0) history.back();
    else location.hash='home';
}
function visit(){
    sheet.close();
    const hash=location.hash||'#home';
    storage.setItem('last',hash);
    const [screen,param,dishId]=hash.slice(1).split('/');
    const returning=history.state?.localDepth!=null;
    if(previous) scrollPositions[previous.hash]=window.scrollY;
    if(!returning) history.replaceState({localDepth:previous?previous.depth+1:0},'');
    previous={hash,depth:history.state.localDepth};
    view=['search','menu','cart','orders','track'].includes(screen)?screen:'home';
    if(!zone&&!['track','orders'].includes(view)){
        app.className='home';
        app.innerHTML=pageTitle('Delivery address')+blank('Deliver to','Enter an address to see nearby restaurants.','location','Choose address')+navigation();
        return;
    }
    current=view==='menu'?spot(param):spot(state.store);
    if(view==='menu'&&!current) view='home';
    if(view==='search'){
        if(!returning){
            try {query=decodeURIComponent(param||'').slice(0,120);} catch {query='';}
            searchFilters={};tab='dishes';
            rememberQuery();
        } else query=history.state.query||'';
    }
    if(view==='menu') {veg=false;section='Popular';menuQuery='';collapsed=false;}
    render();
    window.scrollTo(0,returning?scrollPositions[hash]||0:0);
    if(!returning && view==='search'&&!query) $('#query').focus({preventScroll:true});
    if(view==='menu' && dishId && current.dishes.some(d=>d.id===dishId)){
        const target=document.getElementById('dish-'+dishId);
        if(target && !returning && target.getBoundingClientRect().bottom>innerHeight-80) target.scrollIntoView({block:'center'});
    }
}
function rememberQuery() {
    history.replaceState({...history.state,query},'');
}
function searchValue(value) {
    if(view==='search'){
        query=value;resultsLimit=40;rememberQuery();
        $('#results').innerHTML=searchResults();
    }else{menuQuery=value;collapsed=false;refreshMenu();}
    $('.clear').classList.toggle('hide',!value);
}
app.addEventListener('input',e=>{if(e.target.id==='query') searchValue(e.target.value);});
sheet.addEventListener('change',e=>{
    // The two of them feel what you felt about the food.
    if(e.target.name==='stars')$('.verdict').innerHTML=him(e.target.value>3?'five':e.target.value<3?'oops':'phone');
});
app.addEventListener('change',e=>{if(e.target.name==='pay'&&$('#pay')){payWith=e.target.value;$('#pay').innerHTML=payBar();}});
app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='query')e.target.blur();});
sheet.addEventListener('close',()=>{
    $('.door-map')?.remove();
});
sheet.addEventListener('click',event=>{
    const rect=sheet.getBoundingClientRect();
    if(event.target===sheet && (event.clientY<rect.top || event.clientX<rect.left || event.clientX>rect.right || event.clientY>rect.bottom)) sheet.close();
});
document.addEventListener('click', async e=>{
    const link=e.target.closest('a');
    if(link){
        if(link.closest('.browse-all'))sheet.close();
        if(view==='search'&&link.hash.startsWith('#menu/')&&query.trim()){
            const term=query.trim();
            recent=[term,...recent.filter(q=>q.toLowerCase()!==term.toLowerCase())].slice(0,6);
        }
        if(link.hash.startsWith('#menu/'))press(link.querySelector('.photo')||link.closest('.restaurant')?.querySelector('.photo'));
        if(link.hash===location.hash){sheet.close();window.scrollTo(0,0);if(view==='search')$('#query').focus();}
        return;
    }
    const btn=e.target.closest('[data-do]');
    if(!btn) return;
    const [act,arg]=btn.dataset.do.split(':');
    const f=view==='home'?homeFilters:searchFilters;
    if(sheet.open&&act!=='pickNext')sheet.close();
    switch(act){
        case 'ask':ask();break;
        case 'breakfast':
            dialog('Free surprise breakfast','<p>Walk 3,000 steps to unlock a breakfast picked for you.</p><p>This preview doesn’t count steps or issue rewards.</p>'+cmd('dismiss','Got it','primary'));break;
        case 'seeAll':seeAll(arg);break;
        case 'feature':btn.closest('farzii-offers')?.show(arg);break;
        case 'trackLive':if(live)location.hash='track/'+live.orderId.slice(1);break;
        case 'forgetSearch':recent=[];$('.recents')?.remove();break;
        case 'follow':location.hash='track/'+arg;break;
        case 'repeat':await repeat(arg);break;
        case 'repeatNow':fillAgain();break;
        case 'pickNext':another();break;
        case 'pickAdd':await addFrom(picked.r,picked.d.id);break;
        case 'loadMore':resultsLimit+=40;$('#results').innerHTML=searchResults();break;
        case 'back': goBack(); break;
        case 'home': location.hash='home';break;
        case 'location':run(addressForm);break;
        case 'contact':editContact();break;
        case 'reviews':run(()=>showReviews('/restaurants/'+current.id+'/reviews'));break;
        case 'review':writeReview(arg);break;
        case 'editAddress':run(()=>addressForm(saved[+arg]));break;
        case 'area':state.area=Number(arg);save();render();break;
        case 'profile':profile();break;
        case 'filter':
            if(arg==='sort') choices('Sort by','sort',[['','Recommended'],['fastest','Shortest preparation'],['nearest','Nearest first'],['price','Price low to high']],f.sort||'');
            else {f[arg]=!f[arg];render();}
            break;
        case 'sort':f.sort=arg;render();break;
        case 'tab':tab=arg;$('#results').innerHTML=searchResults();break;
        case 'clear':$('#query').value='';searchValue('');$('#query').focus();break;
        case 'veg':veg=!veg;btn.setAttribute('aria-checked',veg);collapsed=false;refreshMenu();break;
        case 'section':section=menuGroups(current)[+arg];menuQuery='';collapsed=false;render();break;
        case 'collapse':collapsed=!collapsed;refreshMenu();break;
        case 'reset':
            if(view==='home')homeFilters={};
            if(view==='search'){query='';rememberQuery();searchFilters={};}
            if(view==='menu'){section='Popular';veg=false;menuQuery='';}
            render();break;
        case 'keep':{
            const r=spot(arg),kept=state.favourites.includes(arg);
            state.favourites=kept?state.favourites.filter(id=>id!==arg):[...state.favourites,arg];
            save();btn.classList.toggle('saved',!kept);btn.setAttribute('aria-label',(kept?'Save ':'Remove ')+r.name);
            notify(kept?'Removed from favourites':'Saved to favourites');break;
        }
        case 'favourite':
            if(state.favourites.includes(current.id))state.favourites=state.favourites.filter(id=>id!==current.id);
            else state.favourites.push(current.id);
            save();render();notify(state.favourites.includes(current.id)?'Saved to favourites':'Removed from favourites');break;
        case 'share':{
            const url=location.origin+location.pathname+'#menu/'+current.id;
            dialog('Menu link',`<input readonly value="${url}" aria-label="Menu link">${button('copy','Copy link','Copy link','primary')}`);break;
        }
        case 'copy':try{await navigator.clipboard.writeText($('#sheet input').value);notify('Link copied');}catch{sheet.showModal();$('#sheet input').select();}break;
        case 'plus':changeQty(arg,1);break;
        case 'chooseLine':
            dialog('Remove one',state.lines.map((line,i)=>line.id===arg?
                cmd('less:'+i,(line.detail||line.name)+' · ₹'+line.price+' × '+line.qty,'option'):'').join(''));
            break;
        case 'replace':state.lines=[];state.store='';btnForDish(arg);break;
        case 'options':options(arg);break;
        case 'more':case 'less':{
            const line=state.lines[+arg],max=spot(state.store)?.dishes.find(d=>d.id===line.id)?.maxQty;
            if(act==='more'&&max&&state.lines.filter(l=>l.id===line.id).reduce((n,l)=>n+l.qty,0)>=max)return notify('Maximum '+max+' per order.');
            line.qty+=act==='more'?1:-1;changed();break;
        }
        case 'cancel':run(async()=>{if(confirm('Cancel this order?')){await api('/orders/'+arg+'/cancel',{});await tracking();}});break;
        case 'refresh':run(reload);break;
        case 'pay':if(!busy){busy=true;await run(()=>checkout(arg));busy=false;settle();}break;
        case 'signIn':run(enter);break;
        case 'signout':signOut();break;
        case 'saved':run(()=>useAddress(saved[+arg]));break;
        case 'removeAddress':run(async()=>{
            const place=saved[+arg];
            await api('/me/addresses/'+place.id,{},'DELETE');
            if(state.addressId===place.id){
                ++menuRequest;
                state.address=state.addressId=state.addressLabel=quote=zone=null;restaurants=[];locations=[];
                save();visit();
            }
            await addressForm();
        });break;
    }
});
function btnForDish(id) {
    const d=current.dishes.find(d=>d.id===id);
    if(d?.portions||d?.addonGroups)options(id);else changeQty(id,1);
}
async function checkout(method){
    if(!quote||!zone)return;
    const details=$('#newContact');
    if(details)await saveContact({recipient:details.querySelector('[name=recipient]').value,phone:details.querySelector('[name=phone]').value});
    const {order}=await api('/orders',{restaurantId:state.store,address:state.address,phone:contact.phone,lines:orderLines(),paymentMethod:method,note:$('[name=note]')?.value});
    state.lines=[];state.store='';
    live=null;liveAt=0;save();location.hash='track/'+order.orderId.slice(1);
}
let saved=[];
async function addressForm(edit=null){
    saved=(await api('/me/addresses')).addresses;
    const a=edit||{lat:'',lng:'',area:'',line:'',landmark:''};
    const kind=s=>/home|house|ghar/i.test(s.label)?'home':/work|office/i.test(s.label)?'orders':'pin';
    dialog(edit?'Edit delivery address':'Delivery address',`${edit?'':saved.map((s,i)=>`<div class="saved-place ${s.id===state.addressId?'chosen':''}">
        ${button('saved:'+i,s.label+' · '+(s.area||s.line),icon(kind(s))+'<span><b>'+esc(s.label)+'</b><small>'+esc([s.line,s.landmark,s.area].filter(Boolean).join(', '))+'</small></span>','option')}
        ${button('editAddress:'+i,'Edit',icon('edit'),'round')}${button('removeAddress:'+i,'Remove',icon('bin'),'round')}</div>`).join('')}
        <form id="address" data-edit="${esc(edit?.id||'')}">
        <h3>${edit?'Update location':'Add a location'}</h3>
        <div class="door-map"></div><button class="pill" id="gps" type="button">${icon('aim')}Use my location</button>
        <div class="coords">${input('lat','Latitude',a.lat,'number','step="any" required')}${input('lng','Longitude',a.lng,'number','step="any" required')}</div>
        ${input('area','Area',a.area)}${input('line','Flat, building and street',a.line)}${input('landmark','Landmark',a.landmark)}
        ${input('label','Nickname',edit?.label||(saved.length?'':'House'),'text','maxlength="30" placeholder="House, Office or another name"')}
        <div class="names">${['House','Office','Family'].map(n=>'<button type="button" class="pill" data-name="'+n+'">'+n+'</button>').join('')}</div>
        <small>Saved in this browser only.</small>
        ${submit('Use address')}</form>`);
    const form=$('#address');
    form.onclick=e=>{const name=e.target.dataset?.name;if(name)form.elements.label.value=name;};
    let door;
    try{const {doorMap}=await import('./door.js');if(form.isConnected)door=doorMap(form,edit||state.address||{lat:12.9352,lng:77.6245});}
    catch{$('.door-map')?.remove();}
    const noGps=()=>{
        const text='Location is off. Allow it for Farzii, or move the map to your door.';
        if(door)door.note(text);else notify(text);
    };
    $('#gps').addEventListener('click',()=>!navigator.geolocation?noGps():navigator.geolocation.getCurrentPosition(({coords})=>{
        if(!form.isConnected)return;
        if(door)return door.go({lat:coords.latitude,lng:coords.longitude});
        form.elements.lat.value=coords.latitude;form.elements.lng.value=coords.longitude;
    },noGps,{timeout:10000,enableHighAccuracy:true}));
}
async function useAddress({lat,lng,area,line,landmark,label,id}){
    if(!String(lat).trim()||!String(lng).trim())throw Error('Move the map to your door first.');
    const address={lat:+lat,lng:+lng,area:area||'',line:line.trim(),landmark:landmark.trim()};
    if(address.line.length<5||address.landmark.length<2)throw Error('Enter the street and a landmark.');
    if(busy)return;
    busy=true;
    try{await loadMenu(address,{change:true,remember:{label:label.trim()||address.area.slice(0,30)||'Address '+(saved.length+1),...(id?{id}:{})}});}
    finally{busy=false;}
}
document.addEventListener('submit',event=>{
    const form=event.target;
    if(!['address','contact','review','custom'].includes(form.id))return;
    event.preventDefault();
    const data=new FormData(form);
    run(async()=>{
        if(form.id==='address')return useAddress({...Object.fromEntries(data),id:form.dataset.edit});
        if(form.id==='review'){
            if(busy)return;
            const send=form.querySelector('[type=submit]');
            busy=true;send.disabled=true;
            try{
                const order=form.dataset.order;
                await api('/orders/'+encodeURIComponent(order)+'/review',{stars:Number(data.get('stars')),comment:data.get('comment')},'PUT');
                if(form.isConnected)sheet.close();
                notify('Thank you for reviewing your order.');
                if(location.hash==='#track/'+order)await tracking();
            }finally{busy=false;send.disabled=false;}
            return;
        }
        if(form.id==='contact'){
            if(busy)return;
            busy=true;
            try{
                await saveContact(Object.fromEntries(data));
                sheet.close();
                if(view==='cart')render();
                notify('Contact saved.');
            }finally{busy=false;}
            return;
        }
        const id=form.dataset.id,d=current.dishes.find(d=>d.id===id),size=d.portions?.find(p=>p.id===data.get('size'));
        const addons=[],details=size?[size.name]:[];
        let price=size?.price??d.price;
        for(const g of d.addonGroups||[]){
            const optionIds=data.getAll('group-'+g.id);
            if(optionIds.length<g.min||optionIds.length>g.max)throw Error('Check the number of '+g.name+' options.');
            if(optionIds.length)addons.push({groupId:g.id,optionIds});
            for(const o of g.options.filter(o=>optionIds.includes(o.id))){price+=o.price;details.push(o.name);}
        }
        sheet.close();
        changeQty(id,1,{price,portionId:size?.id,addons,detail:details.join(', ')});
    });
});
async function run(fn){
    try{await fn();}
    catch(error){
        const text=error.message==='Failed to fetch'?'Connection lost. Check your internet and try again.':
            error.name==='TimeoutError'?'This is taking too long. Check your internet and try again.':error.message;
        if(sheet.open){
            sheet.querySelector('.warning')?.remove();
            sheet.insertAdjacentHTML('afterbegin','<p class="warning" role="alert">'+esc(text)+'</p>');
            sheet.scrollTop=0;
        }else notify(text);
    }
}
function signIn(){
    app.className='welcome';
    app.innerHTML=welcome(storage.getItem('signedOut'),cmd('signIn','Start with sample data','primary'));
}
function signOut(){
    signedIn=false;recent=[];++menuRequest;
    storage.clear();storage.setItem('signedOut','1');
    state=contact=zone=live=null;past=[];restaurants=[];
    history.replaceState(null,'',location.pathname);
    signIn();
}
async function enter(){
    storage.setItem('signedOut','');
    signedIn=true;app.className='';
    app.innerHTML=riding('Finding food near you');
    const data=await api('/me/profile');
    contact=data.contact;
    state=JSON.parse(storage.getItem('cart')||'null')||{address:null,area:0,lines:[],store:'',favourites:[]};
    if(!state.address&&data.preferred){
        const {id,label,...address}=data.preferred;
        Object.assign(state,{address,addressId:id,addressLabel:label});
    }
    if(state.address)await loadMenu(state.address);
    history.replaceState(null,'',storage.getItem('last')||location.hash||'#home');
    previous=null;
    visit();
    if(!zone)await addressForm();
}
const reload=async()=>{await loadMenu(state.address);visit();};
history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{
    if(!signedIn||!state)return;
    const left=view==='menu'&&current?.id;
    if(left)press(seen('.hero .photo'));
    morph(visit,()=>view==='menu'?seen('.hero .photo'):left?seen('a[href^="#menu/'+CSS.escape(left)+'/"] .photo'):null);
});
setInterval(()=>{
    if(!signedIn||!state||document.hidden||sheet.open||busy)return;
    if(view==='track'&&!$('#tracking [data-delivered]'))run(tracking);
    if(view==='orders')run(historyList);
    if(view==='home'){if(live)liveAt=0;watchLive();}
},3000);
// The kitchen can pause a dish at any time, so the menu is read again.
setInterval(()=>{if(signedIn&&!document.hidden&&state?.address&&!busy&&!sheet.open&&['menu','home'].includes(view)&&!$('#query:focus'))run(async()=>{
    await loadMenu(state.address);current=spot(current?.id);if(view==='menu'&&!current)view='home';render();
});},45000);

if(storage.getItem('signedOut'))signIn();else run(enter);
