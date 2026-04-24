"use client"

import { useState, useEffect, useRef } from "react"
import { CheckCircle2, Loader2, AlertCircle, Shield, Mail, Unplug } from "lucide-react"
import { getGoogleOAuthUrl, getGoogleOAuthStatus, revokeGoogleOAuth, GoogleOAuthStatus } from "@/lib/api"
import { toast } from "sonner"

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

export function GoogleOAuthConnect() {
  const [status, setStatus] = useState<GoogleOAuthStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [disconnecting, setDisconnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const popupIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const messageHandlerRef = useRef<((event: MessageEvent) => void) | null>(null)

  const fetchStatus = async () => {
    try {
      setError(null)
      const statusData = await getGoogleOAuthStatus()
      setStatus(statusData)
    } catch (err) {
      // If status check fails, set a default "not connected" state so the UI still renders
      setStatus({ connected: false, scopes: [], configured: false })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()

    // Check for OAuth callback success (when opened in main window, not popup)
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get("oauth") === "success") {
      setTimeout(() => {
        fetchStatus()
        toast.success("Google account connected!", { description: "Email reading features are now enabled" })
        window.history.replaceState({}, "", window.location.pathname)
      }, 1000)
    } else if (urlParams.get("oauth") === "error") {
      const errorMsg = urlParams.get("error") || "Failed to connect Google account"
      setError(errorMsg)
      toast.error("Connection failed", { description: errorMsg })
      window.history.replaceState({}, "", window.location.pathname)
    }
  }, [])

  const handleConnect = async () => {
    try {
      setConnecting(true)
      setError(null)

      const response = await getGoogleOAuthUrl()
      const url = response.url

      // Open OAuth URL in a popup window
      const width = 500
      const height = 600
      const left = window.screen.width / 2 - width / 2
      const top = window.screen.height / 2 - height / 2

      const popup = window.open(
        url,
        "Google OAuth",
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=yes,resizable=yes`
      )

      const cleanup = () => {
        if (popupIntervalRef.current) {
          clearInterval(popupIntervalRef.current)
          popupIntervalRef.current = null
        }
        if (messageHandlerRef.current) {
          window.removeEventListener("message", messageHandlerRef.current)
          messageHandlerRef.current = null
        }
      }

      popupIntervalRef.current = setInterval(() => {
        if (popup?.closed) {
          cleanup()
          setConnecting(false)
          setTimeout(async () => {
            await fetchStatus()
          }, 1000)
          return
        }

        try {
          const popupUrl = popup?.location.href
          if (popupUrl && (popupUrl.includes('/oauth-callback') || popupUrl.includes('/dashboard'))) {
            const popupUrlObj = new URL(popupUrl)
            if (popupUrlObj.searchParams.get('oauth') === 'success') {
              cleanup()
              popup?.close()
              setConnecting(false)
              setTimeout(async () => {
                await fetchStatus()
                toast.success("Google account connected!", { description: "Email reading features are now enabled" })
              }, 500)
            } else if (popupUrlObj.searchParams.get('oauth') === 'error') {
              cleanup()
              popup?.close()
              setConnecting(false)
              const errorMsg = popupUrlObj.searchParams.get('error') || "Failed to connect Google account"
              setError(errorMsg)
              toast.error("Connection failed", { description: errorMsg })
            }
          }
        } catch {
          // Cross-origin - normal during OAuth flow
        }
      }, 500)

      messageHandlerRef.current = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return

        if (event.data.type === "oauth_success") {
          cleanup()
          popup?.close()
          setConnecting(false)
          setTimeout(async () => {
            await fetchStatus()
            toast.success("Google account connected!", { description: "Email reading features are now enabled" })
          }, 500)
        } else if (event.data.type === "oauth_error") {
          cleanup()
          popup?.close()
          setConnecting(false)
          const errorMsg = event.data.error || "Failed to connect Google account"
          setError(errorMsg)
          toast.error("Connection failed", { description: errorMsg })
        }
      }
      window.addEventListener("message", messageHandlerRef.current)
    } catch (err) {
      if (popupIntervalRef.current) {
        clearInterval(popupIntervalRef.current)
        popupIntervalRef.current = null
      }
      if (messageHandlerRef.current) {
        window.removeEventListener("message", messageHandlerRef.current)
        messageHandlerRef.current = null
      }
      const errorMessage = err instanceof Error ? err.message : "Failed to connect"
      setError(errorMessage)
      toast.error("Connection failed", { description: errorMessage })
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    try {
      setDisconnecting(true)
      setError(null)
      await revokeGoogleOAuth()
      toast.success("Google account disconnected")
      await fetchStatus()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to disconnect"
      setError(errorMessage)
      toast.error("Disconnect failed", { description: errorMessage })
    } finally {
      setDisconnecting(false)
    }
  }

  useEffect(() => {
    return () => {
      if (popupIntervalRef.current) clearInterval(popupIntervalRef.current)
      if (messageHandlerRef.current) window.removeEventListener("message", messageHandlerRef.current)
    }
  }, [])

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">Google Account</h3>
            <p className="text-sm text-gray-400">Checking connection...</p>
          </div>
        </div>
      </div>
    )
  }

  // Connected state
  if (status?.connected) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
              <GoogleIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Google Account</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                <span className="text-sm text-green-600 font-medium">Connected</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleDisconnect}
            disabled={disconnecting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
          >
            {disconnecting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Unplug className="w-3.5 h-3.5" />
            )}
            {disconnecting ? "Disconnecting..." : "Disconnect"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {["Email reading", "OTP extraction", "Verification links"].map((feature) => (
            <span
              key={feature}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full"
            >
              <CheckCircle2 className="w-3 h-3" />
              {feature}
            </span>
          ))}
        </div>
      </div>
    )
  }

  // Not connected state - consent flow
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
          <GoogleIcon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900">Google Account</h3>
          <p className="text-sm text-gray-500">Connect to enable email-based features</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-2.5">
          {[
            { label: "Auto-extract OTP codes from verification emails", icon: Mail },
            { label: "Read emails to find verification links", icon: Mail },
            { label: "Complete forms that require email verification", icon: Shield },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center mt-0.5 shrink-0">
                <item.icon className="w-3 h-3 text-blue-500" />
              </div>
              <span className="text-sm text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>

        <button
          onClick={handleConnect}
          disabled={connecting}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          {connecting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              <span className="text-sm">Connecting...</span>
            </>
          ) : (
            <>
              <GoogleIcon className="w-5 h-5" />
              <span className="text-sm">Continue with Google</span>
            </>
          )}
        </button>

        <p className="text-xs text-center text-gray-400">
          Read-only access to Gmail. You can disconnect anytime.
        </p>
      </div>
    </div>
  )
}
