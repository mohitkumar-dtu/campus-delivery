"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getSession, isDemoSession } from "../../lib/auth";
import { destinationFor, getProfile, isProfileComplete } from "../../lib/profile";

// Every page except the login page needs a phone-verified session.
// Opening a protected URL directly sends the visitor back to login.
export default function AuthGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  // pathname is null during prerender; render children so the login
  // page HTML is complete, the effect below still guards on mount.
  const [allowed, setAllowed] = useState(pathname === "/" || pathname === null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    if (pathname === "/") {
      setAllowed(true);
      setDemo(false);
      return;
    }
    const session = getSession();
    setDemo(isDemoSession(session));
    if (!session) {
      setAllowed(false);
      router.replace("/");
      return;
    }
    const profile = getProfile();
    if (!isProfileComplete(profile) && pathname !== "/settings") {
      setAllowed(false);
      router.replace("/settings?setup=1");
      return;
    }
    // Keep the two sides separate: partners stay on the captain side,
    // customers cannot open the captain dashboard.
    if (session.role === "partner" && !["/captain", "/settings"].includes(pathname)) {
      setAllowed(false);
      router.replace("/captain");
      return;
    }
    if (session.role === "customer" && pathname === "/captain") {
      setAllowed(false);
      router.replace(destinationFor("customer", profile));
      return;
    }
    setAllowed(true);
  }, [pathname, router]);

  if (!allowed) {
    return (
      <div className="min-h-screen bg-[#FFD54F] flex items-center justify-center">
        <p className="font-black uppercase italic tracking-tight text-gray-900">
          Checking login…
        </p>
      </div>
    );
  }
  return (
    <>
      {children}
      {demo && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900 px-4 py-2 text-[11px] font-black uppercase italic tracking-tight text-yellow-400 shadow-2xl">
          Demo mode — sample data, no real orders
        </div>
      )}
    </>
  );
}
