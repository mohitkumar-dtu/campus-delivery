// Phone-verified session, kept PER TAB in sessionStorage so one tab can
// stay logged in as customer while another tab is the delivery partner.
// localStorage only remembers the most recent login, so a brand-new tab
// can restore it (and existing users migrate on first load); once a tab
// has its own session, other tabs can never flip its role.
const SESSION_KEY = "cd_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function validSession(session) {
  return Boolean(
    session &&
      ["customer", "partner"].includes(session.role) &&
      Date.now() - (session.verifiedAt || 0) <= MAX_AGE_MS &&
      /^[6-9]\d{9}$/.test(session.phone || "")
  );
}

function readStored(storage) {
  try {
    const session = JSON.parse(storage.getItem(SESSION_KEY) || "null");
    return validSession(session) ? session : null;
  } catch {
    return null;
  }
}

export function saveSession({ phone, role }) {
  const session = {
    phone: (phone || "").replace(/\D/g, "").slice(-10),
    role: role === "partner" ? "partner" : "customer",
    verifiedAt: Date.now(),
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem("cd_role", session.role);
  return session;
}

export function getSession() {
  const tabSession = readStored(sessionStorage);
  if (tabSession) return tabSession;
  const lastSession = readStored(localStorage);
  if (lastSession) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(lastSession));
    } catch {}
    return lastSession;
  }
  return null;
}

export function clearSession() {
  const tabSession = readStored(sessionStorage);
  sessionStorage.removeItem(SESSION_KEY);
  const lastSession = readStored(localStorage);
  if (
    !tabSession ||
    (lastSession &&
      lastSession.phone === tabSession.phone &&
      lastSession.role === tabSession.role)
  ) {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("cd_role");
  }
}
