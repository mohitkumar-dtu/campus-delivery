"use client";
import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {ChevronLeft,Bike,MapPin,Wallet} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {BackButton,LogoutButton,SettingsButton} from '../components/NavButtons';
import {BASE_DELIVERY_FEE,orderBoost,orderFee} from '../../lib/delivery';
const LABEL={searching:'New order — please accept',assigned:'Go to the cafe and pick up',picking:'Picking up',onway:'On the way',delivered:'Delivered'};
export default function CaptainPage(){
 const router=useRouter();const [orders,setOrders]=useState([]);
 useEffect(()=>{const load=()=>{let o=JSON.parse(localStorage.getItem('cd_orders')||'[]');if(!o.length){o=[{id:'CD'+Math.floor(1000+Math.random()*9000),venue:'NESCAFE',items:[{name:'Cold Coffee',qty:2,price:60},{name:'Crispy Veg Burger',qty:1,price:99}],subtotal:219,baseFee:20,boost:20,fee:40,total:259,customer:'Aarav (EE-3)',drop:'Boys Hostel Block C',status:'searching',captain:null,at:new Date().toLocaleString()}];localStorage.setItem('cd_orders',JSON.stringify(o))}setOrders(o)};load();const t=setInterval(load,1500);return()=>clearInterval(t)},[]);
 const update=(id,patch)=>{const o=JSON.parse(localStorage.getItem('cd_orders')||'[]').map(x=>x.id===id?{...x,...patch}:x);localStorage.setItem('cd_orders',JSON.stringify(o));setOrders(o)};
 const earnings=orders.filter(o=>o.status==='delivered').reduce((sum,o)=>sum+orderFee(o),0);
 const sorted=orders.slice().reverse().sort((a,b)=>((b.status==='searching')-(a.status==='searching'))||(orderBoost(b)-orderBoost(a)));
 return <div className="min-h-screen bg-[#FFD54F] font-sans">
  <header className="py-4 px-6 flex items-center justify-between sticky top-0 bg-[#FFD54F] z-30">
   <BackButton fallback="/"/>
   <div className="text-center"><h1 className="font-black text-3xl uppercase italic tracking-tighter">CAPTAIN</h1><p className="text-red-500 font-bold text-xs tracking-widest">STUDENT DELIVERY DASHBOARD</p></div><span className="flex gap-2"><SettingsButton/><LogoutButton/></span></header>
  <main className="px-4 pb-10 max-w-6xl mx-auto">
   <div className="bg-black text-white rounded-[2.5rem] p-6 shadow-xl flex items-center justify-between"><div><p className="text-gray-400 text-[10px] font-black tracking-widest uppercase">Demo Earnings</p><p className="text-3xl font-black italic">₹{earnings}</p><p className="text-gray-300 text-sm">Deliver during your free period and earn ₹{BASE_DELIVERY_FEE} minimum per order — priority boosts add more.</p></div><Wallet className="text-[#FFD54F]" size={40}/></div>
   <div className="grid md:grid-cols-2 gap-4 mt-4">{sorted.map(o=><motion.div key={o.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-white rounded-[2.5rem] p-6 shadow-xl">
    <div className="flex justify-between items-center"><b className="font-black italic">#{o.id}</b><span className="flex gap-1">{orderBoost(o)>0&&<span className="bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase">Priority +₹{orderBoost(o)}</span>}<span className="bg-yellow-100 px-3 py-1 rounded-full text-[10px] font-black uppercase">{LABEL[o.status]}</span></span></div>
    <p className="mt-3 bg-black text-white rounded-2xl px-4 py-3 font-black uppercase text-sm">You earn ₹{orderFee(o)} <span className="text-gray-400 text-[10px] tracking-widest">₹{BASE_DELIVERY_FEE} delivery{orderBoost(o)>0?` + ₹${orderBoost(o)} boost`:''}</span></p>
    <p className="text-sm mt-3"><Bike className="inline text-red-500" size={16}/> <b>Pickup:</b> {o.venue}<br/><MapPin className="inline text-red-500" size={16}/> <b>Drop:</b> {o.drop}<br/><b>Customer:</b> {o.customer}<br/><b>Items:</b> {o.items.map(i=>`${i.name} x${i.qty}`).join(', ')}<br/><b>Total:</b> ₹{o.total}</p>
    <div className="mt-4">{o.status==='searching'&&<button className="btn" onClick={()=>update(o.id,{status:'assigned',captain:'You (Student Captain)'})}>ACCEPT ORDER</button>}
    {o.status==='assigned'&&<button className="btn" onClick={()=>update(o.id,{status:'picking'})}>REACHED CAFE — PICKING UP</button>}
    {o.status==='picking'&&<button className="btn" onClick={()=>update(o.id,{status:'onway'})}>PICKED UP — START DELIVERY</button>}
    {o.status==='onway'&&<button className="btn" onClick={()=>update(o.id,{status:'delivered'})}>DELIVERED</button>}</div>
   </motion.div>)}</div>
  </main><style jsx global>{`.btn{background:#dc2626;color:#fff;padding:14px 24px;border-radius:1.5rem;font-weight:900;font-size:13px}`}</style></div>}
