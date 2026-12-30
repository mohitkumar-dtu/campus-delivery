"use client"
import { motion } from "framer-motion"

export default function HomeLoader() {
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-yellow-300 to-yellow-400 overflow-hidden px-4 py-8 text-center">

            {/* Title */}
            <motion.h1
                initial={{ opacity: 0, y: -60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-full text-[clamp(2rem,11vw,3.75rem)] leading-none font-extrabold text-gray-900 mb-6 sm:mb-8"
            >
                Campus Delivery
            </motion.h1>

            {/* Running Boy */}
            <motion.div
                className="relative h-60 w-60 max-w-[78vw] aspect-square sm:h-64 sm:w-64"
            >
                <motion.div
                    className="absolute inset-0 rounded-full border-4 border-yellow-600 border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{
                        repeat: Infinity,
                        duration: 1.2,
                        ease: "linear",
                    }}
                />

                {/* Circular Image */}
                <div className="absolute inset-3 rounded-full overflow-hidden bg-yellow-200 flex items-center justify-center shadow-xl">
                    <motion.img
                        src="/images/boy.png"
                        alt="Delivery Boy"
                        className="block w-full h-full object-cover object-center"
                    />
                </div>
            </motion.div>

            {/* Loading dots */}
            <motion.p
                className="mt-6 max-w-full text-gray-800 text-base sm:text-lg font-bold tracking-wide"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
            >
                Delivering happiness...
            </motion.p>
        </div>
    )
}
