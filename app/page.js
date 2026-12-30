"use client"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { ArrowRight, Bike, ShoppingBag } from "lucide-react"
import HomeLoader from "./components/home-loader"
import SignInButton from "./components/Signbtn"
import { destinationFor, getProfile, isProfileComplete } from "../lib/profile"

export default function Home() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [role, setRole] = useState("customer")

  const loginAs = (selectedRole) => {
    setRole(selectedRole)
    localStorage.setItem("cd_role", selectedRole)
    // First login only: save name, phone and college once in the profile.
    // After that, login goes straight to the saved college / captain side.
    const profile = getProfile()
    router.push(
      isProfileComplete(profile)
        ? destinationFor(selectedRole, profile)
        : "/settings?setup=1"
    )
  }

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3600)
    return () => clearTimeout(timer)
  }, [])

  if (loading) return <HomeLoader />

  return (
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
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => loginAs("customer")}
              onMouseEnter={() => setRole("customer")}
              onFocus={() => setRole("customer")}
              className="w-full flex items-center gap-4 rounded-[1.75rem] border-4 border-transparent bg-white p-4 text-left shadow-lg transition hover:border-red-500 hover:bg-red-50"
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
              <ArrowRight className="shrink-0 text-red-600" size={24} strokeWidth={3} />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => loginAs("partner")}
              onMouseEnter={() => setRole("partner")}
              onFocus={() => setRole("partner")}
              className="w-full flex items-center gap-4 rounded-[1.75rem] border-4 border-transparent bg-gray-900 p-4 text-left shadow-lg transition hover:border-red-500"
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
              <ArrowRight className="shrink-0 text-yellow-400" size={24} strokeWidth={3} />
            </motion.button>
          </div>

          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-300" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
              Or verify with phone
            </span>
            <span className="h-px flex-1 bg-gray-300" />
          </div>

          <div className="flex justify-center">
            <SignInButton role={role} />
          </div>
          <p className="text-center text-xs font-semibold text-gray-500">
            We will verify you with an OTP.
          </p>
        </div>
      </motion.div>

    </motion.div>

  </div>
  
)

}
