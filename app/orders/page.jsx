"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bike, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { BackButton, LogoutButton, SettingsButton } from "../components/NavButtons";
import { getOrders, stageLabel, formatStepTime, ORDER_STAGES } from "../../lib/orders";
import { getProfile } from "../../lib/profile";

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const profile = typeof window !== "undefined" ? getProfile() : null;
  const college = profile?.college || "home";

  useEffect(() => {
    const load = () =>
      setOrders(getOrders().filter((o) => !o.sample).slice().reverse());
    load();
    const t = setInterval(load, 1500);
    const onStorage = (e) => { if (e.key === "cd_orders") load(); };
    window.addEventListener("storage", onStorage);
    return () => { clearInterval(t); window.removeEventListener("storage", onStorage); };
  }, []);

  const openReceipt = (id) => {
    localStorage.setItem("cd_active", id);
    router.push("/receipt");
  };

  return (
    <div className="min-h-screen bg-[#FFD54F] font-sans">
      <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
        <BackButton fallback={`/${college}`} />
        <div className="min-w-0 flex-1 text-center">
          <h1 className="font-black text-2xl sm:text-3xl uppercase italic tracking-tighter leading-tight text-gray-900">MY ORDERS</h1>
          <p className="text-red-500 font-bold text-xs tracking-widest">LIVE ORDER STATUS</p>
        </div>
        <span className="flex shrink-0 gap-1.5 sm:gap-2"><SettingsButton /><LogoutButton /></span>
      </header>
      <main className="px-3 sm:px-4 pb-10 max-w-4xl mx-auto">
        <div className="flex flex-wrap gap-2 mb-4">
          <button onClick={() => router.push(`/${college}`)} className="bg-red-600 text-white px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase shadow-lg">Place another order</button>
          <button onClick={() => router.push("/home")} className="bg-black text-white px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase shadow-lg">Change college</button>
        </div>
        {orders.length === 0 && (
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl text-center">
            <p className="font-black uppercase italic tracking-tight text-gray-900">No orders yet</p>
            <p className="text-gray-500 text-xs font-semibold mt-1">When you place an order, its live status will appear here.</p>
            <button onClick={() => router.push(`/${college}`)} className="mt-5 bg-red-600 text-white px-8 py-4 rounded-[1.8rem] font-black text-sm uppercase">Order food</button>
          </div>
        )}
        <div className="grid gap-4">
          {orders.map((o) => {
            const idx = ORDER_STAGES.indexOf(o.status);
            const stepTime = formatStepTime(o.statusAt?.[o.status]);
            return (
              <motion.div key={o.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <b className="font-black italic text-gray-900">#{o.id}</b>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${o.status === "delivered" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-gray-900"}`}>{stageLabel(o)}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-4" aria-label={`Step ${idx + 1} of ${ORDER_STAGES.length}`}>
                  {ORDER_STAGES.map((s, i) => (
                    <span key={s} className={`h-2 flex-1 rounded-full ${i <= idx ? "bg-red-600" : "bg-gray-200"}`} />
                  ))}
                </div>
                <p className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wide">
                  Step {idx + 1} of {ORDER_STAGES.length}{stepTime ? ` · since ${stepTime}` : ""}{o.captain ? ` · Captain: ${o.captain}` : ""}
                </p>
                <p className="text-sm mt-3 text-gray-900">
                  <Bike className="inline text-red-500" size={16} /> <b>Pickup:</b> {o.venue}<br />
                  <MapPin className="inline text-red-500" size={16} /> <b>Drop:</b> {o.drop}<br />
                  <b>Items:</b> {o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}<br />
                  <b>Total:</b> ₹{o.total} · {o.at}
                </p>
                <button onClick={() => openReceipt(o.id)} className="mt-4 bg-black text-white px-5 py-3 rounded-[1.5rem] font-black text-xs uppercase">Track order</button>
              </motion.div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
