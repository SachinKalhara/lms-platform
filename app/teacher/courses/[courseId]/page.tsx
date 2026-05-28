// app/teacher/courses/[courseId]/page.tsx
import { prisma } from "../../../../utils/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import AddLessonForm from "./AddLessonForm";

// 1. Type එක Promise එකක් ලෙස නිවැරදි කිරීම
export default async function CourseManagementPage({ 
  params 
}: { 
  params: Promise<{ courseId: string }> 
}) {
  
  // 2. අතිශය වැදගත්: params Promise එක await කර දිග හැර ගැනීම (Resolve කිරීම)
  const resolvedParams = await params;
  const courseId = resolvedParams.courseId;

  // 3. දැන් කිසිදු දෝෂයකින් තොරව Database එකෙන් දත්ත ගත හැක
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      lessons: { orderBy: { orderIndex: 'asc' } }
    }
  });

  if (!course) return notFound();

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <nav className="bg-white shadow-sm px-6 py-4 flex items-center gap-4">
        <Link href="/teacher/dashboard" className="text-gray-500 hover:text-indigo-600 transition font-medium">
          ← ආපසු (Back)
        </Link>
        <h1 className="text-xl font-bold text-gray-800">පාඨමාලා කළමනාකරණය</h1>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* වම් පස: අලුත් Client Component Form එක */}
        <div className="lg:col-span-1">
          <AddLessonForm courseId={course.id} />
        </div>

        {/* දකුණු පස: දැනට ඇති පාඩම් ලැයිස්තුව පෙන්වීම */}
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
                {course.lessons.map((lesson, index) => (
                  <div key={lesson.id} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between hover:bg-gray-50 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-700 font-bold rounded-full flex items-center justify-center shrink-0">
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