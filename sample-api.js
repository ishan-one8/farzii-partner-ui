// A stand-in for the server, so both apps run without one. Every name, order,
// address, phone number and code here is made up. Orders live in this browser's
// storage, so the rider and the kitchen see each other's changes.
const KEY='farzii-partner-sample',HOURS=6;
export const people={rider:{name:'Kiran',role:'rider'},kitchen:{name:'Kitchen staff',role:'restaurant'}};

const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pick=from=>from[Math.floor(Math.random()*from.length)];
const newId=()=>'#Z'+Array.from({length:10},()=>pick(letters)).join('');
const newCode=()=>Array.from({length:4},()=>pick('0123456789')).join('');
const ago=minutes=>new Date(Date.now()-minutes*60000).toISOString();
const date=(at=Date.now())=>new Date(at+5.5*36e5).toISOString().slice(0,10);
const DAY=864e5;

const place={name:'Udupi Corner',address:'12 Main Road',lat:12.9345,lng:77.6270,phone:'+91 00000 00001'};
const home={line:'Flat 4B, Lake View Apartments',landmark:'Opposite the temple',area:'Koramangala',lat:12.9216,lng:77.6387};
const route="ef}mA{pxxMwBaDc@q@o@gAGOEEGOt@s@v@u@FIp@m@FEBCFGRU@AlAkAp@s@pBoBdDiDfBkBTU`@[TMnBq@rA]fAGXA??JAJ?PAvDO~G]vAEjESbAEtAGB?TCVCKaAASCSSaCOaBUsCG}@AWCe@?YD_@He@Nm@b@aAb@y@Ve@R_@^o@XcAPq@Ts@@ETw@Lc@DOJDELc@zASx@k@rBU`@?@KRU`@PFVDPB^DL@NBH@H@JBJDNFVDNBV@`@Bn@BX@D@`@DP@F@d@Dr@Lp@Ld@JRDP_@BKp@yB\\eAu@Qe@KGV";
const menu=[
    {itemId:'biryani',name:'Chicken Biryani',category:'Biryani',veg:false,available:true},
    {itemId:'dosa',name:'Masala Dosa',category:'Dosa',veg:true,available:true,price:120},
    {itemId:'thali',name:'Special Thali',category:'Meals',veg:true,available:true,price:450},
    {itemId:'vada',name:'Medu Vada',category:'Snacks',veg:true,available:false,price:60}
];
const line=(itemId,qty,portion,price)=>({itemId,qty,price:price??menu.find(i=>i.itemId===itemId).price,name:menu.find(i=>i.itemId===itemId).name,portion:portion?{name:portion}:null,addons:[]});
const order=(customerName,minutes,status,items,note)=>({orderId:newId(),code:newCode(),tries:0,status,note,items,customerName,rider:false,
    createdAt:ago(minutes),total:items.reduce((n,i)=>n+i.qty*i.price,0)});

function seed(){
    const drops=[];
    const past=(days,amounts)=>amounts.forEach(cash=>drops.push({date:date(Date.now()-days*DAY),orderId:newId(),base:40,bonus:cash>400?10:0,cash}));
    past(0,[120,300]);past(1,[360,450,240]);past(2,[480]);past(3,[300,420]);past(5,[240,360,120,540]);past(8,[300,300]);past(9,[450]);
    return {at:Date.now(),onDuty:true,open:true,cash:420,drops,menu:structuredClone(menu),
        reviews:[{stars:5,comment:'Biryani was still steaming hot. Packed really well too.',submittedAt:ago(60)},{stars:4,comment:'Dosa was crisp. Would love a little more chutney.',submittedAt:ago(1500)}],
        orders:[
            order('Farhan',18,'ready',[line('biryani',2,'Half',180),line('dosa',1)]),
            order('Divya',14,'ready',[line('thali',1)]),
            order('Imran',11,'preparing',[line('biryani',1,'Full',300)]),
            order('Aarav',7,'preparing',[line('biryani',1,'Full',300),line('dosa',1)]),
            order('Sneha',1,'pending',[line('dosa',3)],'Extra chutney, no onion please')
        ]};
}
let memory;
function read(){
    try{memory=JSON.parse(localStorage.getItem(KEY))||null;}catch{/* Storage is off: keep it in this page. */}
    if(!memory||Date.now()-memory.at>HOURS*36e5)write(seed());
    return memory;
}
function write(state){memory=state;try{localStorage.setItem(KEY,JSON.stringify(state));}catch{/* This page only. */}}

// ── For the preview page ──
export const reset=()=>write(seed());
export function addOrder(){
    const s=read();
    s.orders.push(order(pick(['Meera','Rohan','Nisha','Kabir']),0,'pending',pick([[line('dosa',2)],[line('biryani',1,'Full',300)],[line('thali',1),line('dosa',1)]])));
    write(s);
}
// In the real app only the customer sees this code.
export const customerCodes=()=>read().orders.filter(o=>o.rider&&['picked_up','on_the_way'].includes(o.status)).map(o=>({name:o.customerName,code:o.code}));

