// app/auth/signup/page.tsx
"use client";

import { useState } from "react";
import { verifyWhitelist } from "./actions";
import { createClient } from "../../../utils/supabase/client";

export default function SignUpPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // සාමාන්‍ය Form Submit වීම නවත්වා අපේ කේතය ක්‍රියාත්මක කිරීම
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    // 1. පළමු පරීක්ෂාව: Whitelist එකේ ඉන්නවාදැයි බැලීම (Server Action එක හරහා)
    const { isAllowed } = await verifyWhitelist(email);

    if (!isAllowed) {
      setMessage({ 
        type: "error", 
        text: "ඔබට මෙම පද්ධතියට ලියාපදිංචි වීමට අවසර නොමැත. කරුණාකර ආයතනය සම්බන්ධ කරගන්න." 
      });
      setLoading(false);
      return; // කේතය මෙතැනින්ම නවතී, Supabase වෙත නොයයි!
    }

    // 2. අනුමත නම් පමණක්: Supabase හරහා ගිණුම සෑදීම
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({ 
        type: "success", 
        text: "ලියාපදිංචිය සාර්ථකයි! කරුණාකර ඔබගේ ඊමේල් ගිණුම පරීක්ෂා කර එය තහවුරු (Verify) කරන්න." 
      });
      (document.getElementById("signupForm") as HTMLFormElement).reset();
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">ශිෂ්‍ය ලියාපදිංචිය</h1>
          <p className="text-sm text-gray-500 mt-2">පද්ධතියට ඇතුළත් වීම සඳහා ගිණුමක් සාදාගන්න</p>
        </div>

        <form id="signupForm" onSubmit={handleSignUp} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email ලිපිනය</label>
            <input
              type="email"
              name="email"
              required
              placeholder="ඔබේ ඊමේල් ලිපිනය"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">මුරපදය (Password)</label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="අවම වශයෙන් අකුරු 6ක්"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {message && (
            <div className={`p-3 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition disabled:opacity-50"
          >
            {loading ? "පරීක්ෂා කරමින් පවතී..." : "ලියාපදිංචි වන්න"}
          </button>
        </form>
      </div>
    </div>
  );
}