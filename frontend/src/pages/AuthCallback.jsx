import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { authApi } from "../lib/authApi";
import { useAuth } from "../lib/AuthContext";

export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const run = async () => {
      const hash = location.hash || "";
      const match = hash.match(/session_id=([^&]+)/);
      if (!match) {
        navigate("/admin/login", { replace: true });
        return;
      }
      const session_id = decodeURIComponent(match[1]);
      try {
        const { data } = await authApi.post("/auth/callback", { session_id });
        setUser(data.user);
        // Clean the hash
        window.history.replaceState(null, "", "/admin");
        navigate("/admin", { replace: true, state: { user: data.user } });
      } catch (e) {
        navigate("/admin/login", { replace: true });
      }
    };
    run();
  }, [location.hash, navigate, setUser]);

  return (
    <div className="min-h-screen bg-[#050505] text-white grid place-items-center">
      <div className="flex items-center gap-3 text-white/60">
        <span className="w-2 h-2 rounded-full bg-[color:var(--gold)] animate-pulse" />
        <span className="overline">Signing you in</span>
      </div>
    </div>
  );
}
