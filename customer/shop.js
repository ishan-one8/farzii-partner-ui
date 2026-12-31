// The customer's side of Farzii. Real photos of the food do the selling, and
// the clay stick man turns up only where he has something to say.
import {clay,him} from './clay.js';
import {buzz,slideParts} from '../feel.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)');

// Cut-out plates for the shortcuts, in the order people crave them. A plate is
// shown only when a kitchen nearby serves it. Dosa keeps its illustration.
export const plates={
    Biryani:'chicken-biryani',Momos:'veg-steam-momos',Pizza:'mini-pizza-combo',Burger:'cheese-burger',
    Dosa:'',Rolls:'paneer-roll',Noodles:'veg-hakka-noodles',Thali:'thali',Paneer:'paneer-kadhai',
    Chicken:'chicken-tikka',Paratha:'aloo-paratha',Sandwich:'chij-sandwich',Manchurian:'veg-manchurian-dry',
    'Fried Rice':'veg-fried-rice',Egg:'egg-curry'
};
const plate=cat=>'<img src="media/dishes/'+plates[cat]+'.webp" width="256" height="220" alt="">';
// Fine contour lines at each edge catch a travelling highlight.
const threads=Array.from({length:22},(_,i)=>`<path d="M-10 ${40+i*3}C${86+i*2} ${94+i*3} ${-62+i*2} 254 ${142+i*3} 320"/>`).join('');
const edge=`<g fill="none" stroke="currentColor"><g opacity=".32" stroke-width=".65">${threads}</g><path class="thread" stroke-width="1.5" stroke-dasharray="42 480" d="M-10 83C113 135 -40 254 182 320"/></g>`;
const silk=`<svg aria-hidden="true" class="filigree" viewBox="0 0 440 320" preserveAspectRatio="none">${edge}<g transform="translate(440 0) scale(-1 1)">${edge}</g></svg>`;
export function lead(restaurants){
    const menu=restaurants.filter(r=>r.open).flatMap(r=>r.dishes).filter(d=>d.available&&Number.isFinite(d.price)&&d.price>0);
    const banners=[
        ['Walk 3,000 steps','Free surprise<em>breakfast</em>','How it works','breakfast','morning'],
        ...(menu.some(d=>d.price<150)?[['Value picks','Meals under<em>₹150</em>','See dishes','seeAll:value','value']]:[]),
        ['Pick for me','Your next<em>favourite</em>','Find a dish','ask','discovery']
    ];
    const slides=banners.map(([label,title,action,cmd,theme],i)=>`
        <button type="button" class="feature ${theme}" data-do="${cmd}" ${i?'inert':''}>
          <span class="pitch"><small>${label}</small><strong>${title}</strong><span class="starting">${action} <span aria-hidden="true">→</span></span></span>
          ${silk}
        </button>`).join('');
    return `<farzii-offers class="lead" role="region" aria-label="Food offers" aria-roledescription="carousel" data-page="0">
        <div class="features">${slides}</div>
        <div class="pager">
          ${banners.map(([label],i)=>`<button data-do="feature:${i}" aria-label="Show ${label}" aria-pressed="${i===0}"><i></i></button>`).join('')}
          <button class="all-picks" data-do="seeAll:categories">See all →</button>
          <button class="autoplay" data-do="feature:pause" aria-label="Pause offers"><i></i></button>
        </div>
        <svg class="cutline" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100Q200 -100 400 100Z" fill="#fff"/><path d="M0 95Q200 -105 400 95" stroke="#ffe1ae" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/></svg>
    </farzii-offers>`;
}

// Follow a shallow arch as dishes pass under the middle of the screen.
class FoodArc extends HTMLElement{
    connectedCallback(){
        this.update=()=>{
            if(this.frame)return;
            this.frame=requestAnimationFrame(()=>{
                this.frame=0;
                const width=this.clientWidth,mid=this.scrollLeft+width/2;
                for(const item of this.children){
                    const x=(item.offsetLeft+item.offsetWidth/2-mid)/(width/2);
                    const rise=Math.max(0,1-x*x);
                    item.style.setProperty('--rise',rise.toFixed(3));
                }
            });
        };
        this.resize=new ResizeObserver(this.update);
        this.resize.observe(this);
        this.addEventListener('scroll',this.update,{passive:true});
        this.update();
    }
    disconnectedCallback(){
        this.resize?.disconnect();
        this.removeEventListener('scroll',this.update);
        cancelAnimationFrame(this.frame);this.frame=0;
    }
}
customElements.define('food-arc',FoodArc);

