// app/admin/users/page.tsx
"use client";

import { useState } from "react";
import { addUserToWhitelist } from "./actions"; // අලුත් Server Action එක ගෙන්වා ගැනීම

export default function AdminManageUsersPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form එක Submit කරනවිට ක්‍රියාත්මක වන කොටස
  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    setMessage(null);

    // Server Action එකට දත්ත යැවීම
    const result = await addUserToWhitelist(formData);

    if (result.success) {
      setMessage({ type: "success", text: result.message });
      // සාර්ථක වූ පසු Email කොටුව හිස් කිරීම
      const form = document.getElementById("addUserForm") as HTMLFormElement;
      form.reset();
    } else {
      setMessage({ type: "error", text: result.message });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">පරිශීලකයින් කළමනාකරණය</h1>
          <p className="text-gray-600 mt-2">පද්ධතියට නව ගුරුවරුන් සහ සිසුන් ඇතුළත් කරන්න (Whitelist)</p>
        </div>

        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">නව පරිශීලකයෙකු එකතු කරන්න</h2>

          {/* onSubmit වෙනුවට දැන් තියෙන්නේ action */}
          <form id="addUserForm" action={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Email ලිපිනය</label>
                <input
                  type="email"
                  name="email" // FormData එකෙන් අල්ලගන්න name එක අනිවාර්යයි
                  required
                  placeholder="student@example.com"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">තනතුර (Role)</label>
                <select
                  name="role" // FormData එකෙන් අල්ලගන්න name එක අනිවාර්යයි
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="STUDENT">සිසුවෙක් (Student)</option>
                  <option value="TEACHER">ගුරුවරයෙක් (Teacher)</option>
                </select>
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                {message.text}
              </div>
            )}

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition"
              >
                {loading ? "එකතු කරමින් පවතී..." : "පද්ධතියට එකතු කරන්න"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}