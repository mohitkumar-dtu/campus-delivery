"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ArrowLeft, Utensils, Coffee, Info } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { BackButton, LogoutButton, OrdersButton, SettingsButton } from '../components/NavButtons';

export default function VenueSelection() {
    const params = useParams();
    const router = useRouter();
    const collegeName = params.college?.toUpperCase() || "CAMPUS";

    const [isExiting, setIsExiting] = useState(false);
    const KNOWN_COLLEGES = ['dtu', 'igdtuw', 'iiitd', 'nsut'];

    const COLLEGE_VENUES = {
        // Researched per campus (student reviews + official pages), not copied from DTU.
        // IGDTUW, Kashmere Gate: small campus - Tiwari Uncle canteen, Nescafe kiosk,
        // Mother Dairy outlet, tuck shops, and the adjacent AUD canteen students use.
        igdtuw: [
            { id: 'ig-tiwari', name: 'TIWARI UNCLE CANTEEN', type: 'Canteen', img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800' },
            { id: 'ig-nescafe', name: 'NESCAFE KIOSK', type: 'Coffee', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800' },
            { id: 'ig-motherdairy', name: 'MOTHER DAIRY', type: 'Dairy', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800' },
            { id: 'ig-tuckshop', name: 'TUCK SHOP', type: 'Snacks', img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800' },
            { id: 'ig-aud', name: 'AUD CANTEEN', type: 'Adjacent Campus', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800' },
        ],
        // IIIT Delhi, Okhla: official Facilities/Directory list Cafeteria-CCD (Academic
        // Block), Cafeteria/Juice Corner + Mother Dairy (Student Centre ground floor);
        // students report a 24x7 canteen and a Nescafe booth near the hostels.
        iiitd: [
            { id: 'iiit-24x7', name: '24X7 CANTEEN', type: 'Open All Night', img: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800' },
            { id: 'iiit-ccd', name: 'CAFETERIA - CCD', type: 'Academic Block', img: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800' },
            { id: 'iiit-nescafe', name: 'NESCAFE BOOTH', type: 'Near Hostels', img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800' },
            { id: 'iiit-motherdairy', name: 'MOTHER DAIRY SHOP', type: 'Student Centre', img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800' },
            { id: 'iiit-juice', name: 'JUICE SHOP', type: 'Student Centre', img: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800' },
        ],
        // NSUT, Dwarka: students name the SC (Student Canteen), Amul student canteen,
        // Mother Dairy, Nescafe outlet, Maggi Point and Juice Junction.
        nsut: [
            { id: 'nsut-sc', name: 'SC - STUDENT CANTEEN', type: 'Canteen', img: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800' },
            { id: 'nsut-amul', name: 'AMUL', type: 'Student Canteen', img: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=800' },
            { id: 'nsut-motherdairy', name: 'MOTHER DAIRY', type: 'Dairy', img: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=800' },
            { id: 'nsut-nescafe', name: 'NESCAFE', type: 'Coffee', img: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=801' },
            { id: 'nsut-maggipoint', name: 'MAGGI POINT', type: 'Snacks', img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800' },
            { id: 'nsut-juicejunction', name: 'JUICE JUNCTION', type: 'Drinks', img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800' },
        ],
    };
    COLLEGE_VENUES.iiit = COLLEGE_VENUES.iiitd;

    // Left hero panel: each college's OWN campus photo.
    // DTU: local campus photo. IGDTUW/IIITD/NSUT: Wikimedia Commons
    // photos of those campuses (IGIT Workshops, IIITD Campus 2024, Nsit01).
    const COLLEGE_HERO = {
        dtu: { photo: '/Places/DTU-OAT.png', badge: 'Premium Campus', tagline: 'Pick a spot, we will find you.' },
        igdtuw: { photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/IGIT_Workshops.png?width=1200', badge: 'Kashmere Gate Campus', tagline: 'Heritage campus, hot food at your door.' },
        iiitd: { photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/IIITD_Campus_2024.jpg?width=1200', badge: 'Okhla Campus', tagline: 'Tech campus, tasty breaks delivered.' },
        nsut: { photo: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nsit01.jpg?width=1200', badge: 'Dwarka Campus', tagline: 'Big campus, we bring the food to you.' },
    };
    const hero = COLLEGE_HERO[params.college] || COLLEGE_HERO.dtu;

    let venues = COLLEGE_VENUES[params.college] || []

    if (params.college === "dtu") {
        venues = [
            { id: 'canteen', name: 'CANTEEN', type: 'Canteen', img: '/Places/canteen.jpeg' },
            { id: 'bistro', name: 'BISTRO', type: 'Cafe', img: '/Places/bistro.jpeg' },
            { id: 'dominos', name: "DOMINO'S", type: 'Food Court', img: '/Places/dominos.jpeg' },
            { id: 'dazzledine', name: 'DAZZLEDINE', type: 'Canteen', img: '/Places/dazzledine.jpeg' },
            { id: 'hims', name: 'HIMS', type: 'Food Court', img: '/Places/hims.jpeg' },
            { id: 'deltech', name: 'DELTECH', type: 'Bakery', img: '/Places/deltech.jpeg' },
            { id: 'nescafe', name: 'NESCAFE', type: 'Coffee', img: '/Places/nescafe.jpeg' },
            { id: 'juice', name: 'JUICE CORNER', type: 'Drinks', img: '/Places/juicecorner.jpeg' },
            { id: 'reddy', name: 'REDDY', type: 'South Indian', img: '/Places/reddy.jpeg' },
            { id: 'cholekulche', name: 'CHOLE KULCHE', type: 'Street Food', img: '/Places/cholekulche.jpeg' },
            { id: 'rajsoin', name: 'RAJ SOIN', type: 'Canteen', img: '/Places/rajsoin.jpeg' },
        ]
    }

    const handleVenueSelect = (venueId) => {
        router.push(`/${params.college}/${venueId}`);
    };

    if (!KNOWN_COLLEGES.includes(params.college)) {
        return (
            <div className="min-h-screen bg-[#FFD54F] font-sans flex items-center justify-center p-6">
                <div className="bg-white rounded-[2.5rem] p-8 shadow-xl text-center max-w-md">
                    <h1 className="font-black text-3xl uppercase italic tracking-tighter leading-tight text-gray-900">Page not found</h1>
                    <p className="text-gray-500 text-sm font-semibold mt-2">This campus page does not exist. Pick your college to continue.</p>
                    <button onClick={() => router.push('/home')} className="mt-6 bg-red-600 text-white px-8 py-4 rounded-[1.8rem] font-black text-sm uppercase">Choose college</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#FFD54F] overflow-hidden font-sans">

            {/* --- LEFT SIDE: COLLEGE VIBE --- */}
            <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="hidden md:flex md:w-1/2 relative bg-black items-center justify-center p-12 overflow-hidden"
            >
                {/* College Image with Overlay */}
                <div
                    className="absolute inset-0 opacity-60 bg-cover bg-center bg-no-repeat transition-transform duration-[10s] hover:scale-110"
                    style={{ backgroundImage: `url('${hero.photo}')`, backgroundSize: 'cover', backgroundPosition: 'center' }} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

                <div className="relative z-10 text-white">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <span className="bg-red-600 px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase">{hero.badge}</span>
                        <h1 className="text-7xl font-black italic mt-4 tracking-tighter">{collegeName}</h1>
                        <p className="text-xl font-medium text-gray-300 mt-2">{hero.tagline}</p>
                    </motion.div>
                </div>

                {/* Floating Bubble Background Elements (Left Side Only) */}
                <div className="absolute inset-0 pointer-events-none">
                    {[...Array(5)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{ y: [0, -40, 0], x: [0, 20, 0] }}
                            transition={{ duration: 5 + i, repeat: Infinity }}
                            className="absolute w-24 h-24 rounded-full bg-white/10 blur-xl"
                            style={{ top: `${20 * i}%`, left: `${15 * i}%` }}
                        />
                    ))}
                </div>
            </motion.div>

            {/* --- RIGHT SIDE: VENUE SELECTION --- */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 bg-white md:rounded-[4rem] m-2 shadow-2xl relative z-20 flex flex-col p-4 sm:p-6 md:p-8 min-w-0"
            >
                <header className="flex items-center justify-between gap-2 sm:gap-3 mb-6 sm:mb-8">
                    <BackButton fallback="/home" className="p-3 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors text-gray-900" />
                    <div className="min-w-0 flex-1 text-center">
                        <h2 className="truncate text-2xl sm:text-3xl font-black text-gray-900 leading-tight tracking-tighter uppercase">{collegeName}</h2>
                        <p className="text-red-500 font-bold text-[10px] sm:text-xs tracking-normal sm:tracking-widest mt-1 whitespace-nowrap overflow-hidden text-ellipsis">AVAILABLE VENUES</p>
                    </div>
                    <span className="flex shrink-0 gap-1.5 sm:gap-2"><OrdersButton className="[&>span]:hidden" /><SettingsButton className="[&>span]:hidden" /><LogoutButton className="[&>span]:hidden" /></span>
                </header>

                {/* Venue Grid */}
                <div className="flex-1 min-w-0">
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                        <AnimatePresence>
                            {!isExiting && venues.map((venue, idx) => (
                                <motion.button
                                    key={venue.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => handleVenueSelect(venue.id)}
                                    className="group relative flex flex-col bg-gray-50 rounded-[2rem] overflow-hidden border border-transparent hover:border-red-500 transition-all shadow-sm hover:shadow-xl"
                                >
                                    {/* Venue Image */}
                                    <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full shrink-0 overflow-hidden">
                                        <img src={venue.img} alt={venue.name} onError={(e)=>{e.currentTarget.onerror=null;e.currentTarget.src='https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800'}} className="absolute inset-0 block h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110" />
                                        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-black text-gray-800">
                                            {venue.type}
                                        </div>
                                    </div>

                                    {/* Venue Info */}
                                    <div className="p-3 sm:p-4 text-center min-w-0">
                                        <h3 className="font-black text-gray-900 text-xs sm:text-sm leading-tight uppercase tracking-tight break-words">
                                            {venue.name}
                                        </h3>
                                    </div>
                                </motion.button>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Bottom Tip */}
                <div className="p-4 bg-yellow-50 mt-3 rounded-2xl border border-yellow-200 flex items-center gap-3">
                    <div className="bg-yellow-400 p-2 rounded-xl text-yellow-900">
                        <Info size={18} />
                    </div>
                    <p className="text-xs font-bold text-yellow-800 italic">
                        Meet the delivery captain at the desired location.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}