"use client";
import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
import {Receipt,Info,Bike,MapPin,CheckCircle2,Clock} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {BackButton,LogoutButton,OrdersButton,SettingsButton} from '../components/NavButtons';
import {BASE_DELIVERY_FEE,BOOST_OPTIONS,MAX_BOOST,orderBoost,orderFee} from '../../lib/delivery';
import {getSession} from '../../lib/auth';
import {getOrders,saveOrders,stageLabel,STEP_TEXT,ORDER_STAGES,formatStepTime} from '../../lib/orders';
import {getProfile} from '../../lib/profile';
export default function ReceiptPage(){
 const router=useRouter();const [order,setOrder]=useState(null);const [captainPrompt,setCaptainPrompt]=useState(false);
 const college=getProfile()?.college||'home';
 const viewCaptainSide=()=>{if(getSession()?.role==='partner'){router.push('/captain')}else{setCaptainPrompt(true)}};
 // Open the captain side in a NEW tab: sessions are per tab, so this
 // customer tab keeps tracking while the other tab is the partner.
 const openCaptainTab=()=>{window.open('/?role=partner&switch=1','_blank')};
 useEffect(()=>{const load=()=>{const orders=getOrders().filter(o=>!o.sample);const id=localStorage.getItem('cd_active');setOrder(orders.find(o=>o.id===id)||orders[orders.length-1]||null)};load();const t=setInterval(load,1500);const onStorage=e=>{if(e.key==='cd_orders')load()};window.addEventListener('storage',onStorage);return()=>{clearInterval(t);window.removeEventListener('storage',onStorage)}},[]);
 // Status is driven only by captain actions on /captain; this page
 // re-reads the stored order (poll + storage event) so it updates
 // live when the captain acts in the other tab.
 const addBoost=(amount)=>{const orders=getOrders();const cur=orders.find(o=>o.id===order.id);if(!cur||cur.status!=='searching')return;const add=Math.min(amount,MAX_BOOST-orderBoost(cur));if(add<=0)return;cur.boost=orderBoost(cur)+add;cur.baseFee=BASE_DELIVERY_FEE;cur.fee=BASE_DELIVERY_FEE+cur.boost;cur.total=(Number(cur.subtotal)||0)+cur.fee;if(String(cur.paymentMethod||'').startsWith('Razorpay'))cur.boostDue=(Number(cur.boostDue)||0)+add;saveOrders(orders);setOrder({...cur})};
 const navRow=<div className="flex flex-wrap gap-2 mb-4 max-w-6xl mx-auto px-3 sm:px-4">
   <button onClick={()=>router.push(`/${college}`)} className="bg-red-600 text-white px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase shadow-lg">Place another order</button>
   <button onClick={()=>router.push('/orders')} className="bg-black text-white px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase shadow-lg">My Orders</button>
   <button onClick={()=>router.push('/home')} className="bg-white text-black px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase shadow-lg">Home</button>
 </div>;
 if(!order)return <div className="min-h-screen bg-[#FFD54F] font-sans flex items-center justify-center p-4"><div className="w-full max-w-md bg-white text-gray-900 rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-8 shadow-xl text-center"><h1 className="font-black text-2xl sm:text-3xl uppercase italic tracking-tighter leading-tight text-gray-900">RECEIPT</h1><p className="text-red-500 font-bold text-xs tracking-widest mt-1">NO ORDER YET</p><button onClick={()=>router.push(`/${college}`)} className="mt-6 bg-red-600 text-white px-8 py-4 rounded-[1.8rem] font-black text-sm">PLACE AN ORDER</button><button onClick={()=>router.push('/orders')} className="mt-3 block mx-auto bg-black text-white px-8 py-4 rounded-[1.8rem] font-black text-sm">MY ORDERS</button></div></div>;
 const idx=ORDER_STAGES.indexOf(order.status);
 return <div className="min-h-screen bg-[#FFD54F] font-sans">
  <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
   <BackButton fallback="/orders"/>
   <div className="min-w-0 flex-1 text-center"><h1 className="font-black text-2xl sm:text-3xl uppercase italic tracking-tighter leading-tight text-gray-900">RECEIPT</h1><p className="text-red-500 font-bold text-xs tracking-widest">ORDER #{order.id}</p></div><span className="flex shrink-0 gap-1.5 sm:gap-2"><OrdersButton/><SettingsButton/><LogoutButton/></span></header>
  {navRow}
  <main className="px-3 sm:px-4 pb-10 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-6xl mx-auto">
   <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-black text-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl">
    {order.status==='searching'&&<div className="w-16 h-16 rounded-full border-4 border-[#FFD54F] animate-ping mb-4"/>}
    <Bike className="text-[#FFD54F]" size={32}/>
    <h2 className="font-black text-2xl uppercase italic tracking-tighter mt-2">{stageLabel(order)}</h2>
    <p className="text-gray-300 text-sm mt-1">{order.captain?`Captain: ${order.captain}`:'Request sent to student captains nearby…'}{formatStepTime(order.statusAt?.[order.status])?` · since ${formatStepTime(order.statusAt[order.status])}`:''}</p>
    <div className="mt-6 space-y-4">{STEP_TEXT.map((step,i)=>{const done=i<idx;const current=i===idx;const time=formatStepTime(order.statusAt?.[step.status]);return <div key={step.status} className="flex items-start gap-3">
      <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full flex items-center justify-center ${done||current?'bg-[#FFD54F]':'bg-gray-600'} ${current?'ring-4 ring-[#FFD54F]/40 animate-pulse':''}`}>{done&&<CheckCircle2 size={14} className="text-black"/>}</span>
      <span className="min-w-0 flex-1">
        <span className={`block uppercase text-sm ${current?'font-black text-[#FFD54F]':done?'font-black':'text-gray-500 font-bold'}`}>{step.title}{step.status==='assigned'&&order.captain?` — ${order.captain}`:''}</span>
        <span className={`block text-xs mt-0.5 ${current?'text-gray-200':'text-gray-500'}`}>{step.detail}</span>
      </span>
      {time&&<span className="shrink-0 flex items-center gap-1 text-xs font-bold text-gray-300"><Clock size={12}/>{time}</span>}
    </div>})}</div>
    {order.status==='searching'?<div className="mt-6 bg-white/10 rounded-[1.8rem] p-4">
     <p className="font-black uppercase italic tracking-tight">Want it faster?</p>
     <p className="text-gray-300 text-xs mt-1">Delivery is ₹{BASE_DELIVERY_FEE}{' '}minimum. Add a priority boost to attract a captain sooner — the full boost goes to your captain.</p>
     <p className="text-[#FFD54F] font-black text-xs uppercase tracking-widest mt-3">Delivery fee now ₹{orderFee(order)}{orderBoost(order)>0?` (₹${BASE_DELIVERY_FEE} + ₹${orderBoost(order)} boost)`:''}</p>
     <div className="flex flex-wrap gap-2 mt-3">{BOOST_OPTIONS.map(a=><button key={a} disabled={orderBoost(order)>=MAX_BOOST} onClick={()=>addBoost(a)} className="bg-[#FFD54F] text-black px-4 py-2 rounded-full font-black text-xs disabled:opacity-40">+₹{a}</button>)}</div>
     {orderBoost(order)>=MAX_BOOST&&<p className="text-gray-300 text-xs mt-2">Maximum boost applied.</p>}
    </div>:orderBoost(order)>0&&<p className="mt-6 inline-block bg-[#FFD54F] text-black px-4 py-2 rounded-full font-black text-xs uppercase">Priority boost +₹{orderBoost(order)} applied</p>}
    <button onClick={viewCaptainSide} className="mt-6 bg-red-600 text-white max-w-full px-4 sm:px-6 py-3 rounded-[1.5rem] font-black text-xs tracking-tight">VIEW CAPTAIN SIDE</button>
    {captainPrompt&&<div className="mt-4 bg-white/10 rounded-[1.8rem] p-4"><p className="font-black uppercase italic tracking-tight">Delivery partner login needed</p><p className="text-gray-300 text-xs mt-1">You are logged in as a customer in this tab. Open the captain side in a new tab and log in as a delivery partner there — this tab will keep tracking your order live.</p><div className="flex flex-wrap gap-2 mt-3"><button onClick={openCaptainTab} className="bg-[#FFD54F] text-black px-4 py-2 rounded-full font-black text-xs">OPEN CAPTAIN SIDE IN NEW TAB</button><button onClick={()=>setCaptainPrompt(false)} className="bg-white/10 text-white px-4 py-2 rounded-full font-black text-xs">STAY AS CUSTOMER</button></div></div>}
   </motion.div>
   <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="bg-white text-gray-900 rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl">
    <div className="flex items-center gap-2 mb-3 border-b pb-4 border-gray-200"><Receipt className="text-red-500" size={20}/><h2 className="font-black uppercase tracking-tight">Your Receipt</h2></div>
    <p className="text-sm text-gray-800 leading-6"><b>Cafe:</b> {order.venue}<br/><b>Customer:</b> {order.customer}{order.college?` (${order.college})`:''}{order.phone?` · ${order.phone}`:''}<br/><b>Drop:</b> {order.drop}<br/><b>Time:</b> {order.at}{order.paymentMethod&&<><br/><b>Payment:</b> {order.paymentMethod} — {order.paymentStatus}</>}{order.paymentId&&<><br/><b>Payment ID:</b> {order.paymentId}</>}</p>
    <div className="border-t border-dashed border-gray-300 my-4"/>{order.items.map((i,x)=><p key={x} className="flex justify-between gap-3 text-sm py-1 text-gray-900"><span className="min-w-0 font-bold uppercase break-words">{i.name} x{i.qty}</span><span>₹{i.price*i.qty}</span></p>)}
    <div className="border-t border-dashed border-gray-300 my-4"/>
    <p className="flex justify-between text-sm text-gray-700"><span>Subtotal</span><span>₹{order.subtotal}</span></p>
    <p className="flex justify-between text-sm text-gray-700"><span>Delivery fee (minimum)</span><span>₹{BASE_DELIVERY_FEE}</span></p>
    {orderBoost(order)>0&&<p className="flex justify-between text-sm font-bold text-red-600"><span>Priority boost</span><span>+₹{orderBoost(order)}</span></p>}
    {Number(order.boostDue)>0&&<p className="text-xs text-gray-600 mt-1">Boost of ₹{order.boostDue} was added after payment — please pay it to your captain on delivery.</p>}
    <p className="flex justify-between font-black text-xl italic mt-2 text-gray-900"><span>TOTAL</span><span>₹{order.total}</span></p>
    <button onClick={()=>window.print()} className="mt-5 w-full bg-black text-white py-4 rounded-[1.8rem] font-black text-sm">PRINT / SAVE RECEIPT</button>
    <button onClick={()=>router.push(`/${college}`)} className="mt-3 w-full bg-red-600 text-white py-4 rounded-[1.8rem] font-black text-sm uppercase">Place another order</button>
    <p className="flex gap-2 text-xs text-gray-600 mt-4"><Info size={14}/> Meet delivery captain at the desired location.</p>
   </motion.div>
  </main></div>}
