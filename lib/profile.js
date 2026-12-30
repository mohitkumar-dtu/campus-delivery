// Fixed student profile, saved once at first login.
// Name, phone and college rarely change, so they live in Settings —
// only the drop location (which changes as students move around campus)
// is asked on every order.
export const COLLEGES = [
  { slug: "dtu", name: "DTU", location: "Main Campus" },
  { slug: "igdtuw", name: "IGDTUW", location: "Kashmere Gate" },
  { slug: "iiitd", name: "IIITD", location: "Okhla, Delhi" },
  { slug: "nsut", name: "NSUT", location: "Dwarka" },
];

export const collegeName = (slug) =>
  COLLEGES.find((c) => c.slug === slug)?.name || "";

export function getProfile() {
  try {
    return JSON.parse(localStorage.getItem("cd_profile") || "null");
  } catch {
    return null;
  }
}

export function isProfileComplete(profile = getProfile()) {
  return Boolean(
    profile?.name?.trim() &&
      /^[6-9]\d{9}$/.test((profile?.phone || "").replace(/\D/g, "").slice(-10)) &&
      COLLEGES.some((c) => c.slug === profile?.college)
  );
}

export function saveProfile({ name, phone, college }) {
  const profile = {
    name: name.trim(),
    phone: phone.replace(/\D/g, "").slice(-10),
    college,
    collegeName: collegeName(college),
  };
  localStorage.setItem("cd_profile", JSON.stringify(profile));
  localStorage.setItem("campus_college", college);
  return profile;
}

// Where a role lands after login, once the profile exists.
export function destinationFor(role, profile = getProfile()) {
  if (role === "partner") return "/captain";
  return profile?.college ? `/${profile.college}` : "/home";
}

// Demo profile so route guards pass without OTP. Never overwrites a
// real, complete profile saved from an actual login.
export function saveDemoProfile() {
  const existing = getProfile();
  if (isProfileComplete(existing) && !existing.demo) return existing;
  const profile = {
    name: "Demo User",
    phone: "9999999999",
    college: "dtu",
    collegeName: collegeName("dtu"),
    demo: true,
  };
  localStorage.setItem("cd_profile", JSON.stringify(profile));
  localStorage.setItem("campus_college", profile.college);
  return profile;
}
