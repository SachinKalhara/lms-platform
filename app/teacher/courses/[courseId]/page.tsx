"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { getCourseDetails, addLesson } from "./actions";

// TypeScript සඳහා දත්තවල හැඩය (Types) හඳුන්වා දීම
type LessonType = {
  id: string;
  title: string;
  videoUrl: string | null;
  content: string | null;
};

type CourseWithLessonsType = {
  id: string;
  title: string;
  description: string | null;
  lessons: LessonType[];
};

export default function CourseManagementPage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  const [course, setCourse] = useState<CourseWithLessonsType | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // useCallback හරහා Function එක ස්ථාවර (Memoize) කිරීම
  const fetchCourseData = useCallback(async () => {
    const result = await getCourseDetails(courseId);
    if (result.success) {
      setCourse(result.course);
    }
  }, [courseId]);

  // දැන් කිසිදු ESLint Error එකක් නොපෙන්වයි
  useEffect(() => {
    fetchCourseData();
  }, [fetchCourseData]);

  const handleAddLesson = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await addLesson(formData, courseId);

    if (result.success) {
      setMessage({ type: "success", text: result.message });
      (document.getElementById("lessonForm") as HTMLFormElement).reset();
      await fetchCourseData(); 
    } else {
      setMessage({ type: "error", text: result.message });
    }
    
    setLoading(false);
  };

  if (!course) return <div className="p-10 text-center text-gray-500">පූරණය වෙමින් පවතී (Loading)...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* ඉහළ මෙනුව */}
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center gap-4">
        <button 
          onClick={() => router.push("/teacher/dashboard")}
          className="text-gray-500 hover:text-indigo-600 transition font-medium"
        >
          ← ආපසු (Back)
        </button>
        <h1 className="text-xl font-bold text-gray-800">පාඨමාලා කළමනාකරණය</h1>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* වම් පස: අලුත් පාඩමක් එකතු කිරීමේ Form එක */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">නව පාඩමක්/වීඩියෝවක් එක් කරන්න</h2>
            <form id="lessonForm" onSubmit={handleAddLesson} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">පාඩමේ නම</label>
                <input type="text" name="title" required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500" placeholder="උදා: 1 වන පාඩම - හැඳින්වීම" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube Video URL (විකල්ප)</label>
                <input type="url" name="videoUrl" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500" placeholder="https://youtube.com/..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">පාඩමේ අන්තර්ගතය / සටහන්</label>
                <textarea name="content" rows={4} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500" placeholder="සිසුන්ට කියවීමට ඇති දේවල්..."></textarea>
              </div>
              
              {message && (
                <div className={`p-2 rounded-md text-sm ${message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message.text}</div>
              )}
              
              <button type="submit" disabled={loading} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition disabled:opacity-50">
                {loading ? "එක් කරමින්..." : "පාඩම පද්ධතියට එක් කරන්න"}
              </button>
            </form>
          </div>
        </div>

        {/* දකුණු පස: දැනට ඇති පාඩම් ලැයිස්තුව */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{course.title}</h2>
            <p className="text-gray-500 mb-6">{course.description}</p>
            
            <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">ඇතුළත් කර ඇති පාඩම් ({course.lessons.length})</h3>
            
            {course.lessons.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-gray-200 rounded-lg text-center text-gray-500">
                මෙම පාඨමාලාවට තවමත් පාඩම් කිසිවක් එක් කර නොමැත. වම් පසින් නව පාඩමක් එක් කරන්න.
              </div>
            ) : (
              <div className="space-y-3">
                {course.lessons.map((lesson: LessonType, index: number) => (
                  <div key={lesson.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-700 font-bold rounded-full flex items-center justify-center">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-800">{lesson.title}</h4>
                        {lesson.videoUrl && <span className="text-xs text-red-500 font-medium">▶ Video ඇතුළත් කර ඇත</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}