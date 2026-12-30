// Phone-verified session. Created only after OTP verification succeeds;
// a saved profile alone is not a login.
const SESSION_KEY = "cd_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function saveSession({ phone, role }) {
  const session = {
    phone: (phone || "").replace(/\D/g, "").slice(-10),
    role: role === "partner" ? "partner" : "customer",
    verifiedAt: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem("cd_role", session.role);
  return session;
}

// Demo session: local-only, no OTP, no phone. Clearly flagged with
// demo: true so UI and checkout can tell it apart from a real login.
export function saveDemoSession(role) {
  const session = {
    phone: "",
    role: role === "partner" ? "partner" : "customer",
    demo: true,
    verifiedAt: Date.now(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem("cd_role", session.role);
  return session;
}

export function isDemoSession(session = getSession()) {
  return Boolean(session?.demo);
}

export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (
      !session ||
      !["customer", "partner"].includes(session.role) ||
      Date.now() - (session.verifiedAt || 0) > MAX_AGE_MS ||
      // Real sessions still need an OTP-verified phone; only an
      // explicitly flagged demo session may skip it.
      (!session.demo && !/^[6-9]\d{9}$/.test(session.phone || ""))
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("cd_role");
}
