"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Wallet, Truck, Receipt, CheckCircle2, Plus, Minus, Info, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { BackButton, LogoutButton, SettingsButton } from '../components/NavButtons';
import { getProfile } from '../../lib/profile';
import { BASE_DELIVERY_FEE, BOOST_OPTIONS } from '../../lib/delivery';

export default function CheckoutPage() {
    const router = useRouter();
    const [cartItems, setCartItems] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('Razorpay');
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState('');
    const [boost, setBoost] = useState(0);
    const [loaded, setLoaded] = useState(false);

    // 1. FETCH DATA: Pull from localStorage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('campus_cart');
        if (savedCart) {
            try { setCartItems(JSON.parse(savedCart)); } catch { setCartItems([]); }
        }
        setLoaded(true);
    }, []);

    // 2. LOGIC: Recalculate totals based on current items.
    // An empty cart has no delivery fee and no boost — total is ₹0.
    const isEmpty = loaded && cartItems.length === 0;
    const effectiveBoost = isEmpty ? 0 : boost;
    const baseFee = isEmpty ? 0 : BASE_DELIVERY_FEE;
    const deliveryFee = baseFee + effectiveBoost;
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const total = subtotal + deliveryFee;

    const updateQty = (id, delta) => {
        const updated = cartItems.map(item =>
            item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        ).filter(item => item.qty > 0);

        setCartItems(updated);
        if (updated.length === 0) setBoost(0);
        localStorage.setItem('campus_cart', JSON.stringify(updated));
    };

    const placeOrder = (payment = {}) => {
        const details = JSON.parse(localStorage.getItem('delivery_details') || '{}');
        const profile = getProfile() || {};
        const order = { id: 'CD' + Math.floor(1000 + Math.random()*9000), venue: localStorage.getItem('campus_venue') || 'CAMPUS CAFE', items: cartItems.map(i=>({name:i.name,qty:i.qty,price:i.price})), subtotal, baseFee, boost: effectiveBoost, fee: deliveryFee, total, boostDue: 0, customer: profile.name || details.name || 'Student', phone: profile.phone || '', college: profile.collegeName || '', drop: [details.drop || details.address, details.landmark].filter(Boolean).join(', ') || 'Campus', status: 'searching', captain: null, sample: false, statusAt: { searching: new Date().toISOString() }, at: new Date().toLocaleString(), paymentMethod: payment.method || paymentMethod, paymentStatus: payment.status || 'Paid', paymentId: payment.paymentId || null, razorpayOrderId: payment.razorpayOrderId || null };
        const orders = JSON.parse(localStorage.getItem('cd_orders') || '[]'); orders.push(order);
        localStorage.setItem('cd_orders', JSON.stringify(orders));
        localStorage.setItem('cd_active', order.id);
        localStorage.removeItem('campus_cart');
        router.push('/receipt');
    };

    const loadRazorpayScript = () => new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });

    const handlePayNow = async () => {
        if (isProcessing || cartItems.length === 0) return;
        setPaymentError('');
        // COD is confirmed immediately. Razorpay orders are only created
        // in the checkout handler below, after payment succeeds and the
        // server verifies its signature — never before the gateway opens.
        if (paymentMethod === 'COD') {
            setIsProcessing(true);
            setTimeout(() => placeOrder({ method: 'Cash on Delivery', status: 'Pay on delivery' }), 600);
            return;
        }
        setIsProcessing(true);
        try {
            const res = await fetch('/api/razorpay/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: total }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Could not start payment');

            if (data.demo || !data.orderId) {
                // Payment is not configured on the server: do not confirm
                // an unpaid order. The customer can retry or choose COD.
                throw new Error('Online payment is not available right now. Your order has not been placed — please try again or choose Cash on Delivery.');
            }

            const loaded = await loadRazorpayScript();
            if (!loaded) throw new Error('Razorpay checkout could not load. Check your connection and try again.');

            const profile = getProfile() || {};
            const checkout = new window.Razorpay({
                key: data.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_U8ND7pbc21ymQp',
                amount: data.amount,
                currency: data.currency || 'INR',
                name: 'Campus Delivery',
                description: 'Campus food delivery order',
                order_id: data.orderId,
                prefill: { name: profile.name || '', contact: profile.phone || '' },
                theme: { color: '#FFD54F' },
                modal: { ondismiss: () => { setPaymentError('Payment cancelled. Your order has not been placed.'); setIsProcessing(false); } },
                handler: async (response) => {
                    try {
                        const verifyRes = await fetch('/api/razorpay/verify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(response),
                        });
                        const verify = await verifyRes.json();
                        if (!verifyRes.ok || !verify.verified) throw new Error('Payment verification failed. Your order has not been placed — please contact support.');
                        placeOrder({ method: 'Razorpay (Test)', status: 'Paid', paymentId: response.razorpay_payment_id, razorpayOrderId: response.razorpay_order_id });
                    } catch (err) {
                        setPaymentError(err.message || 'Payment verification failed.');
                        setIsProcessing(false);
                    }
                },
            });
            checkout.on('payment.failed', () => {
                setPaymentError('Payment failed. Your order has not been placed — please try again or choose Cash on Delivery.');
                setIsProcessing(false);
            });
            checkout.open();
        } catch (err) {
            setPaymentError(err.message || 'Payment could not be started.');
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFD54F] font-sans">
            {/* HEADER */}
            <header className="py-3 px-3 sm:py-4 sm:px-6 flex items-center justify-between gap-2 sticky top-0 bg-[#FFD54F] z-30">
                <BackButton fallback="/details" />
                <h1 className="min-w-0 flex-1 text-center font-black text-lg sm:text-2xl uppercase text-[#774f14] leading-tight italic tracking-tighter">CART & PAYMENT</h1>
                <span className="flex shrink-0 gap-1.5 sm:gap-2"><SettingsButton /><LogoutButton /></span>
            </header>

            <main className="px-3 sm:px-4 grid grid-cols-1 md:grid-cols-2 space-y-2 gap-2">

                {/* ITEM LIST SECTION */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl border border-white"
                >
                    <div className="flex items-center gap-2 mb-3 border-b pb-4 border-gray-100">
                        <Receipt className="text-red-500" size={20} />
                        <h2 className="font-black text-gray-900 uppercase tracking-tight">Review Items</h2>
                    </div>

                    <div className="space-y-2">
                        <AnimatePresence mode='popLayout'>
                            {cartItems.map((item) => (
                                <motion.div
                                    key={item.id} layout
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                                    className="flex justify-between items-center bg-gray-50/50 p-3 rounded-2xl"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="font-bold text-gray-800 uppercase text-xs">{item.name}</p>
                                        <p className="text-xs text-red-600 font-black">{item.qty > 1 ? `₹${item.price} x ${item.qty} = ₹${item.price * item.qty}` : `₹${item.price}`}</p>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2 sm:gap-3 bg-white px-2 sm:px-3 py-2 rounded-xl shadow-sm border border-gray-100">
                                        <button onClick={() => updateQty(item.id, -1)} className="text-gray-400 hover:text-red-500 transition-colors">
                                            <Minus size={14} strokeWidth={3} />
                                        </button>
                                        <span className="font-black text-sm text-gray-900 w-4 text-center">{item.qty}</span>
                                        <button onClick={() => updateQty(item.id, 1)} className="text-gray-400 hover:text-green-500 transition-colors">
                                            <Plus size={14} strokeWidth={3} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {isEmpty && (
                        <div className="py-8 text-center">
                            <ShoppingBag className="mx-auto text-gray-300" size={44} />
                            <p className="mt-3 font-black uppercase italic tracking-tight text-gray-900">Your cart is empty</p>
                            <p className="mt-1 text-xs font-semibold text-gray-500">Add something tasty from a campus cafe first.</p>
                            <button
                                type="button"
                                onClick={() => router.push(getProfile()?.college ? `/${getProfile().college}` : '/home')}
                                className="mt-4 rounded-full bg-black px-6 py-3 text-xs font-black uppercase italic tracking-tight text-white shadow-lg"
                            >
                                Browse menu
                            </button>
                        </div>
                    )}

                    {/* BILL SUMMARY */}
                    <div className="pt-6 border-t border-dashed border-gray-200 space-y-3">
                        <div className="flex justify-between gap-3 text-[11px] sm:text-xs font-bold text-gray-400 uppercase tracking-wide sm:tracking-widest">
                            <span>Subtotal</span>
                            <span>₹{subtotal}</span>
                        </div>
                        <div className="flex justify-between gap-3 text-[11px] sm:text-xs font-bold text-gray-400 uppercase tracking-wide sm:tracking-widest">
                            <span className="flex items-center gap-1"><Truck size={14} /> Delivery Fee (minimum)</span>
                            <span>₹{baseFee}</span>
                        </div>
                        {effectiveBoost > 0 && (
                        <div className="flex justify-between text-xs font-bold text-red-600 uppercase tracking-widest">
                            <span>Priority Boost</span>
                            <span>+₹{effectiveBoost}</span>
                        </div>
                        )}
                        <div className="flex justify-between text-2xl font-black text-gray-900 uppercase pt-2 italic">
                            <span>Total Pay</span>
                            <span className="text-red-600 font-black">₹{total}</span>
                        </div>
                    </div>
                </motion.div>

                {!isEmpty && (
                <div>
                    {/* DELIVERY BOOST SECTION */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                        className="bg-black text-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl mb-2"
                    >
                        <h2 className="font-black uppercase tracking-tight">Want it faster?</h2>
                        <p className="text-gray-300 text-xs mt-1">Delivery is ₹{BASE_DELIVERY_FEE}{' '}minimum. Add a priority boost and a captain is more likely to accept quickly. The full boost goes to your captain. You can add more while we search.</p>
                        <div className="flex flex-wrap gap-2 mt-4">
                            <button onClick={() => setBoost(0)} className={`px-4 py-2 rounded-full font-black text-xs ${boost === 0 ? 'bg-[#FFD54F] text-black' : 'bg-white/10 text-white'}`}>NO BOOST</button>
                            {BOOST_OPTIONS.map((amount) => (
                                <button key={amount} onClick={() => setBoost(amount)} className={`px-4 py-2 rounded-full font-black text-xs ${boost === amount ? 'bg-[#FFD54F] text-black' : 'bg-white/10 text-white'}`}>+₹{amount}</button>
                            ))}
                        </div>
                        <p className="text-[#FFD54F] font-black text-xs uppercase tracking-widest mt-4">Captain earns ₹{deliveryFee} on this order</p>
                    </motion.div>

                    {/* PAYMENT METHODS SECTION */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className="bg-white rounded-[2rem] sm:rounded-[2.5rem] p-4 sm:p-6 shadow-xl border border-white"
                    >
                        <h2 className="font-black text-gray-900 uppercase tracking-tight mb-6">Select Payment</h2>
                        <div className="space-y-3">
                            {[
                                { id: 'Razorpay', label: 'Razorpay — UPI / Card / Netbanking (Test)', icon: <Wallet size={20} /> },
                                { id: 'COD', label: 'Cash on Delivery', icon: <Truck size={20} /> },
                            ].map((method) => (
                                <label
                                    key={method.id}
                                    className={`flex items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl cursor-pointer border-2 transition-all ${paymentMethod === method.id
                                        ? 'border-red-500 bg-red-50 ring-2 ring-red-100'
                                        : 'border-gray-50 bg-gray-50 grayscale opacity-70 hover:grayscale-0 hover:opacity-100'
                                        }`}
                                >
                                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                                        <div className={paymentMethod === method.id ? 'text-red-500' : 'text-gray-400'}>
                                            {method.icon}
                                        </div>
                                        <span className={`font-black text-xs uppercase ${paymentMethod === method.id ? 'text-red-700' : 'text-gray-500'}`}>
                                            {method.label}
                                        </span>
                                    </div>
                                    <input
                                        type="radio" name="payment" className="hidden"
                                        onChange={() => setPaymentMethod(method.id)}
                                        checked={paymentMethod === method.id}
                                    />
                                    {paymentMethod === method.id && <CheckCircle2 className="text-red-500" size={20} />}
                                </label>
                            ))}
                        </div>
                    </motion.div>

                    {/* PAY BUTTON */}
                    <div className='flex justify-center'>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handlePayNow}
                            disabled={isProcessing || cartItems.length === 0}
                            className={`w-full max-w-sm px-3 py-3 mt-4 rounded-[2.5rem] font-black text-sm sm:text-lg shadow-2xl transition-all relative overflow-hidden ${isProcessing ? 'bg-green-500' : 'bg-black text-white'
                                }`}
                        >
                            {isProcessing ? (
                                <motion.div
                                    initial={{ y: 20 }} animate={{ y: 0 }}
                                    className="flex items-center justify-center gap-3"
                                >
                                    <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
                                    VERIFYING...
                                </motion.div>
                            ) : paymentMethod === 'COD' ? (
                                ` • PLACE ORDER • ₹${total} `
                            ) : (
                                ` • PAY WITH RAZORPAY • ₹${total} `
                            )}
                        </motion.button>
                    </div>
                    {paymentError && (
                        <p className="mt-3 text-center text-xs font-black uppercase tracking-wide text-red-700 bg-red-100 rounded-2xl px-4 py-3">
                            {paymentError}
                        </p>
                    )}
                </div>
                )}
            </main>
            {/* SAFETY NOTE */}
            <div className="flex mx-3 mt-5 items-center justify-center gap-2 px-3 text-center text-gray-600 bg-black/5 py-3 rounded-2xl">
                <Info size={14} />
                <p className="text-[10px] font-bold uppercase tracking-widest">
                    Secure payments by Razorpay — test mode, no real money is charged
                </p>
            </div>
        </div>
    );
}