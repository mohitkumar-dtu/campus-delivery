"use client";

import { Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Info, MapPin, Phone, School, Trash2, User } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { BackButton, LogoutButton } from "../components/NavButtons";
import {
  COLLEGES,
  destinationFor,
  getProfile,
  isProfileComplete,
  saveProfile,
} from "../../lib/profile";
import { getSession } from "../../lib/auth";

function SettingsForm() {
  const router = useRouter();
  const params = useSearchParams();
  const isSetup = params.get("setup") === "1";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [saved, setSaved] = useState(false);
  const [hadProfile, setHadProfile] = useState(false);

  useEffect(() => {
    const profile = getProfile();
    const session = getSession();
    if (session?.phone) setPhone(session.phone);
    if (profile) {
      setHadProfile(isProfileComplete(profile));
      setName(profile.name || "");
      if (!session?.phone) setPhone(profile.phone || "");
      setCollege(profile.college || "");
    }
  }, []);

  const phoneDigits = phone.replace(/\D/g, "").slice(-10);
  const valid =
    name.trim().length >= 2 && /^[6-9]\d{9}$/.test(phoneDigits) && college;

  const handleSave = () => {
    if (!valid) return;
    const previous = getProfile();
    const profile = saveProfile({ name, phone: phoneDigits, college });
    // A different college means the old cart/venue no longer apply.
    if (previous?.college && previous.college !== college) {
      ["campus_cart", "campus_total", "campus_venue", "campus_venue_id"].forEach(
        (k) => localStorage.removeItem(k)
      );
    }
    if (isSetup || !hadProfile) {
      const role = getSession()?.role || localStorage.getItem("cd_role") || "customer";
      router.replace(destinationFor(role, profile));
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const removeProfile = () => {
    localStorage.removeItem("cd_profile");
    setName("");
    setPhone("");
    setCollege("");
    setHadProfile(false);
  };

  const inputClass =
    "w-full rounded-2xl border px-4 py-3 text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-yellow-400";

  return (
    <div className="min-h-screen bg-[#FFD54F] font-sans">
      <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
        <BackButton fallback={isSetup ? "/" : "/home"} />
        <h1 className="min-w-0 flex-1 text-center font-black text-lg sm:text-2xl uppercase text-[#774f14] leading-tight italic tracking-tighter">
          {isSetup ? "Your Profile" : "Settings"}
        </h1>
        <LogoutButton />
      </header>

      <main className="px-3 sm:px-4 pb-10 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-xl rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl border border-white"
        >
          <div className="flex items-center gap-2 mb-2">
            <User className="text-red-500" size={20} />
            <h2 className="font-black uppercase tracking-tight text-gray-900">
              {isSetup ? "Set up once, order faster" : "Profile details"}
            </h2>
          </div>
          {isSetup && (
            <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-xs font-black uppercase tracking-wide text-red-700">
              Complete your profile to continue.
            </p>
          )}
          <p className="text-xs font-semibold text-gray-500 mb-6">
            Your name, phone and college stay saved. On every order you will
            only choose where to drop the food.
          </p>

          <div className="space-y-4">
            <label className="block">
              <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-500 mb-2">
                <User size={14} className="text-red-500" /> Full name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                autoComplete="name"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-500 mb-2">
                <Phone size={14} className="text-red-500" /> Phone number
              </span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                inputMode="tel"
                autoComplete="tel"
                className={inputClass}
              />
              {phone && !/^[6-9]\d{9}$/.test(phoneDigits) && (
                <span className="block mt-2 text-[11px] font-bold text-red-600 uppercase tracking-wide">
                  Enter a valid 10-digit mobile number
                </span>
              )}
            </label>

            <div>
              <span className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-gray-500 mb-2">
                <School size={14} className="text-red-500" /> Your college
              </span>
              <div className="grid grid-cols-2 gap-3">
                {COLLEGES.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCollege(c.slug)}
                    className={`rounded-2xl border-4 p-4 text-left transition ${
                      college === c.slug
                        ? "border-red-500 bg-red-50"
                        : "border-transparent bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <span className="block font-black uppercase italic text-gray-900">
                      {c.name}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold text-gray-400 mt-1">
                      <MapPin size={12} /> {c.location}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 mt-5 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-md">
            <Info size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] font-bold text-gray-700 uppercase tracking-wide">
              Change your college or details here anytime in Settings
            </p>
          </div>

          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              disabled={!valid}
              className="w-full max-w-sm mt-6 py-3 rounded-[2.5rem] bg-black text-white font-black text-lg shadow-2xl disabled:opacity-40"
            >
              {saved ? "SAVED ✓" : isSetup ? "SAVE & CONTINUE →" : "SAVE CHANGES"}
            </motion.button>
          </div>

          {hadProfile && !isSetup && (
            <button
              type="button"
              onClick={removeProfile}
              className="mt-6 mx-auto flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-red-600"
            >
              <Trash2 size={14} /> Remove saved profile
            </button>
          )}
        </motion.div>
      </main>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsForm />
    </Suspense>
  );
}
