// The kitchen's side of the Partner app: new orders, what is cooking, and what
// is waiting for a rider. One list at a time on a phone, all three on a tablet.
import {icon} from './desk-icons.js';
import {buzz} from './feel.js';
import {awning} from './theme.js';

const wide=matchMedia('(min-width:860px)');
const saved=(key,fallback)=>{try{return {...fallback,...JSON.parse(localStorage.getItem(key))};}catch{return fallback;}};
const keep=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* This session only. */}};
const parts=[['new','New',['pending']],['cook','Cooking',['confirmed','preparing']],['ready','Ready',['ready']]];
const code=id=>'<span class="ordercode"><small>Order code</small><b class="token">'+id.slice(-4)+'</b></span>';

export function createKitchen({app,api,esc,tap,big,look,toggle,step,post,dishes,why,head,empty,money,count,dialog,ringing,later,ticked,sound,glyph,codes}){
    const prefs=saved('partner-kitchen',{large:false,awake:false,late:15});
    let data,part='',acted=false,query='',only='all',reviews=null,lock=null,rung=0,asked=0;
    const lists=()=>Object.fromEntries(parts.map(([id,,states])=>[id,data.orders.filter(o=>states.includes(o.status)).sort((a,b)=>a.createdAt<b.createdAt?-1:1)]));

    // The coloured top of the page, with the awning hanging from it.
    const top=html=>'<section class="hero shop">'+html+'</section>'+awning(data.restaurant.manualOpen);

    // ── The queue ──
    const tabOf=(id,name,n)=>tap(name+', '+count(n,'order'),look(()=>{part=id;}),name+'<em>'+n+'</em>',(id===part?'on ':'')+(id==='new'&&n?'ping':''),id===part?'aria-current="true"':'');
    const says=id=>{
        const r=data.restaurant;
        return {new:!r.manualOpen?'You’re closed':!r.openNow?'Outside your hours':data.orders.length?'No new orders':'All caught up',
            cook:'Nothing cooking',ready:'Nothing waiting'}[id];
    };
    const hint=(id,n)=>{
        const r=data.restaurant;
        return {new:n?'Check the dishes, then accept.':r.openNow?'New orders appear here on their own.':r.manualOpen?'New orders start when you open.':'Switch on to take orders.',
            cook:n?'Tap a dish when it’s done.':'Accepted orders move here.',ready:n?'Match the code with the rider.':'Finished orders move here.'}[id];
    };
    const dishId=(o,n)=>o.orderId+n;
    const nameOf=i=>[i.name,i.portion?.name,...(i.addons||[]).map(a=>a.name)].filter(Boolean).join(', ');
    // The same dish across every ticket, so it can go into one pan.
    function together(orders){
        const sums=new Map();
        orders.forEach(o=>(o.items||[]).forEach((i,n)=>{
            const row=sums.get(nameOf(i))||{left:0,ids:[],orders:new Set()};
            if(!ticked.has(dishId(o,n)))row.left+=i.qty;
            row.ids.push(dishId(o,n));row.orders.add(o.orderId);sums.set(nameOf(i),row);
        }));
        const rows=[...sums].filter(([,r])=>r.orders.size>1).sort((a,b)=>b[1].left-a[1].left);
        return rows.length?'<section class="batch"><h2>Cook together</h2><div>'+rows.map(([name,r])=>tap(r.left?'Mark '+r.left+' '+name+' done':name+' done',look(()=>{
            const done=r.ids.every(id=>ticked.has(id));
            for(const id of r.ids)done?ticked.delete(id):ticked.add(id);
        }),'<b>'+(r.left||glyph.tick)+'</b><span>'+esc(name)+'</span>','batch-dish'+(r.left?'':' done'))).join('')+'</div></section>':'';
    }
    function ticket(o,id){
        const next={pending:['Accept','accept'],confirmed:['Start cooking','preparing'],preparing:['Food is ready','ready']}[o.status];
        const rider=o.rider,phone=/^[+\d ]+$/.test(rider?.phone||'')?rider.phone:'';
        return `<article class="card kot" data-ticket="${esc(o.orderId+id)}">
            <div class="kot-top">${code(esc(o.orderId))}<span class="clock" data-since="${esc(o.createdAt)}" data-late="${prefs.late}"></span></div>${dishes(o,id==='cook')}
            <div class="kot-foot"><span>${money(o.subtotal)} ${o.paymentMethod==='cash'?'in cash':'paid online'}</span><span>${esc(o.orderId.slice(0,-4))}<b>${esc(o.orderId.slice(-4))}</b></span></div>
            ${id==='ready'?`<div class="handover">${rider?'<span class="face">'+esc((rider.name||'R').slice(0,1).toUpperCase())+'</span><div><b>'+esc(rider.name||'Rider')+'</b><small>is picking this up</small></div>'+
                (phone?`<a class="call-rider" href="tel:${esc(phone)}" aria-label="Call ${esc(rider.name||'the rider')}">${icon('phone')}</a>`:''):
                '<span class="face">'+icon('bike')+'</span><div><b>Waiting for a rider</b><small>Riders on duty can see this order</small></div>'}</div>`:
                next?big(next[0],async()=>{await post(step(o,next[1]));acted=true;}):''}
            ${id!=='ready'&&rider?'<p class="quiet">'+esc(rider.name)+' is the rider</p>':''}
            ${o.status==='preparing'?'<p class="quiet help">Problem with this order? Call your manager.</p>':o.status==='ready'?'':tap('Reject order',why(o,'reject','Reject order',['Item sold out','Kitchen is closing','Too many orders'],()=>{acted=true;}),'Can’t make this','text-act')}</article>`;
    }
    const feed=(id,orders)=>'<div class="list">'+orders.map(o=>ticket(o,id)).join('')+'</div>';
    function queue(){
        const all=lists();
        if(!part||acted&&!all[part].length)part=parts.map(p=>p[0]).find(id=>all[id].length)||'new';
        acted=false;
        if(wide.matches)return top('')+'<div class="board">'+parts.map(([id,name])=>{
            const n=all[id].length;
            return '<section aria-label="'+name+'"><h2'+(id==='new'&&n?' class="ping"':'')+'>'+name+'<em>'+n+'</em></h2>'+(id==='cook'?together(all.cook):id==='ready'&&n?'<div class="tip">'+hint(id,n)+codes(all[id][0].orderId)+'</div>':'')+feed(id,all[id])+
                (n?'':'<p class="none">'+says(id)+'. '+hint(id,0)+'</p>')+'</section>';
        }).join('')+'</div>';
        const list=all[part];
        return top('<div class="seg">'+parts.map(([id,name])=>tabOf(id,name,all[id].length)).join('')+'</div>')+
            (list.length?'<div class="tip">'+hint(part,list.length)+(part==='ready'?codes(list[0].orderId):'')+'</div>'+(part==='cook'?together(list):'')+feed(part,list):
                empty({new:data.restaurant.openNow?'check':'store',cook:'flame',ready:'package'}[part],says(part),hint(part,0)));
    }

    // ── Menu ──
    const setAll=async(items,available)=>{for(const i of items)await api('/restaurant/items/'+i.itemId+'/available',{available},'PUT');};
    function menu(){
        const out=data.items.filter(i=>!i.available).length,groups=new Map();
        for(const i of data.items)if(only==='all'||!i.available)groups.set(i.category||'Menu',[...(groups.get(i.category||'Menu')||[]),i]);
        const filter=(id,label)=>tap('Show '+label.toLowerCase(),look(()=>{only=id;}),label,'job'+(only===id?' on':''),'aria-pressed="'+(only===id)+'"');
        return top('')+head('Menu',data.items.length?out?count(out,'dish','dishes')+' sold out':'Everything is available':'Your admin adds dishes here.')+
            (data.items.length?'<label class="find">'+icon('search')+'<input type="search" data-find placeholder="Find a dish" aria-label="Find a dish" autocomplete="off" enterkeyhint="search"></label>'+
            '<div class="jobs">'+filter('all','All '+data.items.length)+filter('out','Sold out '+out)+'</div>':'')+
            [...groups].map(([name,items])=>{
                const on=items.filter(i=>i.available);
                return `<section class="group"><div class="group-top"><h2>${esc(name)}</h2>${items.length<2?'':on.length?tap('Mark all '+name+' sold out',()=>
                    dialog('Mark '+esc(name)+' sold out?','<p>'+count(on.length,'dish','dishes')+' will stop showing as available until you switch back on.</p>'+big('Mark '+count(on.length,'dish','dishes')+' sold out',()=>setAll(on,false),'warn')),'All sold out','all'):
                    tap('Bring all '+name+' back',()=>setAll(items,true),'Bring all back','all')}</div><div>${items.map(i=>`<div class="item${i.available?'':' gone'}" data-dish="${esc(i.name.toLowerCase())}"><i class="${i.veg?'veg':'nonveg'}" role="img" aria-label="${i.veg?'Vegetarian':'Non-vegetarian'}"></i>
                    <span>${esc(i.name)}<small>${i.available?i.price!=null?money(i.price):'':'Sold out'}</small></span>${toggle((i.available?'Mark sold out, ':'Back in stock, ')+i.name,i.available,async()=>{
                        await api('/restaurant/items/'+i.itemId+'/available',{available:!i.available},'PUT');
                    })}</div>`).join('')}</div></section>`;
            }).join('')+'<p class="none" data-none hidden>No dish matches that name.</p>'+(only==='out'&&!out?'<p class="none">Nothing is sold out.</p>':'');
    }
    function find(){
        const box=app.querySelector('[data-find]');if(!box)return;
        if(box.value!==query&&document.activeElement!==box)box.value=query;
        const words=query.trim().toLowerCase();let hits=0;
        for(const row of app.querySelectorAll('[data-dish]')){row.hidden=!row.dataset.dish.includes(words);if(!row.hidden)hits++;}
        for(const group of app.querySelectorAll('.group'))group.hidden=!group.querySelector('[data-dish]:not([hidden])');
        app.querySelector('[data-none]').hidden=!words||!!hits;
    }

    // ── Reviews ──
    const stars=n=>'<span class="stars" role="img" aria-label="'+n+' out of 5">'+[1,2,3,4,5].map(i=>'<i'+(i<=Math.round(n)?' class="on"':'')+'>★</i>').join('')+'</span>';
    const loadReviews=async after=>{
        const page=await api('/restaurant/reviews'+(after?'?after='+encodeURIComponent(after):''));
        reviews=after?{...page,reviews:[...reviews.reviews,...page.reviews]}:page;
    };
    function reviewsView(){
        const r=reviews;
        if(!r)return top('')+empty(glyph.star,'Reviews didn’t load','They show up here once you’re back online.');
        if(!r.count)return top('')+empty(glyph.star,'No reviews yet','A review can be left after each delivered order.');
        return top('')+'<div class="score"><h1>'+r.average.toFixed(1)+'</h1><div>'+stars(r.average)+'<p>'+count(r.count,'review')+' from delivered orders</p></div></div>'+'<div class="list reviews">'+
            r.reviews.map(v=>'<article class="card review">'+stars(v.stars)+'<p>'+esc(v.comment)+'</p><small>'+new Date(v.submittedAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'long'})+'</small></article>').join('')+'</div>'+
            (r.next?big('Show more reviews',()=>loadReviews(r.next)):'');
    }

    // ── This kitchen's own settings, kept on this phone or tablet ──
    async function awake(){
        try{
            if(prefs.awake&&!document.hidden&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;});}
            else if(!prefs.awake&&lock){await lock.release();lock=null;}
        }catch{/* The phone may refuse, for example on low battery. */}
    }
    const change=next=>{Object.assign(prefs,next);keep('partner-kitchen',prefs);fit();};
    function fit(){document.documentElement.classList.toggle('large',prefs.large);awake();}
    const settings=(row,again)=>row(glyph.large,'Large tickets',prefs.large,()=>change({large:!prefs.large}))+
        (navigator.wakeLock?row(glyph.awake,'Keep screen on',prefs.awake,()=>change({awake:!prefs.awake})):'')+
        '<div class="row pick"><span>Turn the timer red after</span><div role="group" aria-label="Turn the timer red after">'+[10,15,20,30].map(n=>tap(n+' minutes',async()=>{change({late:n});await again();},n+' min',prefs.late===n?'on':'','aria-pressed="'+(prefs.late===n)+'"')).join('')+'</div></div>';

    // An order nobody has accepted keeps ringing.
    const nag=()=>{
        const waiting=data?.orders.some(o=>o.status==='pending');
        // The page rests while a sheet is open, but a new order must still be heard.
        if(document.querySelector('#sheet').open&&Date.now()-asked>8000){
            asked=Date.now();api('/restaurant/queue').then(r=>{data.orders=r.orders;ringing(r.orders);},()=>{});
        }
        if(!waiting){rung=Date.now();return;}
        if(sound.on&&Date.now()-rung>20000){rung=Date.now();sound.again();buzz('done');}
    };
    const alarm=setInterval(nag,2000);
    const typed=e=>{if(e.target.matches?.('[data-find]')){query=e.target.value;find();}};
    const seen=()=>{if(!document.hidden)awake();};
    const turned=()=>later();
    document.addEventListener('input',typed);document.addEventListener('visibilitychange',seen);wide.addEventListener('change',turned);
    return {
        async load(tab){
            const [{restaurant,orders},{items}]=await Promise.all([api('/restaurant/queue'),api('/restaurant/menu'),tab==='Reviews'&&(reviews?.reviews.length||0)<=10?loadReviews().catch(()=>null):null]);
            ringing(orders);
            return data={restaurant,orders,items};
        },
        ready:tab=>tab!=='Reviews'||!!reviews,
        view:tab=>tab==='Menu'?menu():tab==='Reviews'?reviewsView():queue(),
        waiting:()=>data.orders.filter(o=>o.status==='pending').length,
        get key(){return part;},
        hue:()=>data.restaurant.manualOpen?'haldi':'chai',
        mounted(){fit();find();},
        settings,
        stop(){clearInterval(alarm);document.documentElement.classList.remove('large');lock?.release().catch(()=>{});document.removeEventListener('input',typed);document.removeEventListener('visibilitychange',seen);wide.removeEventListener('change',turned);}
    };
}
