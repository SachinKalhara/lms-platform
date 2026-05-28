// app/student/dashboard/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../utils/supabase/client";
import { getStudentCourses, enrollInCourse } from "./actions";

// Types
type CourseType = {
  id: string;
  title: string;
  description: string | null;
  price: number;
};

export default function StudentDashboard() {
  const [email, setEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"available" | "enrolled">("available");
  
  const [enrolledCourses, setEnrolledCourses] = useState<CourseType[]>([]);
  const [availableCourses, setAvailableCourses] = useState<CourseType[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const router = useRouter();

  const fetchData = useCallback(async (userEmail: string) => {
    const result = await getStudentCourses(userEmail);
    if (result.success) {
      setEnrolledCourses(result.enrolled);
      setAvailableCourses(result.available);
    }
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user?.email) {
        setEmail(user.email);
        fetchData(user.email);
      } else {
        router.push("/auth/login");
      }
    };
    checkUser();
  }, [fetchData, router]);

  const handleEnroll = async (courseId: string) => {
    if (!email) return;
    setLoading(true);
    setMessage(null);

    const result = await enrollInCourse(courseId, email);
    
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      await fetchData(email); // ලැයිස්තු යාවත්කාලීන කිරීම
      setActiveTab("enrolled"); // ලියාපදිංචි වූ විගස 'මගේ පාඨමාලා' Tab එකට මාරු කිරීම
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

  if (!email) return <div className="p-10 text-center text-gray-500">පූරණය වෙමින් පවතී...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-600">ශිෂ්‍ය පුවරුව (Student Dashboard)</h1>
        <button onClick={handleLogout} className="px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-md hover:bg-red-50 transition">
          පිටවන්න
        </button>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-6">
        
        {/* පණිවිඩ පෙන්වීම */}
        {message && (
          <div className={`mb-6 p-4 rounded-md text-sm font-medium ${message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {message.text}
          </div>
        )}

        {/* Tabs (මෙනුව) */}
        <div className="flex space-x-4 border-b border-gray-200 mb-8">
          <button 
            onClick={() => setActiveTab("available")}
            className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${activeTab === "available" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
          >
            සියලුම පාඨමාලා ({availableCourses.length})
          </button>
          <button 
            onClick={() => setActiveTab("enrolled")}
            className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors ${activeTab === "enrolled" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"}`}
          >
            මගේ පාඨමාලා ({enrolledCourses.length})
          </button>
        </div>

        {/* Available Courses Tab */}
        {activeTab === "available" && (
          <div>
            {availableCourses.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">
                දැනට අලුත් පාඨමාලා කිසිවක් නොමැත.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableCourses.map((course) => (
                  <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                    <div className="p-6 flex-grow">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-3 mb-4">{course.description}</p>
                      <p className="text-indigo-600 font-bold">Rs. {course.price}</p>
                    </div>
                    <div className="p-4 bg-gray-50 border-t border-gray-100">
                      <button 
                        onClick={() => handleEnroll(course.id)}
                        disabled={loading}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md font-medium transition text-sm disabled:opacity-50"
                      >
                        {loading ? "ලියාපදිංචි වෙමින්..." : "ලියාපදිංචි වන්න (Enroll)"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Enrolled Courses Tab */}
        {activeTab === "enrolled" && (
          <div>
            {enrolledCourses.length === 0 ? (
              <div className="text-center p-10 bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">
                ඔබ තවමත් කිසිදු පාඨමාලාවකට ලියාපදිංචි වී නොමැත.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((course) => (
                  <div key={course.id} className="bg-white rounded-xl shadow-sm border border-indigo-100 overflow-hidden flex flex-col ring-1 ring-indigo-50">
                    <div className="p-6 flex-grow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{course.title}</h3>
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">Enrolled</span>
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                    </div>
                    <div className="p-4 bg-indigo-50 border-t border-indigo-100">
                      <button 
                        onClick={() => router.push(`/student/courses/${course.id}`)}
                        className="w-full py-2 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100 rounded-md font-medium transition text-sm shadow-sm"
                      >
                        පාඩම් බලන්න (Start Learning)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}