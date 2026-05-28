// app/student/courses/[courseId]/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "../../../../utils/supabase/client";
import { getStudentCourseDetails, markLessonAsComplete } from "./actions";

// Types
type LessonType = {
  id: string;
  title: string;
  videoUrl: string | null;
  content: string | null;
};

type CourseType = {
  id: string;
  title: string;
  description: string | null;
  lessons: LessonType[];
};

export default function StudentCoursePage() {
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;
  const [email, setEmail] = useState<string | null>(null);

  const [course, setCourse] = useState<CourseType | null>(null);
  const [activeLesson, setActiveLesson] = useState<LessonType | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Progress සඳහා අලුත් States
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [completing, setCompleting] = useState(false);

  const fetchCourseData = useCallback(async (userEmail: string) => {
    const result = await getStudentCourseDetails(courseId, userEmail);
    if (result.success && result.course) {
      setCourse(result.course);
      setProgress(result.progressPercentage || 0);
      setCompletedLessons(result.completedLessonIds || []);
      
      // පළමු පාඩම හෝ අවසන් නොකළ පළමු පාඩම තෝරා පෙන්වීම
      if (result.course.lessons.length > 0) {
        const firstUnfinished = result.course.lessons.find(l => !(result.completedLessonIds || []).includes(l.id));
        setActiveLesson(firstUnfinished || result.course.lessons[0]);
      }
    } else {
      setError(result.message);
    }
  }, [courseId]);

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user?.email) {
        setEmail(user.email);
        fetchCourseData(user.email);
      } else {
        router.push("/auth/login");
      }
    };
    checkUser();
  }, [fetchCourseData, router]);

  const getEmbedUrl = (url: string | null) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : url;
  };

  // 'අවසන් කළා' බොත්තම එබූ විට සිදුවන ක්‍රියාවලිය
  const handleComplete = async () => {
    if (!activeLesson || !email) return;
    setCompleting(true);
    
    const result = await markLessonAsComplete(activeLesson.id, courseId, email);
    if (result.success) {
      // දත්ත සමුදායෙන් අලුත් දත්ත නැවත ගෙන්වා ගැනීම
      await fetchCourseData(email);
    } else {
      alert(result.message);
    }
    setCompleting(false);
  };

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">ප්‍රවේශය ප්‍රතික්ෂේප විය!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button onClick={() => router.push("/student/dashboard")} className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition">
            ආපසු පුවරුවට (Dashboard)
          </button>
        </div>
      </div>
    );
  }

  if (!course) return <div className="p-10 text-center text-gray-500">පාඩම් පූරණය වෙමින් පවතී (Loading)...</div>;

  const isCurrentLessonCompleted = activeLesson ? completedLessons.includes(activeLesson.id) : false;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ඉහළ මෙනුව සහ Progress Bar එක */}
      <nav className="bg-white shadow-sm px-6 py-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button onClick={() => router.push("/student/dashboard")} className="text-gray-500 hover:text-indigo-600 transition font-medium">
              ← ආපසු
            </button>
            <h1 className="text-xl font-bold text-gray-800 line-clamp-1">{course.title}</h1>
          </div>
          
          {/* Progress Bar (ප්‍රගති තීරුව) */}
          <div className="w-full md:w-64 flex items-center gap-3">
            <span className="text-sm font-bold text-indigo-700 whitespace-nowrap">{Math.round(progress)}% අවසන්</span>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 gap-6 mt-4">
        
        {/* වම් පස: වීඩියෝව සහ සටහන් */}
        <div className="w-full lg:w-2/3 flex flex-col gap-6">
          {activeLesson ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
              
              {activeLesson.videoUrl ? (
                <div className="relative w-full aspect-video bg-black">
                  <iframe 
                    src={getEmbedUrl(activeLesson.videoUrl) || ""} 
                    className="absolute top-0 left-0 w-full h-full"
                    allowFullScreen
                    title={activeLesson.title}
                  ></iframe>
                </div>
              ) : (
                <div className="w-full aspect-video bg-gray-100 flex items-center justify-center text-gray-500 border-b border-gray-200">
                  මෙම පාඩමට වීඩියෝවක් ඇතුළත් කර නොමැත.
                </div>
              )}
              
              <div className="p-6 flex-grow">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{activeLesson.title}</h2>
                {activeLesson.content ? (
                  <div className="prose max-w-none text-gray-700 whitespace-pre-wrap mb-8">
                    {activeLesson.content}
                  </div>
                ) : (
                  <p className="text-gray-500 italic mb-8">මෙම පාඩම සඳහා විශේෂ සටහන් කිසිවක් එක් කර නොමැත.</p>
                )}
              </div>

              {/* අලුතින් එක් කළ 'අවසන් කළා' බොත්තම */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                {isCurrentLessonCompleted ? (
                  <button disabled className="px-6 py-2.5 bg-green-100 text-green-800 font-bold rounded-md flex items-center gap-2 cursor-default">
                    ✅ මෙම පාඩම අවසන් කර ඇත
                  </button>
                ) : (
                  <button 
                    onClick={handleComplete} 
                    disabled={completing}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition flex items-center gap-2 disabled:opacity-50"
                  >
                    {completing ? "සටහන් කරමින්..." : "⭕ පාඩම අවසන් කළා යැයි සලකුණු කරන්න"}
                  </button>
                )}
              </div>

            </div>
          ) : (
             <div className="bg-white p-10 rounded-xl shadow-sm border border-gray-200 text-center text-gray-500">
               කරුණාකර දකුණු පස ඇති ලැයිස්තුවෙන් පාඩමක් තෝරන්න.
             </div>
          )}
        </div>

        {/* දකුණු පස: පාඩම් ලැයිස්තුව */}
        <div className="w-full lg:w-1/3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 sticky top-6 overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <h3 className="font-bold text-gray-800">පාඩම් ලැයිස්තුව ({course.lessons.length})</h3>
            </div>
            
            <div className="overflow-y-auto flex-grow p-2 space-y-2">
              {course.lessons.length === 0 ? (
                <p className="text-sm text-gray-500 text-center p-4">ගුරුවරයා තවමත් පාඩම් එක් කර නොමැත.</p>
              ) : (
                course.lessons.map((lesson, index) => {
                  const isDone = completedLessons.includes(lesson.id);
                  const isActive = activeLesson?.id === lesson.id;
                  
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLesson(lesson)}
                      className={`w-full text-left p-4 rounded-lg border transition flex gap-3 items-start ${isActive ? "bg-indigo-50 border-indigo-200 ring-1 ring-indigo-500" : "bg-white border-transparent hover:bg-gray-50"}`}
                    >
                      <div className={`w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full text-xs font-bold mt-0.5 ${isDone ? "bg-green-500 text-white" : (isActive ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700")}`}>
                        {isDone ? "✓" : index + 1}
                      </div>
                      <div>
                        <p className={`font-medium text-sm line-clamp-2 ${isDone ? "text-gray-500 line-through" : (isActive ? "text-indigo-900" : "text-gray-700")}`}>
                          {lesson.title}
                        </p>
                        {lesson.videoUrl && !isDone && <p className="text-xs text-red-500 mt-1 font-medium">▶ වීඩියෝවක් ඇත</p>}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}