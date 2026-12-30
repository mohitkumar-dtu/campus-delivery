import { NextResponse } from "next/server";
import { RAZORPAY_KEY_ID, getRazorpaySecret } from "@/lib/razorpay";

// Creates a Razorpay order server-side so the amount cannot be tampered
// with in the browser. If RAZORPAY_KEY_SECRET is not set, returns demo
// mode and the client places a demo order instead of opening checkout.
export async function POST(req) {
  try {
    const { amount } = await req.json();
    const rupees = Number(amount);
    if (!Number.isFinite(rupees) || rupees <= 0 || rupees > 100000) {
      return NextResponse.json(
        { success: false, error: "Invalid amount" },
        { status: 400 }
      );
    }
    const amountPaise = Math.round(rupees * 100);

    const secret = getRazorpaySecret();
    if (!secret) {
      return NextResponse.json({
        success: true,
        demo: true,
        keyId: RAZORPAY_KEY_ID,
        amount: amountPaise,
        currency: "INR",
        message: "Demo mode: RAZORPAY_KEY_SECRET is not configured",
      });
    }

    const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${secret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `cd_${Date.now()}`,
        payment_capture: 1,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: "Could not create Razorpay order" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      demo: false,
      keyId: RAZORPAY_KEY_ID,
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not create Razorpay order" },
      { status: 500 }
    );
  }
}
