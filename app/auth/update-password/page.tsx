"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSessionReady, setIsSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(false);
  
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    let isMounted = true;

    const setupSession = async () => {
      try {
        const hash = window.location.hash;
        
        if (hash && hash.includes("access_token")) {
          const hashParams = new URLSearchParams(hash.substring(1));
          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");

          if (accessToken && refreshToken) {
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (!error && isMounted) {
              setIsSessionReady(true);
              window.history.replaceState(null, "", window.location.pathname);
              return;
            }
          }
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (session && isMounted) {
          setIsSessionReady(true);
        }
      } catch (err) {
        console.error("Session setup error:", err);
      }
    };

    setupSession();

    const timer = setTimeout(() => {
      if (isMounted && !isSessionReady) {
        setSessionError(true);
      }
    }, 4000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [supabase.auth, isSessionReady]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage(`දෝෂයකි: ${error.message}`);
      setLoading(false);
    } else {
      setMessage("මුරපදය සාර්ථකව සැකසුවා! දැන් ලොග් වෙන්න...");
      setTimeout(() => router.push("/auth/login"), 2000); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">ඔබගේ අලුත් මුරපදය සකසන්න</h2>
        
        {!isSessionReady && !sessionError && (
            <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-md border border-yellow-200">
                ආරක්ෂිත කේතය පරීක්ෂා කරමින් පවතී... මෙය තත්පර කිහිපයක් ගතවිය හැක.
            </div>
        )}

        {sessionError && !isSessionReady && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                ආරක්ෂිත කේතය කල් ඉකුත් වී ඇත. කරුණාකර Admin ගෙන් අලුත් Invite එකක් ලබා ගන්න.
            </div>
        )}

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">නව මුරපදය</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!isSessionReady} 
              className="w-full mt-1 px-4 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 disabled:bg-gray-100"
              placeholder="අවම වශයෙන් අකුරු 6ක්"
            />
          </div>
          
          {message && <p className="text-sm text-center text-indigo-600 font-medium">{message}</p>}

          <button
            type="submit"
            disabled={loading || !isSessionReady} 
            className="w-full py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-all font-medium"
          >
            {loading ? "සකසමින් පවතී..." : "මුරපදය සුරකින්න"}
          </button>
        </form>
      </div>
    </div>
  );
}