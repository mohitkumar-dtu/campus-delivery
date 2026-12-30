"use client";
import { ChevronLeft, LogOut, ReceiptText, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { clearSession } from "../../lib/auth";

// Deterministic back navigation: router.back() breaks on direct links,
// refreshes and after login redirects (no in-app history), so every page
// declares its parent route and Back always goes there.
export function BackButton({ fallback = "/home", className = "shrink-0 bg-white text-black p-2.5 sm:p-3 rounded-2xl shadow-lg" }) {
  const router = useRouter();
  return (
    <button type="button" aria-label="Go back" onClick={() => router.push(fallback)} className={className}>
      <ChevronLeft size={24} />
    </button>
  );
}

export function LogoutButton({ className = "" }) {
  const router = useRouter();
  const logout = () => {
    try {
      // Keep cd_profile: name/phone/college are saved once at first login
      // and can be changed or removed in Settings.
      clearSession();
      ["campus_cart", "campus_total", "campus_venue", "campus_venue_id"].forEach((k) => localStorage.removeItem(k));
      // clearSession() above logs out this tab only; other tabs keep
      // their own role (customer tab + partner tab can coexist).
    } catch {}
    router.replace("/");
  };
  return (
    <button type="button" onClick={logout} className={`flex items-center gap-2 bg-black text-white px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-lg font-black text-xs uppercase tracking-tight ${className}`}>
      <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
    </button>
  );
}

export function SettingsButton({ className = "" }) {
  const router = useRouter();
  return (
    <button type="button" aria-label="Settings" onClick={() => router.push("/settings")} className={`flex items-center gap-2 bg-white text-black px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-lg font-black text-xs uppercase tracking-tight ${className}`}>
      <Settings size={16} /> <span className="hidden sm:inline">Settings</span>
    </button>
  );
}

export function OrdersButton({ className = "" }) {
  const router = useRouter();
  return (
    <button type="button" aria-label="My Orders" onClick={() => router.push("/orders")} className={`flex items-center gap-2 bg-white text-black px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl shadow-lg font-black text-xs uppercase tracking-tight ${className}`}>
      <ReceiptText size={16} /> <span className="hidden sm:inline">My Orders</span>
    </button>
  );
}
