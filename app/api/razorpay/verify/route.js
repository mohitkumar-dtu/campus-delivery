import { NextResponse } from "next/server";
import crypto from "crypto";
import { getRazorpaySecret } from "@/lib/razorpay";

// Verifies the Razorpay payment signature server-side:
// HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, key_secret)
export async function POST(req) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json();

    const secret = getRazorpaySecret();
    if (!secret) {
      return NextResponse.json({
        success: true,
        demo: true,
        verified: false,
        message: "Demo mode: signature not verified (no secret configured)",
      });
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { success: false, verified: false, error: "Missing payment fields" },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuf = Buffer.from(expected);
    const actualBuf = Buffer.from(String(razorpay_signature));
    const verified =
      expectedBuf.length === actualBuf.length &&
      crypto.timingSafeEqual(expectedBuf, actualBuf);

    return NextResponse.json(
      { success: verified, demo: false, verified },
      { status: verified ? 200 : 400 }
    );
  } catch {
    return NextResponse.json(
      { success: false, verified: false, error: "Verification failed" },
      { status: 500 }
    );
  }
}
