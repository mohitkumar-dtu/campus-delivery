"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ArrowLeft, Utensils, Coffee, Info } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { BackButton, LogoutButton, SettingsButton } from '../components/NavButtons';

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
            { id: 'ig-tiwari', name: 'TIWARI UNCLE CANTEEN', type: 'Canteen', img: 'https://assets.collegedunia.com/public/reviewPhotos/711446/inbound8527709674705901080.jpg' },
            { id: 'ig-nescafe', name: 'NESCAFE KIOSK', type: 'Coffee', img: 'https://newhorizoncollegeofengineering.in/wp-content/uploads/2023/10/Nescafe-Kiosk-2022-2.jpeg' },
            { id: 'ig-motherdairy', name: 'MOTHER DAIRY', type: 'Dairy', img: 'https://www.foodinfotech.com/wp-content/uploads/2022/11/Mother-Dairy-hikes-full-cream-milk-price-by-Re-1-per-litre.jpg' },
            { id: 'ig-tuckshop', name: 'TUCK SHOP', type: 'Snacks', img: 'https://img.collegedunia.com/public/reviewPhotos/1106753/IMG-20250311-WA0018(1).jpg' },
            { id: 'ig-aud', name: 'AUD CANTEEN', type: 'Adjacent Campus', img: 'https://i.ytimg.com/vi/FNe4DtTr52Q/maxresdefault.jpg' },
        ],
        // IIIT Delhi, Okhla: official Facilities/Directory list Cafeteria-CCD (Academic
        // Block), Cafeteria/Juice Corner + Mother Dairy (Student Centre ground floor);
        // students report a 24x7 canteen and a Nescafe booth near the hostels.
        iiitd: [
            { id: 'iiit-24x7', name: '24X7 CANTEEN', type: 'Open All Night', img: 'https://www.iiitd.ac.in/sites/all/themes/gavias_educar/images/hostel/dinning-2.jpg' },
            { id: 'iiit-ccd', name: 'CAFETERIA - CCD', type: 'Academic Block', img: 'https://ia.iiitd.ac.in/assets/images/facilities/4.jpg' },
            { id: 'iiit-nescafe', name: 'NESCAFE BOOTH', type: 'Near Hostels', img: 'https://newhorizoncollegeofengineering.in/wp-content/uploads/2023/10/02.jpg' },
            { id: 'iiit-motherdairy', name: 'MOTHER DAIRY SHOP', type: 'Student Centre', img: 'https://www.iiitd.ac.in/sites/default/files/images/life/motherdairyshop1.jpg' },
            { id: 'iiit-juice', name: 'JUICE SHOP', type: 'Student Centre', img: 'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=600' },
        ],
        // NSUT, Dwarka: students name the SC (Student Canteen), Amul student canteen,
        // Mother Dairy, Nescafe outlet, Maggi Point and Juice Junction.
        nsut: [
            { id: 'nsut-sc', name: 'SC - STUDENT CANTEEN', type: 'Canteen', img: 'https://static.boostmytalent.com/img/univ/nsut-delhi-cafeteria.webp' },
            { id: 'nsut-amul', name: 'AMUL', type: 'Student Canteen', img: 'https://assets.collegedunia.com/public/reviewPhotos/483747/A6ACC4D4-5BCB-4888-8292-2FAE06176E5A.jpeg' },
            { id: 'nsut-motherdairy', name: 'MOTHER DAIRY', type: 'Dairy', img: 'https://content.jdmagicbox.com/v2/comp/delhi/y3/011pxx11.xx11.200706201523.k7y3/catalogue/mother-dairy-milk-booth-anuj-vihar-delhi-milk-retailers-lTP3wW6pJL.jpg' },
            { id: 'nsut-nescafe', name: 'NESCAFE', type: 'Coffee', img: 'https://www.campaignindia.in/media/CIN/20250911051241_Untitled%20design%20(2).jpg' },
            { id: 'nsut-maggipoint', name: 'MAGGI POINT', type: 'Snacks', img: 'https://www.team-bhp.com/forum/attachments/travelogues/2331601d1686940304t-titli-toothless-home-coming-spiritual-journey-pxl_20220625_015322296.mp.jpg' },
            { id: 'nsut-juicejunction', name: 'JUICE JUNCTION', type: 'Drinks', img: 'https://img.magicpin.com/232625_store_images_21.jpg' },
        ],
    };
    COLLEGE_VENUES.iiit = COLLEGE_VENUES.iiitd;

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
                    style={{ backgroundImage: `url('/Places/DTU-OAT.png')` }} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

                <div className="relative z-10 text-white">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <span className="bg-red-600 px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase">Premium Campus</span>
                        <h1 className="text-7xl font-black italic mt-4 tracking-tighter">{collegeName}</h1>
                        <p className="text-xl font-medium text-gray-300 mt-2">Pick a spot, we will find you.</p>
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
                        <p className="text-red-500 font-bold text-xs tracking-widest mt-1 whitespace-nowrap">AVAILABLE VENUES</p>
                    </div>
                    <span className="flex shrink-0 gap-2"><SettingsButton /><LogoutButton /></span>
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
                                    <div className="h-24 sm:h-32 w-full overflow-hidden relative">
                                        <img src={venue.img} alt={venue.name} onError={(e)=>{e.currentTarget.onerror=null;e.currentTarget.src='/Places/canteen.jpeg'}} className="w-full h-full object-top transition-transform duration-500 group-hover:scale-110" />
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