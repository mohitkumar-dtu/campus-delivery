"use client"
import { useEffect, useRef, useState } from "react"
import { saveSession } from "../../lib/auth"
import { destinationFor, getProfile, isProfileComplete } from "../../lib/profile"

// Phone OTP verification, shown inside the chosen role card.
// After verification: existing complete profile -> straight to the
// order / captain page; new user -> one-time details setup.
//
// The phone.email script enhances only the first .pe_signin_button it
// finds and exports no re-init, so: load it exactly once, keep the
// enhanced button node cached and re-attach that same node when the
// user switches role cards, and route the single global listener to
// whichever role was clicked last.
let scriptRequested = false
let enhancedButton = null
let activeRole = "customer"
const errorHandlers = {}

function ensureListener() {
  if (window.phoneEmailListener) return
  window.phoneEmailListener = function (userObj) {
    const role = activeRole
    const setError = errorHandlers[role] || (() => {})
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
          isProfileComplete(profile) && !profile.demo &&
          profile.phone === session.phone
        window.location.href = existingUser
          ? destinationFor(role, profile)
          : "/settings?setup=1"
      })
      .catch(() => setError("Verification failed. Please try again."))
  }
}

export default function SignInButton({ role = "customer" }) {
  const [error, setError] = useState("")
  const containerRef = useRef(null)

  useEffect(() => {
    activeRole = role
    errorHandlers[role] = setError
    ensureListener()

    const container = containerRef.current
    if (!enhancedButton) {
      enhancedButton = document.createElement("div")
      enhancedButton.className = "pe_signin_button"
      enhancedButton.dataset.clientId = "11755813962373466753"
      enhancedButton.textContent = "Sign in with Phone"
    }
    container.appendChild(enhancedButton)

    if (!scriptRequested) {
      scriptRequested = true
      const script = document.createElement("script")
      script.src = "https://www.phone.email/sign_in_button_v1.js"
      script.async = true
      document.body.appendChild(script)
    }

    return () => {
      // Keep the enhanced node (and its click handler) for reuse;
      // only detach it from this card.
      if (enhancedButton.parentNode === container) {
        container.removeChild(enhancedButton)
      }
      if (errorHandlers[role] === setError) delete errorHandlers[role]
    }
  }, [role])

  return (
    <div
      className="flex flex-col items-center gap-2"
      onClickCapture={() => { activeRole = role }}
    >
      <div ref={containerRef} className="flex justify-center" />
      {error && (
        <p className="text-xs font-bold text-red-600">{error}</p>
      )}
    </div>
  )
}
