"use client"

import { motion } from "framer-motion"
import { Info, MapPin, User } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { BackButton, LogoutButton, SettingsButton } from "../components/NavButtons"
import { collegeName, getProfile, isProfileComplete } from "../../lib/profile"

const DROP_SPOTS = ["Hostel", "Academic Block", "Library", "Main Gate", "Canteen", "Sports Ground"]

export default function DetailsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [spot, setSpot] = useState("")
  const [drop, setDrop] = useState("")
  const [landmark, setLandmark] = useState("")
  const [backTo, setBackTo] = useState("/home")

  useEffect(() => {
    const saved = getProfile()
    if (!isProfileComplete(saved)) {
      router.replace("/settings?setup=1")
      return
    }
    setProfile(saved)
    const c = localStorage.getItem("campus_college")
    const v = localStorage.getItem("campus_venue_id")
    if (c && v) setBackTo(`/${c}/${v}`)
    // Prefill the last drop location — one tap to keep, easy to change.
    try {
      const last = JSON.parse(localStorage.getItem("delivery_details") || "{}")
      if (last.drop) setDrop(last.drop)
      else if (last.address) setDrop(last.address)
      if (last.landmark) setLandmark(last.landmark)
    } catch {}
  }, [router])

  const chooseSpot = (value) => {
    setSpot(value)
    setDrop((current) => {
      const detail = current.includes("—") ? current.split("—")[1].trim() : ""
      return detail ? `${value} — ${detail}` : value
    })
  }

  const dropValid = drop.trim().length >= 10 && /[A-Za-z]/.test(drop)

  const handleContinue = () => {
    if (!dropValid) return
    localStorage.setItem(
      "delivery_details",
      JSON.stringify({ drop: drop.trim(), landmark: landmark.trim() })
    )
    router.push("/cart")
  }

  const inputClass =
    "w-full rounded-2xl border px-4 py-3 text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-yellow-400"

  return (
    <div className="min-h-screen bg-[#FFD54F] font-sans">
      <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
        <BackButton fallback={backTo} />
        <h1 className="min-w-0 flex-1 text-center font-black text-lg sm:text-2xl uppercase text-[#774f14] leading-tight italic tracking-tighter">
          Drop Location
        </h1>
        <span className="flex shrink-0 gap-1.5 sm:gap-2"><SettingsButton /><LogoutButton /></span>
      </header>

      <main className="px-3 sm:px-4 pb-10 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-xl rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl border border-white"
        >
          {profile && (
            <div className="flex items-center justify-between gap-3 bg-gray-50 rounded-2xl px-4 py-3 mb-6">
              <div className="flex items-center gap-3 min-w-0">
                <User className="text-red-500 shrink-0" size={20} />
                <div className="min-w-0">
                  <p className="font-black uppercase tracking-tight text-gray-900 truncate">
                    {profile.name}
                  </p>
                  <p className="text-xs font-bold text-gray-500">
                    {collegeName(profile.college)} · {profile.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/settings")}
                className="shrink-0 text-[11px] font-black uppercase tracking-widest text-red-600 underline"
              >
                Edit
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 mb-2">
            <MapPin className="text-red-500" size={20} />
            <h2 className="font-black uppercase tracking-tight text-gray-900">
              Where should we drop it?
            </h2>
          </div>
          <p className="text-xs font-semibold text-gray-500 mb-4">
            Students keep moving around campus, so pick your spot for this
            order only.
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {DROP_SPOTS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => chooseSpot(value)}
                className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-tight border-2 transition ${
                  spot === value
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-gray-50 border-transparent text-gray-600 hover:border-red-300"
                }`}
              >
                {value}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div>
              <input
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                placeholder="Drop location — e.g. Hostel Block C, Room 214"
                aria-invalid={drop.trim() !== "" && !dropValid}
                className={inputClass}
              />
              {drop.trim() !== "" && !dropValid && (
                <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-red-600">
                  Please enter a fuller drop location (at least 10
                  characters), e.g. Hostel Block C, Room 214.
                </p>
              )}
            </div>
            <input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Nearby landmark (optional)"
              className={inputClass}
            />
          </div>

          <div className="flex items-start gap-2 mt-5 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-md">
            <Info size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wide">
              Meet the delivery captain at the drop location
            </p>
          </div>

          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleContinue}
              disabled={!dropValid}
              className="w-full max-w-sm mt-6 py-3 rounded-[2.5rem] bg-black text-white font-black text-lg shadow-2xl disabled:opacity-40"
            >
              CONTINUE →
            </motion.button>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
