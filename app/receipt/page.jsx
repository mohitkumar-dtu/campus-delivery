"use client";
import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {ChevronLeft,Receipt,Info,Bike,MapPin,CheckCircle2} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {BackButton,LogoutButton,SettingsButton} from '../components/NavButtons';
import {BASE_DELIVERY_FEE,BOOST_OPTIONS,MAX_BOOST,orderBoost,orderFee} from '../../lib/delivery';
const STAGES=['searching','assigned','picking','onway','delivered'];
const LABEL={searching:'Searching for a captain nearby',assigned:'Captain assigned',picking:'Captain is picking up your order',onway:'On the way to you',delivered:'Delivered. Enjoy!'};
export default function ReceiptPage(){
 const router=useRouter();const [order,setOrder]=useState(null);
 useEffect(()=>{const load=()=>{const orders=JSON.parse(localStorage.getItem('cd_orders')||'[]');const id=localStorage.getItem('cd_active');setOrder(orders.find(o=>o.id===id)||orders[orders.length-1]||null)};load();const t=setInterval(load,1500);return()=>clearInterval(t)},[]);
 // Demo simulation if no captain accepts from captain dashboard
 useEffect(()=>{if(!order)return;const timers=[];
  const advance=(from,to,ms,patch={})=>timers.push(setTimeout(()=>{const orders=JSON.parse(localStorage.getItem('cd_orders')||'[]');const cur=orders.find(o=>o.id===order.id);if(cur&&cur.status===from){cur.status=to;Object.assign(cur,patch);localStorage.setItem('cd_orders',JSON.stringify(orders));setOrder({...cur})}},ms));
  advance('assigned','picking',16000);advance('picking','onway',26000);advance('onway','delivered',40000);
  return()=>timers.forEach(clearTimeout)},[order?.id]);
 // A priority boost attracts a captain faster (demo simulation).
 useEffect(()=>{if(!order||order.status!=='searching')return;const delay=Math.max(2500,8000-orderBoost(order)*100);
  const t=setTimeout(()=>{const orders=JSON.parse(localStorage.getItem('cd_orders')||'[]');const cur=orders.find(o=>o.id===order.id);if(cur&&cur.status==='searching'){cur.status='assigned';cur.captain='Rohan S. (2nd yr, EE)';localStorage.setItem('cd_orders',JSON.stringify(orders));setOrder({...cur})}},delay);
  return()=>clearTimeout(t)},[order?.id,order?.status,order?.boost]);
 const addBoost=(amount)=>{const orders=JSON.parse(localStorage.getItem('cd_orders')||'[]');const cur=orders.find(o=>o.id===order.id);if(!cur||cur.status!=='searching')return;const add=Math.min(amount,MAX_BOOST-orderBoost(cur));if(add<=0)return;cur.boost=orderBoost(cur)+add;cur.baseFee=BASE_DELIVERY_FEE;cur.fee=BASE_DELIVERY_FEE+cur.boost;cur.total=(Number(cur.subtotal)||0)+cur.fee;if(String(cur.paymentMethod||'').startsWith('Razorpay'))cur.boostDue=(Number(cur.boostDue)||0)+add;localStorage.setItem('cd_orders',JSON.stringify(orders));setOrder({...cur})};
 if(!order)return <div className="min-h-screen bg-[#FFD54F] font-sans flex items-center justify-center p-6"><div className="bg-white text-gray-900 rounded-[2.5rem] p-8 shadow-xl text-center"><h1 className="font-black text-3xl uppercase italic tracking-tighter text-gray-900">RECEIPT</h1><p className="text-red-500 font-bold text-xs tracking-widest mt-1">NO ORDER YET</p><button onClick={()=>router.push('/home')} className="mt-6 bg-red-600 text-white px-8 py-4 rounded-[1.8rem] font-black text-sm">PLACE AN ORDER</button></div></div>;
 const idx=STAGES.indexOf(order.status);
 return <div className="min-h-screen bg-[#FFD54F] font-sans">
  <header className="py-4 px-6 flex items-center justify-between sticky top-0 bg-[#FFD54F] z-30">
   <BackButton fallback="/home"/>
   <div className="text-center"><h1 className="font-black text-3xl uppercase italic tracking-tighter text-gray-900">RECEIPT</h1><p className="text-red-500 font-bold text-xs tracking-widest">ORDER #{order.id}</p></div><span className="flex gap-2"><SettingsButton/><LogoutButton/></span></header>
  <main className="px-4 pb-10 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-6xl mx-auto">
   <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-black text-white rounded-[2.5rem] p-6 shadow-xl">
    {order.status==='searching'&&<div className="w-16 h-16 rounded-full border-4 border-[#FFD54F] animate-ping mb-4"/>}
    <Bike className="text-[#FFD54F]" size={32}/>
    <h2 className="font-black text-2xl uppercase italic tracking-tighter mt-2">{LABEL[order.status]}</h2>
    <p className="text-gray-300 text-sm mt-1">{order.captain?`Captain: ${order.captain}`:'Request sent to student captains nearby…'}</p>
    <div className="mt-6 space-y-4">{STAGES.map((s,i)=><div key={s} className="flex items-center gap-3"><span className={`w-4 h-4 rounded-full ${i<=idx?'bg-[#FFD54F]':'bg-gray-600'}`}/><span className={i<=idx?'font-black uppercase text-sm':'text-gray-400 uppercase text-sm'}>{LABEL[s]}</span>{i<idx&&<CheckCircle2 size={16} className="text-[#FFD54F]"/>}</div>)}</div>
    {order.status==='searching'?<div className="mt-6 bg-white/10 rounded-[1.8rem] p-4">
     <p className="font-black uppercase italic tracking-tight">Want it faster?</p>
     <p className="text-gray-300 text-xs mt-1">Delivery is ₹{BASE_DELIVERY_FEE} minimum. Add a priority boost to attract a captain sooner — the full boost goes to your captain.</p>
     <p className="text-[#FFD54F] font-black text-xs uppercase tracking-widest mt-3">Delivery fee now ₹{orderFee(order)}{orderBoost(order)>0?` (₹${BASE_DELIVERY_FEE} + ₹${orderBoost(order)} boost)`:''}</p>
     <div className="flex flex-wrap gap-2 mt-3">{BOOST_OPTIONS.map(a=><button key={a} disabled={orderBoost(order)>=MAX_BOOST} onClick={()=>addBoost(a)} className="bg-[#FFD54F] text-black px-4 py-2 rounded-full font-black text-xs disabled:opacity-40">+₹{a}</button>)}</div>
     {orderBoost(order)>=MAX_BOOST&&<p className="text-gray-300 text-xs mt-2">Maximum boost applied.</p>}
    </div>:orderBoost(order)>0&&<p className="mt-6 inline-block bg-[#FFD54F] text-black px-4 py-2 rounded-full font-black text-xs uppercase">Priority boost +₹{orderBoost(order)} applied</p>}
    <button onClick={()=>router.push('/captain')} className="mt-6 bg-red-600 text-white px-6 py-3 rounded-[1.5rem] font-black text-xs tracking-tight">VIEW CAPTAIN SIDE</button>
   </motion.div>
   <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-white text-gray-900 rounded-[2.5rem] p-6 shadow-xl">
    <div className="flex items-center gap-2 mb-3 border-b pb-4 border-gray-200"><Receipt className="text-red-500" size={20}/><h2 className="font-black uppercase tracking-tight">Your Receipt</h2></div>
    <p className="text-sm text-gray-800 leading-6"><b>Cafe:</b> {order.venue}<br/><b>Customer:</b> {order.customer}{order.college?` (${order.college})`:''}{order.phone?` · ${order.phone}`:''}<br/><b>Drop:</b> {order.drop}<br/><b>Time:</b> {order.at}{order.paymentMethod&&<><br/><b>Payment:</b> {order.paymentMethod} — {order.paymentStatus}</>}{order.paymentId&&<><br/><b>Payment ID:</b> {order.paymentId}</>}</p>
    <div className="border-t border-dashed border-gray-300 my-4"/>{order.items.map((i,x)=><p key={x} className="flex justify-between text-sm py-1 text-gray-900"><span className="font-bold uppercase">{i.name} x{i.qty}</span><span>₹{i.price*i.qty}</span></p>)}
    <div className="border-t border-dashed border-gray-300 my-4"/>
    <p className="flex justify-between text-sm text-gray-700"><span>Subtotal</span><span>₹{order.subtotal}</span></p>
    <p className="flex justify-between text-sm text-gray-700"><span>Delivery fee (minimum)</span><span>₹{BASE_DELIVERY_FEE}</span></p>
    {orderBoost(order)>0&&<p className="flex justify-between text-sm font-bold text-red-600"><span>Priority boost</span><span>+₹{orderBoost(order)}</span></p>}
    {Number(order.boostDue)>0&&<p className="text-xs text-gray-600 mt-1">Boost of ₹{order.boostDue} was added after payment — please pay it to your captain on delivery.</p>}
    <p className="flex justify-between font-black text-xl italic mt-2 text-gray-900"><span>TOTAL</span><span>₹{order.total}</span></p>
    <button onClick={()=>window.print()} className="mt-5 w-full bg-black text-white py-4 rounded-[1.8rem] font-black text-sm">PRINT / SAVE RECEIPT</button>
    <p className="flex gap-2 text-xs text-gray-600 mt-4"><Info size={14}/> Meet delivery captain at the desired location.</p>
   </motion.div>
  </main></div>}
