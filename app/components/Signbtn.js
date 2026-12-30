"use client"
import { useEffect, useState } from "react"
import { saveSession } from "../../lib/auth"
import { destinationFor, getProfile, isProfileComplete } from "../../lib/profile"

// Phone OTP verification, shown inside the chosen role card.
// After verification: existing complete profile -> straight to the
// order / captain page; new user -> one-time details setup.
export default function SignInButton({ role = "customer" }) {
  const [error, setError] = useState("")

  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://www.phone.email/sign_in_button_v1.js"
    script.async = true
    document.body.appendChild(script)

    window.phoneEmailListener = function (userObj) {
      fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_json_url: userObj.user_json_url })
      })
        .then(res => res.json())
        .then(data => {
          if (!data.success) {
            setError("Verification failed. Please try again.")
            return
          }
          const session = saveSession({ phone: data.phone, role })
          const profile = getProfile()
          const existingUser =
            isProfileComplete(profile) && profile.phone === session.phone
          window.location.href = existingUser
            ? destinationFor(role, profile)
            : "/settings?setup=1"
        })
        .catch(() => setError("Verification failed. Please try again."))
    }

    return () => {
      window.phoneEmailListener = null
      script.remove()
    }
  }, [role])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="pe_signin_button" data-client-id="11755813962373466753">
        Sign in with Phone
      </div>
      {error && (
        <p className="text-xs font-bold text-red-600">{error}</p>
      )}
    </div>
  )
}
