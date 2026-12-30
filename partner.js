// The Farzii Partner app. Riders and kitchens share one layout: what is happening
// at the top in one bright colour, the details on cards, the next step at the bottom.
import {icon} from './desk-icons.js';
import {createMap,placed} from './map.js';
import {createKitchen} from './kitchen.js';
import {guide,turnGuide} from './guide.js';
import {dress,undress,road,trip,burst,perform} from './theme.js';
import {buzz,chime,slideParts,settle,digits,keypad,tapSounds,dragging} from './feel.js';

const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const count=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
const sum=(rows,key)=>rows.reduce((n,r)=>n+(r[key]||0),0);
const draw=(d,size=24)=>`<svg class="ic" viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${d}"/></svg>`;
const glyph={
    next:draw('m9 5 7 7-7 7'),back:draw('m15 5-7 7 7 7'),slide:draw('m6 5 7 7-7 7m6-14 7 7-7 7'),
    go:draw('M20.5 3.5 3.8 10.4q-1 .5 0 1l6.3 2.5 2.5 6.3q.5 1 1 0Z'),
    help:draw('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.6 9.4a2.5 2.5 0 1 1 3.7 2.2q-1.3.7-1.3 2M12 16.8h.01'),
    more:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="3.4" d="M5 12h.01M12 12h.01M19 12h.01"/></svg>',
    tick:draw('m5 12.5 4.6 4.6L19.5 7'),shut:draw('m6 6 12 12M18 6 6 18'),plus:draw('M12 5v14M5 12h14'),minus:draw('M5 12h14'),
    whole:draw('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'),me:draw('M12 2v3m0 14v3M2 12h3m14 0h3M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10'),
    star:draw('m12 3.2 2.7 5.5 6 .9-4.4 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.4-4.2 6-.9Z'),large:draw('M3 18 8 6l5 12M4.8 14h6.4M15 18l3-7 3 7M16.2 15.5h3.6'),awake:draw('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5')
};
const kitchenSays={pending:'Kitchen has not accepted yet',confirmed:'Accepted by the kitchen',preparing:'Cooking now',ready:'Food is ready'};
const day=(date,style)=>new Date(date+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',...style});

export function createPartner({app,api,staff,esc,cmd,input,action,ask,dialog,notify,native,ringing,resetRing,sound,alerts,locate,later}){
    const cooking=staff.role==='restaurant';
    let tab=cooking?'Kitchen':'Orders',data,quick=false,shown='',seen=null;
    let hue='haldi',whole=false,jobId='',receipt=null,week='',picked='',cutOff=false,fetched=0,area;
    const muted=()=>{try{return localStorage.getItem('partner-order-sound')==='off';}catch{return false;}};
    const mute=off=>{try{localStorage.setItem('partner-order-sound',off?'off':'on');}catch{/* This session only. */}};
    const ticked=new Set();
    const tabs=cooking?[['Kitchen','chef'],['Menu','utensils'],['Reviews',glyph.star]]:[['Orders','package'],['My drops','bike'],['Earnings','wallet']];

    // A failed step must hand the control back to the finger.
    const tap=(label,fn,content,cls='',attrs='')=>action(label,async()=>{
        try{await fn();}catch(error){settle();throw error;}
    },content,cls,attrs);
    const big=(label,fn,cls='')=>tap(label,fn,esc(label),'big '+cls);
    const slide=(label,text,fn)=>tap(label,fn,slideParts(esc(text),glyph.slide),'slide');
    const look=fn=>()=>{fn();quick=true;};
    const toggle=(label,on,fn,words='')=>tap(label,fn,(words?'<span class="switch-word">'+esc(words)+'</span>':'')+'<span class="switch"><i></i></span>','toggle'+(on?' on':''));
    const pill=(label,on,fn,words)=>tap(label,fn,'<span>'+words+'</span><i></i>','duty'+(on?' on':''));
    const post=(path,body={})=>api(path,body);
    const step=(o,name)=>'/'+(cooking?'restaurant':'rider')+'/orders/'+o.orderId.slice(1)+'/'+name;
    const head=(title,sub='')=>'<div class="say"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
    // Nothing to do yet: the scooter waits, or keeps riding while it looks.
    const rest=(colour,title,sub,at)=>{hue=colour;return '<section class="rest">'+road('hills',at)+'<h1>'+title+'</h1><p>'+sub+'</p></section>';};
    const empty=(symbol,title,sub='',cls='')=>`<div class="empty ${cls}"><span>${symbol[0]==='<'?symbol:icon(symbol)}</span><h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>`;
    const pairs=(rows,cls='')=>rows.map(([k,v],i)=>'<div class="pairs '+(cls||(i?'':'first'))+'"><span>'+k+'</span><b>'+v+'</b></div>').join('');
    const maps=p=>'https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent([p.lat,p.lng].map(n=>Number(n).toFixed(5)).join(', '));
    const directions=(p,text,label)=>`<a class="round-act way" target="${native?'_self':'_blank'}" rel="noopener noreferrer" href="${maps(p)}" aria-label="${text}, ${esc(label)}"><span>${glyph.go}</span>${text}</a>`;
    const call=(phone,label)=>/^[+\d ]+$/.test(phone||'')?`<a class="round-act dots" href="tel:${esc(phone)}" aria-label="${esc(label)}">${icon('phone')}</a>`:'';
    const extras=i=>[i.portion?.name,...(i.addons||[]).map(a=>a.name)].filter(Boolean).join(', ');
    // Ticking a dish off is a private aid for this phone. Nothing is sent.
    const dishes=(o,check)=>'<ul class="dishes">'+(o.items||[]).map((i,n)=>{
        const id=o.orderId+n,on=ticked.has(id),body=`<b>${i.qty}</b><span>${esc(i.name)}${extras(i)?'<small>'+esc(extras(i))+'</small>':''}</span>`;
        return '<li>'+(check?tap((on?'Untick ':'Tick ')+i.name,look(()=>{on?ticked.delete(id):ticked.add(id);}),body+'<em>'+glyph.tick+'</em>','dish-row'+(on?' on':'')):'<div class="dish-row">'+body+'</div>')+'</li>';
    }).join('')+'</ul>'+(o.note?'<p class="note">'+esc(o.note)+'</p>':'');
    // The two codes explained, with the code of the order on screen.
    const learn=id=>()=>dialog('How codes work',guide(cooking?'kitchen':'rider',id,esc));
    const codes=(id,label='How it works')=>tap('How codes work',learn(id),label,'learn');
    const why=(o,name,title,reasons,after)=>()=>ask(title,'<div class="reasons">'+reasons.map(r=>'<button type="button" data-reason="'+esc(r)+'">'+esc(r)+'</button>').join('')+'</div>'+
        input('reason','Reason','','text','required minlength="3" maxlength="200"'),title,async d=>{await post(step(o,name),d);after?.();});

    // ── Rider ──
    // Today's own numbers, read again only now and then or after a delivery.
    let day1=null,day1At=0;
    async function todayIn(at){
        if(Date.now()-day1At<120000)return;
        const reply=await api('/rider/earnings'+at).catch(()=>null);
        if(reply){day1=reply;day1At=Date.now();}
    }
    function progress(){
        if(!day1)return '';
        const drops=day1.drops.filter(r=>r.date===day1.today);
        return '<section class="hero over"><dl class="stats">'+[[money(sum(drops,'base')+sum(drops,'bonus')),'Earned today'],[drops.length,drops.length===1?'Delivery':'Deliveries'],[money(data.mine.cashInHand),'Cash with you']]
            .map(([v,k])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></section>';
    }
    // The order being carried is one tap away from every other tab.
    function going(){
        const jobs=data.mine?.orders||[],o=jobs.find(j=>j.orderId===jobId)||jobs[0];
        return !o||tab==='My drops'?'':tap('Go to my '+count(jobs.length,'drop'),look(()=>go('My drops')),
            '<span>'+icon('bike')+'</span><b>'+(jobs.length>1?jobs.length+' orders in progress':'Order in progress')+'<small>'+(carried(o)?'Drop to '+esc(o.customerName||'the customer'):'Pick up from '+esc(o.restaurant.name))+'</small></b>'+glyph.next,'going');
    }
    async function loadRider(){
        const {zones}=await api('/staff/areas');
        const names=new Map(zones.map(z=>[z.zoneId,z.cityName+', '+z.name]));
        const only=zones.length===1?zones[0].zoneId:undefined;
        if(area!==only){resetRing();area=only;}
        app.dataset.scope=only||'';
        const at=only?'?zoneId='+encodeURIComponent(only):'';
        if(!zones.length)return {names,mine:{orders:[],cashInHand:0},open:{orders:[],onDuty:false}};
        const [mine,open,earned]=await Promise.all([api('/rider/mine'+at),api('/rider/available'+at),
            tab==='Earnings'?api('/rider/earnings'+at+(week?(at?'&':'?')+'week='+week:'')):data?.earned,todayIn(at)]);
        for(const list of [mine,open])list.orders=list.orders.filter(o=>names.has(o.zoneId));
        ringing(open.onDuty?open.orders:[]);
        return {names,at,mine,open,earned};
    }
    function routeOf(o){
        return `<div class="route"><i class="from"></i><div><strong>${esc(o.restaurant.name)}</strong><span class="${o.status==='ready'?'good':''}">${kitchenSays[o.status]||''}</span></div>
            <i class="to"></i><div><strong>${esc(o.dropArea||'Drop')}</strong></div></div>`;
    }
    function ordersView(){
        const {open}=data;
        if(!data.names.size)return rest('chai','No area yet','Ask your admin to assign you to a zone.',34.5);
        if(!open.onDuty)return rest('chai','You’re off duty','Go on duty to see orders in '+esc([...data.names.values()].join(' and '))+'.',34.5)+
            '<div class="dock">'+big('Go on duty',()=>post('/rider/duty',{onDuty:true}))+'</div>';
        const notice=open.cashNotice?'<p class="notice">'+esc(open.cashNotice)+'</p>':'';
        if(!open.orders.length)return progress()+notice+rest('haldi','Looking for orders','New ones appear here on their own. Keep your sound on.');
        const byArea=new Map();
        for(const o of open.orders){const k=o.zoneId+o.dropArea;byArea.set(k,[...(byArea.get(k)||[]),o]);}
        const groups=[...byArea.values()].sort((a,b)=>b.length-a.length);
        const top=groups[0].length>1?groups[0].length===open.orders.length?'All going to '+groups[0][0].dropArea:groups[0].length+' of them are going to '+groups[0][0].dropArea:'';
        return progress()+notice+head(count(open.orders.length,'new order'),esc(top))+
            '<div class="list">'+groups.flat().map(o=>`<article class="card" data-ticket="${esc(o.orderId)}">
                <div class="facts"><div><b>${o.routeKm} km</b><span>${o.routeMin?'About '+Math.round(o.routeMin)+' min':'To the drop'}</span></div><div><b>${o.amountToCollect?money(o.amountToCollect):'Paid'}</b><span>${o.amountToCollect?'Cash to collect':'Online'}</span></div><div><b>${o.itemCount}</b><span>${o.itemCount===1?'Item':'Items'}</span></div></div>${routeOf(o)}
                ${o.canClaim?slide('Accept order from '+o.restaurant.name,'Slide to accept',async()=>{
                    await post(step(o,'claim'));jobId=o.orderId;go('My drops');
                }):'<p class="quiet">Hand over your cash first</p>'}</article>`).join('')+'</div>';
    }
    function dropsView(){
        const jobs=data.mine.orders;
        if(receipt)return receiptView();
        if(!jobs.length)return rest('haldi','No drops yet','Accept an order and it shows up here.',34.5)+'<div class="dock">'+big('See new orders',look(()=>go('Orders')))+'</div>';
        const o=jobs.find(j=>j.orderId===jobId)||jobs[0];
        jobId=o.orderId;
        const carrying=carried(o);
        const switcher=jobs.length>1?'<div class="jobs">'+jobs.map(j=>tap('Show the drop for '+j.customerName,look(()=>{jobId=j.orderId;}),esc(j.customerName||j.orderId),'job'+(j===o?' on':''))).join('')+'</div>':'';
        const place=[o.address?.line,[o.address?.landmark,o.address?.area].filter(Boolean).join(', ')].filter(Boolean).map(esc).join('<br>');
        const mapped=placed(o.restaurant)&&placed(o.address);
        const code=()=>ask('Delivery code',(o.amountToCollect?'<p class="collect">Take <b>'+money(o.amountToCollect)+'</b> in cash, then ask '+esc(o.customerName||'the customer')+' for the code.</p>':
            '<p class="collect">Already paid. Ask '+esc(o.customerName||'the customer')+' for the 4-digit code.</p>')+digits('code','Customer’s 4-digit code',4,{auto:true,attrs:'autocomplete="off"'})+keypad(),
            'Confirm delivery',async d=>{
                try{
                    d.position=await locate().catch(()=>undefined);
                    const done=await post(step(o,'deliver'),d);
                    const week=await api('/rider/earnings'+data.at).catch(()=>null);
                    const drop=week?.drops.find(r=>r.orderId===o.orderId);
                    day1At=0;
                    receipt={name:o.customerName,cash:done.cashCollected,balance:done.cashInHand,earned:drop?drop.base+drop.bonus:null};
                    buzz('done');chime('done');
                }catch(error){settle();throw error;}
            });
        const more=carrying?tap('More options',()=>dialog('This order','<p class="who">'+esc(o.orderId)+' from '+esc(o.restaurant.name)+'</p>'+dishes(o)+'<div class="rows">'+
            (native?'':tap('Send my location',async()=>{await post('/rider/location',{orderId:o.orderId,...await locate()});notify('Location sent');},icon('pin')+'<span>Send my location</span>','row'))+
            tap('Could not deliver',why(o,'not-delivered','Could not deliver',['Customer not answering','Wrong address','Customer refused the order']),icon('x-circle')+'<span>Could not deliver</span>','row bad')+'</div>'),glyph.more,'round-act dots'):'';
        // One step: the kitchen's list clears and the customer hears the food is on the way.
        const pickup=async()=>{await post(step(o,'pickup'));await post(step(o,'on-the-way')).catch(()=>{});};
        const next=o.codeLocked?'<p class="quiet">Too many wrong codes. Call your manager to unlock this order.</p>':
            o.status==='pending'?'<p class="quiet">Waiting for the kitchen to accept</p>':
            carrying?big('Enter delivery code',code):
            // Picking up cannot be undone, so it takes a slide, like accepting.
            slide('Slide to receive package from '+o.restaurant.name,'Slide to receive package',pickup);
        const phone=carrying?o.customerPhone:o.restaurant.phone||o.customerPhone;
        return (mapped?'<div class="map-slot">'+tap('Open the map',openMap,'<span class="map-open">'+glyph.whole+'Map</span>','map-tap')+'</div>':'')+'<section class="leaf">'+switcher+
            '<div class="who-to">'+head('<small>'+(carrying?'Deliver to':'Pick up from')+'</small>'+(carrying?esc(o.customerName||'Customer'):esc(o.restaurant.name)),carrying?place:esc(o.restaurant.address)+(kitchenSays[o.status]?'<br><span class="'+(o.status==='ready'?'good':'')+'">'+kitchenSays[o.status]+'</span>':''))+
                // The same tag as on the kitchen's ticket, so the two are easy to match.
                (carrying?'':'<span class="ordercode"><small>Order code</small><b class="token">'+esc(o.orderId.slice(-4))+'</b></span>')+'</div>'+
            '<div class="acts'+(/^[+\d ]+$/.test(phone||'')?'':' solo')+'">'+reach(o)+more+'</div>'+trip(carrying?1:0,[esc(o.restaurant.name),esc(o.address?.area||o.customerName||'Customer')])+
            `<article class="card" data-ticket="job-${esc(o.orderId)}">`+(carrying?pairs([[o.amountToCollect?'Collect in cash':'Paid online',money(o.amountToCollect||o.total)]]):'<p class="inside"><b>'+count(sum(o.items||[],'qty'),'item')+'</b>'+(o.items||[]).map(i=>i.qty+' '+esc(i.name)).join(', ')+'</p>')+
            `${codes(o.orderId,'How codes work')}</article></section><div class="dock">${next}</div>`;
    }
    const carried=o=>['picked_up','on_the_way'].includes(o.status);
    const reach=o=>directions(carried(o)?o.address:o.restaurant,carried(o)?'Delivery location':'Pickup location','directions to '+(carried(o)?'the customer':'the restaurant'))+
        (carried(o)?call(o.customerPhone,'Call the customer'):call(o.restaurant.phone,'Call the restaurant')||call(o.customerPhone,'Call the customer'));
    // One map lives for the whole session and moves between the page and full screen.
    let map,full;
    const current=()=>data.mine?.orders.find(o=>o.orderId===jobId);
    function sheetOf(o){
        const to=carried(o)?{name:o.customerName||'the customer',where:[o.address.line,o.address.landmark].filter(Boolean).join(', ')}:{name:o.restaurant.name,where:o.restaurant.address};
        return '<h2 id="map-title">'+esc(to.name)+'</h2><p>'+esc(to.where||'')+'</p><div class="acts">'+reach(o)+'</div>';
    }
    function showMap(){
        const o=tab==='My drops'&&!receipt&&current(),slot=app.querySelector('.map-slot');
        if(!o||!slot){if(full?.open)full.close();return;}
        map??=createMap();
        if(full?.open){const card=full.querySelector('.map-card'),html=sheetOf(o);if(card.dataset.for!==html){card.dataset.for=html;card.innerHTML=html;}}
        else{slot.prepend(map.el);map.frame({top:44,left:44,right:44,bottom:58},false);}
        map.show({id:o.orderId,kitchen:o.restaurant,home:o.address,route:o.routeLine,focus:carried(o)?'route':'kitchen'});
    }
    function openMap(){
        const o=current();if(!o)return;
        if(!full){
            full=document.createElement('dialog');full.className='map-full';full.setAttribute('aria-labelledby','map-title');
            full.innerHTML='<div class="map-tools"><button type="button" data-map="close" aria-label="Close the map">'+glyph.shut+'</button><span></span>'+
                '<button type="button" data-map="in" aria-label="Zoom in">'+glyph.plus+'</button><button type="button" data-map="out" aria-label="Zoom out">'+glyph.minus+'</button>'+
                '<button type="button" data-map="whole" aria-label="Show the whole route">'+glyph.whole+'</button>'+
                // The Android app has location switched off, so it is not offered there.
                (native||!navigator.geolocation?'':'<button type="button" data-map="me" aria-label="Show where I am">'+glyph.me+'</button>')+'</div><div class="map-card"></div>';
            document.body.append(full);
            full.addEventListener('close',()=>showMap());
            full.addEventListener('click',async e=>{
                const what=e.target.closest('[data-map]')?.dataset.map;
                if(what==='close')full.close();
                else if(what==='in')map.zoom(1);
                else if(what==='out')map.zoom(-1);
                else if(what==='whole')map.whole();
                else if(what==='me')locate().then(p=>map.me(p),()=>notify('Allow location for this site to see yourself on the map.'));
            });
        }
        full.prepend(map.el);full.showModal();
        showMap();
        const em=parseFloat(getComputedStyle(document.documentElement).fontSize);
        map.frame({top:6*em,left:3*em,right:5*em,bottom:full.querySelector('.map-card').offsetHeight+3*em},true);
    }
    function receiptView(){
        const r=receipt,rows=[[r.cash>0&&'Cash collected',money(r.cash)],[r.balance>0&&'Cash to hand over',money(r.balance)]].filter(([k])=>k);
        hue='pudina';whole=true;
        return '<section class="paid">'+head('Delivered',r.name?esc(r.name)+' has the food.':'')+(r.earned!=null?'<b class="won">+'+money(r.earned)+'</b>':'')+burst+'</section>'+
            (rows.length?'<article class="card">'+pairs(rows)+'</article>':'')+
            '<div class="dock">'+big(data.mine.orders.length?'Next drop':'Find the next order',look(()=>{receipt=null;if(!data.mine.orders.length)go('Orders');}))+'</div>';
    }
    function earningsView(){
        const {drops=[],days=[],today}=data.earned||{};
        if(!data.earned&&cutOff)return rest('chai','Earnings didn’t load','They show up here once you’re back online.',34.5);
        if(!days.length)return rest('haldi','No earnings yet','Your deliveries add up here.',34.5);
        const total=rows=>sum(rows,'base')+sum(rows,'bonus'),of=d=>drops.filter(r=>r.date===d);
        const current=days.includes(today);
        const on=days.includes(picked)?picked:current&&picked!=='none'?today:'';
        const rows=on?of(on):drops,peak=Math.max(1,...days.map(d=>total(of(d))));
        const shift=n=>new Date(Date.parse(days[0])+n*864e5).toISOString().slice(0,10);
        const when=!on?'this week':on===today?'today':'on '+day(on,{weekday:'long'});
        return '<article class="card money">'+head(money(total(rows)),(current||on?'Earned '+when:'Earned that week')+' from '+count(rows.length,'delivery','deliveries'))+
            '<div class="bars">'+days.map(d=>tap(day(d,{weekday:'long',day:'numeric',month:'long'})+', '+money(total(of(d))),look(()=>{picked=d===on?'none':d;}),
                `<span><i style="height:${Math.round(total(of(d))*100/peak)}%"></i></span>${day(d,{weekday:'narrow'})}`,'col'+(d===on?' on':''))).join('')+'</div>'+
            '<div class="weeks">'+tap('Previous week',()=>{week=shift(-7);picked='';},glyph.back,'week-go')+
            '<b>'+day(days[0],{day:'numeric',month:'short'})+' to '+day(days[6],{day:'numeric',month:'short'})+'</b>'+
            (current?'<span class="week-go"></span>':tap('Next week',()=>{week=shift(7);picked='';},glyph.next,'week-go'))+'</div></article><div class="list"><article class="card">'+
            pairs([['Cash to hand over',money(data.mine.cashInHand)],['Week total',money(total(drops))],['Delivery pay',money(sum(drops,'base'))],['Distance bonus',money(sum(drops,'bonus'))]])+'</article>'+
            (rows.length?'<article class="card">'+pairs(rows.map(r=>[esc(r.orderId),money(r.base+r.bonus)]),'small')+'</article>':'')+
            '</div><p class="foot">Estimated from completed drops.</p>';
    }

    // ── Kitchen ──
    const kitchen=cooking?createKitchen({api,esc,tap,big,look,toggle,step,post,dishes,why,head,empty,money,count,dialog,ringing,later,ticked,sound,glyph,app,codes}):null;

    // ── Shared frame ──
    function go(next){tab=next;receipt=null;}
    const mark=symbol=>symbol[0]==='<'?symbol:icon(symbol);
    const latest=()=>(cooking?data.orders:data.mine.orders)[0]?.orderId||'#Z7K2M9QPCH8R';
    async function account(){
        await wake();
        const row=(symbol,label,on,fn)=>tap(label,async()=>{await fn();await account();},mark(symbol)+'<span>'+label+'</span><span class="switch"><i></i></span>','row toggle'+(on?' on':''),'aria-pressed="'+!!on+'"');
        dialog(esc(staff.name),'<p class="who">'+(cooking?esc(data.restaurant.name):esc([...data.names.values()].join(', ')||'No area yet')+', assigned by your admin')+'</p><div class="rows">'+
            row('megaphone','Order sound',sound.on,async()=>{const on=!sound.on;mute(!on);await sound.set(on,true);})+
            row('bell','Order alerts',alerts.on(),()=>alerts.toggle())+
            row('sparkles','Tap sounds',tapSounds.on,()=>tapSounds.set(!tapSounds.on))+
            tap('How codes work',learn(latest()),glyph.help+'<span>How codes work</span>','row')+
            tap('Refresh',()=>{},icon('refresh')+'<span>Refresh</span>','row')+'</div>'+
            (cooking?'<div class="rows">'+kitchen.settings(row,account)+'</div>':'')+
            '<div class="rows">'+cmd('signout','Sign out','row bad')+'</div>');
    }
    function frame(html){
        const r=data.restaurant;
        const right=cooking?pill(r.manualOpen?'Close restaurant':'Open restaurant',r.manualOpen,()=>r.manualOpen?
            dialog('Stop taking orders?','<p>Orders already in your kitchen stay here. New ones stop until you switch back on.</p>'+big('Close restaurant',()=>api('/restaurant/open',{open:false},'PUT'),'warn')):
            api('/restaurant/open',{open:true},'PUT'),r.manualOpen?'Open':'Closed'):
            data.open.onDuty?pill('Go off duty',true,()=>post('/rider/duty',{onDuty:false}),'On duty'):'<span class="duty">Off duty</span>';
        const badge={Orders:data.open?.onDuty&&data.open.orders.length,'My drops':data.mine?.orders.length,Kitchen:cooking&&kitchen.waiting()};
        return `<div class="bar">${tap('Your account',account,'<span class="face">'+esc(staff.name.slice(0,1).toUpperCase())+'</span>'+(cooking?'<b>'+esc(r.name)+'</b>':'<b>'+esc(staff.name)+'</b>'),'me')}${right}</div>
            ${cutOff?'<p class="strip cut" role="status"><b>'+(navigator.onLine?'Can’t reach Farzii':'You’re offline')+'</b> Orders as of '+new Date(fetched).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})+'</p>':
                cooking&&!sound.on&&!muted()?'<p class="strip">'+icon('bell')+'Tap once to turn on the order sound</p>':''}
            <div class="view">${html}</div>${cooking||receipt?'':going()}
            <div class="tabs" role="navigation" aria-label="Partner">${tabs.map(([name,symbol])=>tap(name,look(()=>go(name)),
                mark(symbol)+'<span>'+name+'</span>'+(badge[name]?'<em>'+badge[name]+'</em>':''),'tab'+(name===tab?' on':''),name===tab?'aria-current="page"':'')).join('')}</div>`;
    }
    async function view(){
        // Show what is already here at once, then check the server behind it.
        if(quick&&data&&(cooking?kitchen.ready(tab):tab!=='Earnings'||data.earned))later();
        else try{
            data=await (cooking?kitchen.load(tab):loadRider());
            cutOff=false;fetched=Date.now();
        }catch(error){
            // A lost connection keeps the last orders on screen. Losing access does not.
            if(['SIGN_IN_REQUIRED','NOT_ALLOWED'].includes(error.code)||error.message==='Session changed.')throw error;
            cutOff=true;
            if(!data){
                quick=false;
                whole=false;
                return '<div class="view">'+rest('chai','Can’t connect','Check your internet. This screen keeps trying on its own.',34.5)+big('Try again',()=>{})+'</div>';
            }
        }
        quick=false;
        hue='haldi';whole=false;
        const html=frame(cooking?kitchen.view(tab):tab==='Earnings'?earningsView():tab==='My drops'?dropsView():ordersView());
        return html;
    }
    const timers=()=>{
        for(const el of app.querySelectorAll('[data-since]')){
            const minutes=Math.max(0,Math.floor((Date.now()-Date.parse(el.dataset.since))/60000));
            const late=+el.dataset.late||10;
            (el.querySelector('em')||el).textContent=minutes<1?'Just now':minutes<90?minutes+' min ago':new Date(el.dataset.since).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
            el.classList.toggle('late',minutes>=late);
        }
    };
    // Called after the page has been replaced. Only an order that just arrived moves.
    function mounted(){
        if(cooking&&!whole)hue=kitchen.hue(tab);
        dress(cooking?'kitchen':'rider',hue,whole);timers();
        if(!app.querySelector('.tab.on'))return false;
        const job=tab==='My drops'&&!cooking&&current(),key=tab+(cooking?kitchen.key:'')+(receipt?'receipt':jobId)+(job&&carried(job)?'out':''),moved=key!==shown,first=!shown;
        if(cooking)kitchen.mounted();else showMap();
        perform(app,key+hue);
        const tickets=[...app.querySelectorAll('[data-ticket]')],ids=tickets.map(t=>t.dataset.ticket);
        for(const t of tickets)if(seen&&!seen.has(t.dataset.ticket))t.style.animation='settle .35s cubic-bezier(.2,.9,.3,1)';
        seen=new Set([...(seen||[]),...ids]);
        shown=key;
        return moved&&!first;
    }
    const clock=setInterval(timers,15000);
    const reason=e=>{
        const chip=e.target.closest('[data-reason]');
        if(!chip)return;
        const field=chip.closest('form').querySelector('[name=reason]');
        field.value=chip.dataset.reason;
        for(const other of chip.parentElement.children)other.classList.toggle('on',other===chip);
    };
    document.addEventListener('click',reason);document.addEventListener('click',turnGuide);
    // Phones only allow sound after a touch, so the first one switches it on.
    // Someone who muted the alarm on this phone keeps it muted.
    let waking;
    const wake=()=>sound.on||muted()?null:waking??=sound.set(true,false).catch(()=>{}).finally(()=>{waking=null;if(sound.on)app.querySelector('.strip:not(.cut)')?.remove();});
    document.addEventListener('pointerup',wake);
    addEventListener('online',later);addEventListener('offline',later);
    return {view,mounted,held:dragging,stop(){clearInterval(clock);map?.stop();full?.remove();kitchen?.stop();undress();removeEventListener('online',later);removeEventListener('offline',later);document.removeEventListener('click',reason);document.removeEventListener('click',turnGuide);document.removeEventListener('pointerup',wake);}};
}
