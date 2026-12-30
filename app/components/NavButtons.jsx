"use client";
import { ChevronLeft, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

// Deterministic back navigation: router.back() breaks on direct links,
// refreshes and after login redirects (no in-app history), so every page
// declares its parent route and Back always goes there.
export function BackButton({ fallback = "/home", className = "bg-white text-black p-3 rounded-2xl shadow-lg" }) {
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
      ["cd_role", "delivery_details", "campus_cart", "campus_total", "campus_venue", "campus_college", "campus_venue_id"].forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch {}
    router.replace("/");
  };
  return (
    <button type="button" onClick={logout} className={`flex items-center gap-2 bg-black text-white px-4 py-3 rounded-2xl shadow-lg font-black text-xs uppercase tracking-tight ${className}`}>
      <LogOut size={16} /> Logout
    </button>
  );
}