// ── The answers ──
const fail=(message,code)=>{throw Object.assign(Error(message),{code});};
const forKitchen=o=>({orderId:o.orderId,status:o.status,createdAt:o.createdAt,note:o.note,subtotal:o.total,paymentMethod:'cash',items:o.items,
    rider:o.rider?{name:people.rider.name,phone:'+91 00000 00002'}:null});
const forRider=o=>({orderId:o.orderId,status:o.status,zoneId:'zone-1',createdAt:o.createdAt,total:o.total,amountToCollect:o.total,routeKm:2.6,routeMin:8,restaurant:place,
    dropArea:home.area,itemCount:o.items.reduce((n,i)=>n+i.qty,0),canClaim:true,
    ...(o.rider?{customerName:o.customerName,customerPhone:'+91 00000 00003',address:home,routeLine:route,items:o.items,note:o.note,codeLocked:o.tries>4}:{})});
// Which status each step starts from, and where it leads.
const steps={
    restaurant:{accept:[['pending'],'confirmed'],preparing:[['confirmed'],'preparing'],ready:[['preparing'],'ready'],reject:[['pending','confirmed'],'rejected']},
    rider:{pickup:[['confirmed','preparing','ready'],'picked_up'],'on-the-way':[['picked_up'],'on_the_way'],deliver:[['picked_up','on_the_way'],'delivered'],'not-delivered':[['picked_up','on_the_way'],'not_delivered']}
};

function answer(s,role,path,body,method,params){
    if(method==='GET')switch(path){
        case '/staff/areas':return {zones:[{zoneId:'zone-1',name:'Zone 1',cityName:'Bengaluru'}]};
        case '/rider/mine':return {orders:s.orders.filter(o=>o.rider&&['pending','confirmed','preparing','ready','picked_up','on_the_way'].includes(o.status)).map(forRider),cashInHand:s.cash};
        case '/rider/available':return {onDuty:s.onDuty,orders:s.onDuty?s.orders.filter(o=>!o.rider&&['pending','confirmed','preparing','ready'].includes(o.status)).map(forRider):[]};
        case '/rider/earnings':{
            const from=Date.parse(params.get('week')||date()),monday=from-(new Date(from).getUTCDay()+6)%7*DAY;
            const days=Array.from({length:7},(_,i)=>new Date(monday+i*DAY).toISOString().slice(0,10));
            return {today:date(),days,drops:s.drops.filter(d=>days.includes(d.date))};
        }
        case '/restaurant/queue':return {restaurant:{name:place.name,manualOpen:s.open,openNow:s.open},orders:s.orders.filter(o=>['pending','confirmed','preparing','ready'].includes(o.status)).map(forKitchen)};
        case '/restaurant/menu':return {items:s.menu};
        case '/restaurant/reviews':return {count:s.reviews.length,average:s.reviews.reduce((n,r)=>n+r.stars,0)/s.reviews.length,reviews:s.reviews,next:null};
    }
    if(path==='/rider/duty'){s.onDuty=body.onDuty;return {};}
    if(path==='/rider/location')return {};
    if(path==='/restaurant/open'){s.open=body.open;return {};}
    const dish=path.match(/^\/restaurant\/items\/(\w+)\/available$/);
    if(dish){s.menu.find(i=>i.itemId===dish[1]).available=body.available;return {};}
    const [,side,id,name]=path.match(/^\/(rider|restaurant)\/orders\/(\w+)\/([\w-]+)$/)||[];
    const o=s.orders.find(o=>o.orderId==='#'+id);
    if(!o||side!==role)fail('This is not in the sample.','NOT_FOUND');
    if(name==='claim'){
        if(o.rider)fail('Someone else took this order.','CONFLICT');
        o.rider=true;return {};
    }
    const [from,to]=steps[side][name]||[[]];
    if(!from.includes(o.status)||side==='rider'&&!o.rider)fail('This order has moved on.','CONFLICT');
    if(name==='deliver'){
        if(o.tries>4)fail('Too many wrong codes. Call your manager.','CODE_LOCKED');
        if(body.code!==o.code){
            o.tries++;write(s);
            const left=5-o.tries;
            fail(left?'That code is not right. '+left+(left===1?' try':' tries')+' left.':'Too many wrong codes. Call your manager.',left?'CODE_WRONG':'CODE_LOCKED');
        }
        s.cash+=o.total;
        s.drops.push({date:date(),orderId:o.orderId,base:40,bonus:0,cash:o.total});
    }
    o.status=to;
    return {cashCollected:o.total,cashInHand:s.cash};
}
export async function api(role,path,body,method=body?'POST':'GET'){
    await new Promise(done=>setTimeout(done,60));
    const [route,search]=path.split('?'),s=read();
    const reply=answer(s,role,route,body,method,new URLSearchParams(search));
    if(method!=='GET')write(s);
    return structuredClone(reply);
}
