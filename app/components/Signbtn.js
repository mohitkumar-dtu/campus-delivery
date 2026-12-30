"use client"
import { useEffect } from "react"

export default function SignInButton({ destination = "/home", role = "customer" }) {
  useEffect(() => {
    // 🔹 load script
    const script = document.createElement("script")
    script.src = "https://www.phone.email/sign_in_button_v1.js"
    script.async = true
    document.body.appendChild(script)

    // 🔹 REQUIRED listener
    window.phoneEmailListener = function (userObj) {
      fetch("/api/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_json_url: userObj.user_json_url
        })
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            localStorage.setItem("cd_role", role)
            window.location.href = destination
          }
        })
    }

    return () => {
      window.phoneEmailListener = null
    }
  }, [destination, role])

  return (
    <div
      className="pe_signin_button"
      data-client-id="11755813962373466753"
    >
      Sign in with Phone
    </div>
  )
}
