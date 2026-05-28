"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";
import { checkUserRole } from "./actions";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  useEffect(() => {
    const error = searchParams.get("error");
    if (error === "Not_Whitelisted") {
      setMessageType("error");
      setMessage("ඔබට පද්ධතියට පිවිසීමට අවසර නැත. කරුණාකර Admin සම්බන්ධ කරගන්න.");
    } else if (error === "Auth_Failed") {
      setMessageType("error");
      setMessage("පිවිසීමේ දෝෂයක් මතු විය. කරුණාකර නැවත උත්සාහ කරන්න.");
    }
  }, [searchParams]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setMessageType("error");
      setMessage("ඊමේල් ලිපිනය හෝ මුරපදය වැරදියි.");
      setLoading(false);
    } else {
      const result = await checkUserRole(email);
      
      if (result.success) {
        if (result.role === 'ADMIN') router.push('/admin/users');
        else if (result.role === 'TEACHER') router.push('/teacher/dashboard');
        else if (result.role === 'STUDENT') router.push('/student/dashboard');
      } else {
        await supabase.auth.signOut();
        setMessageType("error");
        setMessage(result.message || "ඔබට පද්ධතියට පිවිසීමට අවසර නැත.");
        setLoading(false);
      }
    }
  };

  const handleGoogleLogin = async () => {
     setMessage("");
     const { error } = await supabase.auth.signInWithOAuth({
       provider: 'google',
       options: {
         redirectTo: `${window.location.origin}/auth/callback`, 
       },
     });
     
     if (error) {
       setMessageType("error");
       setMessage("Google හරහා පිවිසීමේ දෝෂයකි.");
     }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-md border border-gray-100">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">LMS පද්ධතියට පිවිසෙන්න</h2>
        
        {message && (
            <div className={`mb-6 p-3 text-sm rounded-md border ${messageType === "error" ? "bg-red-50 text-red-700 border-red-200" : "bg-green-50 text-green-700 border-green-200"}`}>
                {message}
            </div>
        )}

        <button 
          onClick={handleGoogleLogin}
          type="button" 
          className="w-full mb-6 flex items-center justify-center gap-3 py-2.5 border border-gray-300 rounded-md hover:bg-gray-50 transition-all font-medium text-gray-700"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
          Continue with Google
        </button>

        <div className="relative flex items-center justify-center mb-6">
          <span className="absolute bg-white px-3 text-sm text-gray-400">හෝ ඊමේල් හරහා</span>
          <div className="w-full h-px bg-gray-200"></div>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">ඊමේල් ලිපිනය</label>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 px-4 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="example@gmail.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">මුරපදය</label>
            <input
              type="password" required value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 px-4 py-2 border rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-all font-medium disabled:opacity-50 mt-2"
          >
            {loading ? "පිවිසෙමින් පවතී..." : "ලොග් වන්න"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}