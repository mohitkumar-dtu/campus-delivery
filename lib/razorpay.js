// Server-only Razorpay helpers.
// The Key ID is public (safe in browser code). The Key Secret must only
// ever come from the RAZORPAY_KEY_SECRET environment variable — never
// hardcode it, never commit it, never send it to the client.

export const RAZORPAY_KEY_ID =
  process.env.RAZORPAY_KEY_ID ||
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
  "rzp_test_U8ND7pbc21ymQp"; // public test Key ID fallback

export function getRazorpaySecret() {
  return process.env.RAZORPAY_KEY_SECRET || null;
}

export function isRazorpayConfigured() {
  return Boolean(getRazorpaySecret());
}