// Navigation and filter changes replace Home. Dispose of the outgoing timer and listeners.
let rotationPaused=false;
class FoodOffers extends HTMLElement {
    connectedCallback(){
        this.slides=[...this.querySelectorAll('.feature')];
        if(this.slides.length<2)return;
        this.dots=this.querySelectorAll('.pager button[aria-pressed]');
        this.pauseButton=this.querySelector('.autoplay');
        this.listeners=new AbortController();
        const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:this.listeners.signal});
        on(calm,'change',()=>this.schedule());
        on(document,'visibilitychange',()=>this.schedule());
        on(this,'focusin',()=>this.schedule());
        on(this,'focusout',()=>this.schedule());
        on(this,'pointerenter',e=>{if(e.pointerType==='mouse'){this.hover=true;this.schedule();}});
        on(this,'pointerleave',()=>{this.hover=false;this.schedule();});
        on(this,'pointerdown',e=>{
            if(!e.isPrimary||e.button!==0||!e.target.closest('.feature'))return;
            this.start={x:e.clientX,y:e.clientY,id:e.pointerId};
            this.swiped=false;
            e.target.closest('.feature').setPointerCapture(e.pointerId);
            clearTimeout(this.timer);
        });
        on(this,'pointercancel',()=>{this.start=null;this.schedule();});
        on(this,'pointerup',e=>{
            if(this.start?.id!==e.pointerId)return;
            const dx=e.clientX-this.start.x,dy=e.clientY-this.start.y;
            this.start=null;
            this.swiped=Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy);
            if(this.swiped&&dx<0&&+this.dataset.page===this.slides.length-1){
                this.querySelector('.all-picks').click();
                this.swiped=true;
                this.schedule();
            }else if(this.swiped)this.show(+this.dataset.page+(dx<0?1:-1));
            else this.schedule();
        });
        on(this,'dragstart',e=>e.preventDefault());
        on(this,'click',e=>{
            if(this.swiped&&e.detail&&e.target.closest('.feature')){e.preventDefault();e.stopPropagation();}
            this.swiped=false;
        });
        this.schedule();
    }
    disconnectedCallback(){
        clearTimeout(this.timer);
        this.listeners?.abort();
    }
    schedule(){
        clearTimeout(this.timer);
        this.pauseButton.hidden=calm.matches;
        this.pauseButton.setAttribute('aria-label',rotationPaused?'Play offers':'Pause offers');
        this.pauseButton.classList.toggle('paused',rotationPaused);
        if(calm.matches||rotationPaused||document.hidden||this.start||!this.isConnected)return;
        this.timer=setTimeout(()=>{
            const blocked=this.hover||this.querySelector('.feature:focus-visible')||document.querySelector('#sheet[open],#opening')||this.getBoundingClientRect().bottom<100;
            if(blocked)this.schedule();else this.show(+this.dataset.page+1);
        },document.querySelector('#opening')?7000:5200);
    }
    show(page){
        if(page==='pause'){rotationPaused=!rotationPaused;this.hover=false;if(!this.pauseButton.matches(':focus-visible'))this.pauseButton.blur();}
        else{
            const n=this.slides.length,index=(+page+n)%n;
            this.dataset.page=index;
            this.slides.forEach((slide,i)=>{
                slide.inert=i!==index;
                this.dots[i].setAttribute('aria-pressed',String(i===index));
            });
        }
        this.schedule();
    }
}
customElements.define('farzii-offers',FoodOffers);

// Keep tracking within reach while the customer browses.
const doing={pending:'phone',confirmed:'cook',preparing:'cook',ready:'packed',picked_up:'rider',on_the_way:'rider'};
export const isLive=o=>o.status in doing;
export const pose=status=>doing[status]||(status==='delivered'?'cheer':'oops');
export const now=(o,words,name)=>'<section class="live"><button type="button" data-do="trackLive" aria-label="'+name+'. '+words+'. Track your order"><span class="track-dot"></span>'+him('mini')+'<span>Track</span></button><span class="order-update" role="status"></span></section>';

