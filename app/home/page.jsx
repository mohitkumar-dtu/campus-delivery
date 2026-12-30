"use client";
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { University, School, GraduationCap, MapPin, ArrowRight, Check } from 'lucide-react';
import { BackButton, LogoutButton, OrdersButton, SettingsButton } from '../components/NavButtons';
import { COLLEGES, getProfile, saveProfile } from '../../lib/profile';

export default function SelectCollege() {
    const router = useRouter();
    const [selected, setSelected] = useState(null);
    const [isExiting, setIsExiting] = useState(false);

    useEffect(() => {
        const profile = getProfile();
        const saved = COLLEGES.findIndex((c) => c.slug === profile?.college);
        if (saved >= 0) setSelected(saved + 1);
    }, []);

    const colleges = [
        { id: 1, name: "DTU", location: "Main Campus", icon: <School className="w-8 h-8" /> },
        { id: 2, name: "IGDTUW", location: "Kashmere Gate", icon: <University className="w-8 h-8" /> },
        { id: 3, name: "IIITD", location: "Okhla, Delhi", icon: <GraduationCap className="w-8 h-8" /> },
        { id: 4, name: "NSUT", location: "Dwarka", icon: <MapPin className="w-8 h-8" /> },
    ];

    const [confirmChange, setConfirmChange] = useState(null);
    const goToCollege = (slug, save) => {
        const profile = getProfile();
        if (save && profile?.name && profile?.phone) {
            saveProfile({ name: profile.name, phone: profile.phone, college: slug });
        }
        router.push(`/${slug}`);
    };
    const handleContinue = () => {
        if (!selected) return;
        const selectedCollege = colleges.find(c => c.id === selected);
        const slug = selectedCollege.name.toLowerCase();
        const saved = getProfile()?.college;
        if (saved && saved !== slug) {
            setConfirmChange({ slug, name: selectedCollege.name, savedName: (COLLEGES.find(c => c.slug === saved)?.name || saved.toUpperCase()) });
            return;
        }
        goToCollege(slug, true);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFD54F] overflow-hidden relative font-sans p-4">

            {/* --- FLOATING BUBBLE BACKGROUND --- */}
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(12)].map((_, i) => (
                    <motion.div
                        key={i}
                        initial={{ y: "120vh", x: Math.random() * 100 + "vw" }}
                        animate={{
                            y: "-20vh",
                            x: [null, (Math.random() - 0.5) * 200 + "px"] // S-Curve drifting
                        }}
                        transition={{
                            duration: 10 + Math.random() * 10,
                            repeat: Infinity,
                            ease: "linear",
                            delay: i * 0.8
                        }}
                        className="absolute opacity-30"
                    >
                        <div className="w-12 h-12 bg-white rounded-full blur-sm shadow-xl flex items-center justify-center">
                            <University size={20} className="text-orange-500" />
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {!isExiting && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, y: -50, filter: "blur(10px)" }}
                        className="w-full max-w-3xl bg-white/90 backdrop-blur-xl rounded-[2rem] sm:rounded-[3rem] shadow-[0_40px_80px_rgba(0,0,0,0.15)] p-4 sm:p-8 z-10 border border-white"
                    >
                        <div className="flex items-center justify-between mb-6"><BackButton fallback="/" /><span className="flex shrink-0 gap-1.5 sm:gap-2"><OrdersButton /><SettingsButton /><LogoutButton /></span></div>
                        <div className="text-center mb-10">
                            <span className="bg-orange-100 text-orange-600 inline-block max-w-full px-4 py-1 rounded-full text-2xl sm:text-3xl font-black tracking-widest uppercase">
                                SELECT COLLEGE
                            </span>
                            {/* <h1 className="text-4xl font-black text-gray-900 mt-4 italic">SELECT COLLEGE</h1> */}
                            <p className="text-gray-500 font-medium mt-2">Your saved college is selected. Change it here or in Settings.</p>
                        </div>

                        {/* COLLEGE GRID */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                            {colleges.map((college) => (
                                <motion.button
                                    key={college.id}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setSelected(college.id)}
                                    className={`relative p-2 md:p-4 rounded-3xl text-left transition-all border-4 ${selected === college.id
                                            ? 'border-red-500 bg-red-50 ring-4 ring-red-100'
                                            : 'border-transparent bg-gray-50 hover:bg-gray-100'
                                        }`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${selected === college.id ? 'bg-red-500 text-white' : 'bg-white text-gray-400'
                                        }`}>
                                        {college.icon}
                                    </div>

                                    <h3 className="font-black text-gray-900 text-lg uppercase leading-tight">
                                        {college.name}
                                    </h3>
                                    <p className="text-gray-400 text-sm font-bold flex items-center gap-1 mt-1">
                                        <MapPin size={12} /> {college.location}
                                    </p>

                                    {selected === college.id && (
                                        <div className="absolute top-4 right-4 bg-red-500 text-white rounded-full p-1">
                                            <Check size={16} strokeWidth={4} />
                                        </div>
                                    )}
                                </motion.button>
                            ))}
                        </div>

                        {/* CONTINUE BUTTON */}
                        <motion.button
                            disabled={!selected}
                            onClick={handleContinue}
                            whileHover={selected ? { scale: 1.02, backgroundColor: '#dc2626' } : {}}
                            whileTap={selected ? { scale: 0.98 } : {}}
                            className={`w-full py-4 rounded-[2rem] font-black text-base sm:text-xl flex items-center justify-center gap-3 transition-all shadow-2xl ${selected
                                    ? 'bg-red-600 text-white shadow-red-200 cursor-pointer'
                                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                }`}
                        >
                            FINALIZE SELECTION <ArrowRight size={24} />
                        </motion.button>

                        {confirmChange && (
                            <div className="mt-4 rounded-3xl bg-red-50 border-2 border-red-200 p-4 text-center">
                                <p className="font-black text-gray-900 uppercase tracking-tight">Change your saved college?</p>
                                <p className="text-gray-600 text-sm font-medium mt-1">Your saved college is {confirmChange.savedName}. You selected {confirmChange.name}. Browse {confirmChange.name} without changing your saved college, or make {confirmChange.name} your saved college.</p>
                                <div className="flex flex-wrap justify-center gap-2 mt-3">
                                    <button onClick={() => goToCollege(confirmChange.slug, false)} className="bg-black text-white px-4 py-2 rounded-full font-black text-xs uppercase">Just browse {confirmChange.name}</button>
                                    <button onClick={() => goToCollege(confirmChange.slug, true)} className="bg-red-600 text-white px-4 py-2 rounded-full font-black text-xs uppercase">Save {confirmChange.name} as my college</button>
                                    <button onClick={() => { const savedIdx = COLLEGES.findIndex((c) => c.slug === getProfile()?.college); if (savedIdx >= 0) setSelected(savedIdx + 1); setConfirmChange(null); }} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-full font-black text-xs uppercase">Cancel</button>
                                </div>
                            </div>
                        )}
                        <p className="text-center text-gray-400 text-[10px] font-bold mt-2 tracking-widest uppercase">
                            Not seeing your college? <span className="text-red-500 underline cursor-pointer">Contact Support</span>
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}