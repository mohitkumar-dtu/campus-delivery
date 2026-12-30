"use client"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, Bike, ShoppingBag } from "lucide-react"
import HomeLoader from "./components/home-loader"
import SignInButton from "./components/Signbtn"
import { saveDemoSession } from "../lib/auth"
import { saveDemoProfile } from "../lib/profile"

export default function Home() {
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1100)
    return () => clearTimeout(timer)
  }, [])

  const startDemo = (demoRole) => {
    saveDemoSession(demoRole)
    saveDemoProfile()
    window.location.href = demoRole === "partner" ? "/captain" : "/home"
  }

  return (
  <>
  {loading && <HomeLoader />}
  <div className="min-h-screen bg-gradient-to-br from-yellow-100 to-yellow-400 flex items-center justify-center px-4">

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-6xl bg-white/60 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2"
    >

      {/* 🟡 LEFT SIDE — BRAND / BANNER */}
      <motion.div
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-yellow-300 to-yellow-400 p-8 flex flex-col justify-center items-center text-center"
      >
        <img
          src="/images/banner.png"
          alt="Campus Delivery"
          className="w-64 lg:w-72 rounded-2xl shadow-lg"
        />

        <h1 className="mt-6 text-2xl lg:text-3xl font-extrabold text-gray-900">
          Campus #1 Delivery Website
        </h1>

        <p className="mt-2 text-gray-800 text-sm max-w-sm">
          Fast, reliable delivery right inside your campus.
          One number. One OTP. Done.
        </p>

        {/* subtle decorative bar */}
        <div className="mt-6 w-16 h-1 rounded-full bg-red-500" />
      </motion.div>

      {/* ⚪ RIGHT SIDE — LOGIN FORM */}
      <motion.div
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="p-8 flex flex-col justify-center"
      >
        <div className="space-y-5 max-w-sm mx-auto w-full">
          <div className="text-center">
            <h2 className="text-2xl font-black italic uppercase tracking-tight text-gray-900">
              Login / Sign up
            </h2>
            <p className="text-xs font-bold uppercase tracking-widest text-red-600 mt-1">
              Choose how you want to continue
            </p>
          </div>

          <div className="space-y-3">
            <div className={`w-full rounded-[1.75rem] border-4 bg-white shadow-lg transition ${role === "customer" ? "border-red-500" : "border-transparent hover:border-red-500"}`}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole(role === "customer" ? null : "customer")}
              aria-expanded={role === "customer"}
              className="w-full flex items-center gap-4 p-4 text-left"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-yellow-400 text-gray-900">
                <ShoppingBag size={28} strokeWidth={2.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-black uppercase italic leading-tight text-gray-900">
                  Login as Customer
                </span>
                <span className="mt-1 block text-xs font-semibold text-gray-500">
                  Order food from cafes inside your college
                </span>
              </span>
              <ArrowRight className={`shrink-0 text-red-600 transition-transform ${role === "customer" ? "rotate-90" : ""}`} size={24} strokeWidth={3} />
            </motion.button>
            {role === "customer" && (
              <div className="px-4 pb-5 pt-1 text-center">
                <p className="text-xs font-semibold text-gray-500 mb-3">
                  Verify your phone number to continue as a customer.
                </p>
                <div className="flex justify-center"><SignInButton role="customer" /></div>
              </div>
            )}
            </div>

            <div className={`w-full rounded-[1.75rem] border-4 bg-gray-900 shadow-lg transition ${role === "partner" ? "border-red-500" : "border-transparent hover:border-red-500"}`}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole(role === "partner" ? null : "partner")}
              aria-expanded={role === "partner"}
              className="w-full flex items-center gap-4 p-4 text-left"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white">
                <Bike size={30} strokeWidth={2.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-black uppercase italic leading-tight text-white">
                  Login as Delivery Partner
                </span>
                <span className="mt-1 block text-xs font-semibold text-gray-300">
                  Deliver orders on campus and earn per delivery
                </span>
              </span>
              <ArrowRight className={`shrink-0 text-yellow-400 transition-transform ${role === "partner" ? "rotate-90" : ""}`} size={24} strokeWidth={3} />
            </motion.button>
            {role === "partner" && (
              <div className="px-4 pb-5 pt-1 text-center">
                <p className="text-xs font-semibold text-gray-300 mb-3">
                  Verify your phone number to continue as a delivery partner.
                </p>
                <div className="flex justify-center"><SignInButton role="partner" /></div>
              </div>
            )}
            </div>
          </div>

          <div className="text-center pt-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
              Just exploring? No OTP needed
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => startDemo("customer")}
                className="rounded-full bg-yellow-400 px-5 py-3 text-xs font-black uppercase italic tracking-tight text-gray-900 shadow-lg transition hover:bg-yellow-300"
              >
                Try Demo as Customer
              </button>
              <button
                type="button"
                onClick={() => startDemo("partner")}
                className="rounded-full bg-gray-900 px-5 py-3 text-xs font-black uppercase italic tracking-tight text-white shadow-lg transition hover:bg-gray-800"
              >
                Try Demo as Delivery Partner
              </button>
            </div>
            <p className="mt-2 text-[11px] font-semibold text-gray-500">
              Demo mode uses sample data on this device only. No real orders or payments.
            </p>
          </div>

        </div>
      </motion.div>

    </motion.div>

  </div>
  
  </>
)
}
