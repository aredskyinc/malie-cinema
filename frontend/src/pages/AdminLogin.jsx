import React from "react";
import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { BRAND } from "../data/content";

export default function AdminLogin() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#050505] text-white/60">
        <span className="overline">Loading</span>
      </div>
    );
  }
  if (user) return <Navigate to="/admin" replace />;

  const startLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/admin";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden grid place-items-center p-6">
      <div
        className="spotlight"
        style={{
          width: 600,
          height: 600,
          background: "rgba(245,158,11,0.14)",
          top: "-150px",
          right: "-150px",
        }}
      />
      <div
        className="spotlight"
        style={{
          width: 500,
          height: 500,
          background: "rgba(212,175,55,0.10)",
          bottom: "-100px",
          left: "-100px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative glass-strong rounded-2xl p-10 sm:p-14 max-w-md w-full text-center"
        data-testid="admin-login-card"
      >
        <img src={BRAND.logo} alt="logo" className="w-14 h-14 rounded-full border border-white/10 mx-auto" />
        <p className="overline mt-6">Admin</p>
        <h1 className="font-condensed text-4xl sm:text-5xl mt-3 leading-[0.95]">
          Private <span className="font-display italic gold-text">access.</span>
        </h1>
        <p className="mt-4 text-white/55 text-sm">
          Sign in with Google. The first signup becomes super admin; others wait for approval.
        </p>

        <button
          onClick={startLogin}
          data-testid="google-signin-btn"
          className="btn-primary mt-8 w-full justify-center"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
            <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
            <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
            <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
          </svg>
          Sign in with Google
        </button>

        <a href="/" className="block mt-6 text-xs uppercase tracking-[0.2em] text-white/40 hover:text-white/80">
          ← Back to site
        </a>
      </motion.div>
    </div>
  );
}