// ── Opening ── He rides across once and the name is written behind him.
let opened=false,curtain=null;
const lift=()=>{curtain?.remove();curtain=null;};
export function opening(shop){
    if(!shop)return lift();
    if(opened)return;
    opened=true;
    if(calm.matches||document.hidden||!/^(#home)?$/.test(location.hash))return;
    curtain=document.createElement('div');
    curtain.id='opening';curtain.setAttribute('aria-hidden','true');
    curtain.innerHTML='<div class="stage"><span class="write"><span>'+clay('word',true)+'</span></span><i class="track"></i><span class="by">'+clay('mini',true)+'</span></div>';
    document.body.append(curtain);
    curtain.addEventListener('pointerdown',lift);
    const mine=curtain,pictures=[...curtain.querySelectorAll('img')].map(p=>p.decode());
    // A slow connection goes straight to the food.
    Promise.race([Promise.all(pictures),new Promise((_,no)=>setTimeout(no,1200))]).then(()=>mine.isConnected&&ride(mine),()=>curtain===mine&&lift());
}
function ride(curtain){
    const [name,track,by]=curtain.firstElementChild.children,wide=innerWidth,w=by.offsetWidth;
    const from=-w-20,to=wide+20,time={duration:1350,easing:'cubic-bezier(.35,.05,.45,1)',fill:'both'};
    by.animate({transform:['translateX('+from+'px)','translateX('+to+'px)']},time);
    // The name sits behind a window that ends at his back wheel. The window
    // moves with him and the name moves against it, so it stays in place.
    const shift=(sign,x)=>'translateX('+sign*(x+w*.2-wide)+'px)';
    name.animate({transform:[shift(1,from),shift(1,to)]},time);
    name.firstElementChild.animate({transform:[shift(-1,from),shift(-1,to)]},time);
    track.animate({transform:['scaleX(0)','scaleX(1)']},time);
    track.animate({opacity:[1,0]},{duration:260,delay:1350,fill:'forwards'});
    curtain.animate({opacity:[1,0]},{duration:300,delay:1950,easing:'ease-in',fill:'forwards'}).finished.then(lift,()=>{});
}
// Once Home has scrolled past the top, the search bar takes it along.
let waiting=false,previousY=0,showNavigation;
addEventListener('scroll',()=>{
    if(waiting)return;
    waiting=true;
    requestAnimationFrame(()=>{
        waiting=false;
        const home=document.querySelector('html[data-shop] #app.home');
        if(!home)return;
        const y=Math.max(0,scrollY),delta=y-previousY;
        home.querySelector('.dock')?.classList.toggle('on',y>60);
        if(Math.abs(delta)<4&&y>0)return;
        previousY=y;
        const hide=!calm.matches&&y>115&&delta>0&&y+innerHeight<document.documentElement.scrollHeight-40;
        home.classList.toggle('reading',hide);
        clearTimeout(showNavigation);
        if(hide)showNavigation=setTimeout(()=>home.classList.remove('reading'),1250);
    });
},{passive:true});

// ── Into a kitchen ── The photo you press is the photo the menu opens with.
let pressed=null;
export const press=photo=>{pressed=photo;};
export function morph(change,landing){
    const from=pressed;
    pressed=null;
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
// The scooter rolls in and settles once for each successful addition.
export function added(first){
    buzz('tick');
    if(calm.matches)return;
    requestAnimationFrame(()=>{
        const cart=document.querySelector('#bag .cta');
        if(!cart||calm.matches)return;
        cart.animate([
            {transform:first?'translateY(84px) scale(.88)':'translateY(4px) scale(.97)',opacity:first?0:1},
            {transform:'translateY(-3px) scale(1.01)',opacity:1,offset:.72},
            {transform:'none',opacity:1}
        ],{duration:first?460:280,easing:'cubic-bezier(.22,.76,.32,1)'});
        cart.querySelector('.clay')?.animate([
            {transform:'translateX(-16px) rotate(-7deg)'},
            {transform:'translate(3px,-3px) rotate(-5deg)',offset:.48},
            {transform:'translate(1px,1px) rotate(3deg)',offset:.72},
            {transform:'none'}
        ],{duration:560,easing:'cubic-bezier(.22,.68,.33,1)'});
    });
}

// ── Checkout ── He is the handle of the slide.
export const orderSlide=(text,amount)=>slideParts('<b>'+text+'</b><span>'+amount+'</span>',clay('mini'));

// ── The front door ── What someone sees before they sign in.
export const welcome=(out,action)=>'<section class="front"><div class="offer">'+clay('word')+him('bring')+'<span class="today">'+plate('Thali')+'</span></div><div class="say">'+(out?'<p class="tag" role="status">Signed out</p>':'')+
    '<h1>Good food.<br>No drama.</h1><p>From kitchens near you to your door.</p>'+action+'</div></section>';
// A dish without a photo gets a covered plate, never a broken picture.
export const cover='<svg class="cover" viewBox="0 0 60 40" aria-hidden="true"><path d="M8 29a22 20 0 0 1 44 0ZM30 9V6M4 34H56"/><path d="M17 24q2-7 8-9"/></svg>';
export const riding=text=>'<section class="riding" role="status">'+him('rider')+'<p>'+text+'</p></section>';
