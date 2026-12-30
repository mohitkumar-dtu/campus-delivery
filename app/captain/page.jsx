"use client";
import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {ChevronLeft,Bike,MapPin,Wallet} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {BackButton,LogoutButton,SettingsButton} from '../components/NavButtons';
import {BASE_DELIVERY_FEE,orderBoost,orderFee} from '../../lib/delivery';
import {getProfile} from '../../lib/profile';
import {ensureSampleOrders,resetSampleOrders,getOrders,saveOrders,stampStatus} from '../../lib/orders';
const LABEL={searching:'New order — please accept',assigned:'Go to the cafe and pick up',picking:'Picking up',onway:'On the way',delivered:'Delivered'};
export default function CaptainPage(){
 const router=useRouter();const [orders,setOrders]=useState([]);const [online,setOnline]=useState(true);
 useEffect(()=>{setOnline(localStorage.getItem('cd_captain_online')!=='0')},[]);
 const toggleOnline=()=>{const next=!online;setOnline(next);localStorage.setItem('cd_captain_online',next?'1':'0')};
 useEffect(()=>{ensureSampleOrders();const load=()=>{setOrders(getOrders())};load();const t=setInterval(load,1500);const onStorage=e=>{if(e.key==='cd_orders')load()};window.addEventListener('storage',onStorage);return()=>{clearInterval(t);window.removeEventListener('storage',onStorage)}},[]);
 const update=(id,patch)=>{const o=getOrders().map(x=>x.id===id?stampStatus({...x,...patch},patch.status||x.status):x);saveOrders(o);setOrders(o)};
 const resetSamples=()=>{setOrders(resetSampleOrders())};
 const earnings=orders.filter(o=>o.status==='delivered'&&!o.sample).reduce((sum,o)=>sum+orderFee(o),0);
 const sampleEarnings=orders.filter(o=>o.status==='delivered'&&o.sample).reduce((sum,o)=>sum+orderFee(o),0);
 const sorted=orders.slice().reverse().sort((a,b)=>((b.status==='searching')-(a.status==='searching'))||(orderBoost(b)-orderBoost(a)));
 return <div className="min-h-screen bg-[#FFD54F] font-sans">
  <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
   <BackButton fallback="/"/>
   <div className="min-w-0 flex-1 text-center"><h1 className="font-black text-2xl sm:text-3xl uppercase italic tracking-tighter leading-tight">CAPTAIN</h1><p className="text-red-500 font-bold text-[10px] sm:text-xs tracking-wide sm:tracking-widest">STUDENT DELIVERY DASHBOARD</p></div><span className="flex shrink-0 gap-1.5 sm:gap-2"><SettingsButton/><LogoutButton/></span></header>
  <main className="px-3 sm:px-4 pb-10 max-w-6xl mx-auto">
   <div className="bg-black text-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-gray-400 text-[10px] font-black tracking-widest uppercase">Earnings</p><p className="text-3xl font-black italic">₹{earnings}</p><p className="text-gray-300 text-sm">Deliver during your free period and earn ₹{BASE_DELIVERY_FEE}{' '}minimum per order — priority boosts add more.</p>{sampleEarnings>0&&<p className="text-gray-400 text-xs font-bold mt-1">Sample orders delivered: ₹{sampleEarnings} (not counted in real earnings)</p>}</div><Wallet className="shrink-0 text-[#FFD54F]" size={36}/></div>
   <div className="bg-white rounded-[2.5rem] p-5 shadow-xl flex items-center justify-between gap-3 mt-4"><div className="min-w-0"><p className="font-black uppercase italic tracking-tight text-gray-900">{online?'You are online':'You are offline'}</p><p className="text-gray-500 text-xs font-semibold mt-1">{online?'New orders will appear here for you to accept.':'New orders are paused. Orders you already accepted can still be completed.'}</p></div><button onClick={toggleOnline} aria-pressed={online} className={`shrink-0 px-5 py-3 rounded-full font-black text-xs uppercase ${online?'bg-green-600 text-white':'bg-gray-200 text-gray-600'}`}>{online?'Online':'Offline'}</button></div>
   <div className="flex flex-wrap items-center justify-between gap-2 mt-4"><p className="text-xs font-black uppercase tracking-widest text-gray-700">Orders near you</p><button onClick={resetSamples} className="bg-white text-black px-4 py-2 rounded-full font-black text-[10px] uppercase shadow">Reset sample orders</button></div>
   {orders.length===0&&<div className="bg-white rounded-[2.5rem] p-8 shadow-xl text-center mt-4"><p className="font-black uppercase italic tracking-tight text-gray-900">No orders yet</p><p className="text-gray-500 text-xs font-semibold mt-1">{online?'When a student places an order, it will appear here.':'You are offline. Go online to receive orders.'}</p></div>}
   <div className="grid md:grid-cols-2 gap-4 mt-4">{sorted.map(o=><motion.div key={o.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl">
    <div className="flex flex-wrap justify-between items-center gap-2"><b className="font-black italic">#{o.id}</b><span className="flex flex-wrap gap-1">{o.sample&&<span className="bg-black text-[#FFD54F] px-3 py-1 rounded-full text-[10px] font-black uppercase">Sample order</span>}{orderBoost(o)>0&&<span className="bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase">Priority +₹{orderBoost(o)}</span>}<span className="bg-yellow-100 px-3 py-1 rounded-full text-[10px] font-black uppercase">{LABEL[o.status]}</span></span></div>
    <p className="mt-3 bg-black text-white rounded-2xl px-4 py-3 font-black uppercase text-sm">{o.sample?'Sample earning':'You earn'} ₹{orderFee(o)}{' '}<span className="text-gray-400 text-[10px] tracking-widest">₹{BASE_DELIVERY_FEE} delivery{orderBoost(o)>0?` + ₹${orderBoost(o)} boost`:''}</span></p>
    <p className="text-sm mt-3"><Bike className="inline text-red-500" size={16}/> <b>Pickup:</b> {o.venue}<br/><MapPin className="inline text-red-500" size={16}/> <b>Drop:</b> {o.drop}<br/><b>Customer:</b> {o.customer}<br/><b>Items:</b> {o.items.map(i=>`${i.name} x${i.qty}`).join(', ')}<br/><b>Total:</b> ₹{o.total}</p>
    <div className="mt-4">{o.status==='searching'&&online&&<button className="btn" onClick={()=>update(o.id,{status:'assigned',captain:getProfile()?.name||'Student Captain'})}>ACCEPT ORDER</button>}
    {o.status==='searching'&&!online&&<p className="text-xs font-bold text-gray-500 uppercase tracking-widest">You are offline — go online to accept new orders.</p>}
    {o.status==='assigned'&&<button className="btn" onClick={()=>update(o.id,{status:'picking'})}>REACHED CAFE — PICKING UP</button>}
    {o.status==='picking'&&<button className="btn" onClick={()=>update(o.id,{status:'onway'})}>PICKED UP — START DELIVERY</button>}
    {o.status==='onway'&&<button className="btn" onClick={()=>update(o.id,{status:'delivered'})}>DELIVERED</button>}</div>
   </motion.div>)}</div>
  </main><style jsx global>{`.btn{background:#dc2626;color:#fff;padding:14px 24px;border-radius:1.5rem;font-weight:900;font-size:13px}`}</style></div>}
