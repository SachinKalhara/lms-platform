"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";
import { createCourse, getTeacherCourses } from "./actions";

// TypeScript සඳහා දත්තවල හැඩය (Type) හඳුන්වා දීම
type CourseType = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  isPublished: boolean;
};

export default function TeacherDashboard() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  // any වෙනුවට CourseType යොදා ඇත
  const [courses, setCourses] = useState<CourseType[]>([]); 
  const router = useRouter();

  const fetchCourses = async (userEmail: string) => {
    const result = await getTeacherCourses(userEmail);
    if (result.success) {
      setCourses(result.courses);
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user?.email) {
        setEmail(user.email);
        fetchCourses(user.email);
      } else {
        router.push("/auth/login");
      }
    };
    fetchUser();
  }, [router]);

  const handleCreateCourse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await createCourse(formData, email);

    if (result.success) {
      setMessage({ type: "success", text: result.message });
      (document.getElementById("courseForm") as HTMLFormElement).reset();
      await fetchCourses(email); 
    } else {
      setMessage({ type: "error", text: result.message });
    }
    
    setLoading(false);
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
  };

  if (!email) return <div className="p-10 text-center text-gray-500">පූරණය වෙමින් පවතී (Loading)...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">ගුරු පුවරුව (Teacher Dashboard)</h1>
        <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition">
          පිටවන්න (Log Out)
        </button>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-8 space-y-10">
        
        {/* පාඨමාලාව සාදන කොටස */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">නව පාඨමාලාවක් සාදන්න</h2>
          <form id="courseForm" onSubmit={handleCreateCourse} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">පාඨමාලාවේ නම (Title)</label>
              <input type="text" name="title" required className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" placeholder="උදා: React.js මුල සිට සරලව" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">විස්තරය (Description)</label>
              <textarea name="description" rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" placeholder="මෙම පාඨමාලාව පිළිබඳ කෙටි හැඳින්වීමක්..."></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">මිල (Price - රුපියල්)</label>
              <input type="number" name="price" defaultValue={0} min={0} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500" />
            </div>
            {message && (
              <div className={`p-3 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message.text}</div>
            )}
            <button type="submit" disabled={loading} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition disabled:opacity-50">
              {loading ? "සාදමින් පවතී..." : "පාඨමාලාව සාදන්න"}
            </button>
          </form>
        </div>

        {/* පාඨමාලා ලැයිස්තුව පෙන්වන කොටස (Cards) */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">ඔබගේ පාඨමාලා ({courses.length})</h2>
          
          {courses.length === 0 ? (
            <div className="bg-white p-10 rounded-xl border border-dashed border-gray-300 text-center text-gray-500">
              ඔබ තවමත් කිසිදු පාඨමාලාවක් සාදා නොමැත.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition">
                  <div className="p-6 flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-2">{course.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${course.isPublished ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                        {course.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-3 mb-4">{course.description}</p>
                    <p className="text-indigo-600 font-semibold text-lg">Rs. {course.price}</p>
                  </div>
                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                    <button 
                      onClick={() => router.push(`/teacher/courses/${course.id}`)}
                      className="w-full py-2 bg-white border border-indigo-200 text-indigo-600 rounded-md hover:bg-indigo-50 font-medium transition text-sm"
                    >
                      පාඩම් එකතු කරන්න (Manage)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}