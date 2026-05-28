// app/teacher/courses/[courseId]/AddLessonForm.tsx
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation"; // අලුතින් එක් කරන ලදී
import { addLesson } from "./actions";

export default function AddLessonForm({ courseId }: { courseId: string }) {
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter(); // අලුතින් එක් කරන ලදී

  const handleAddLesson = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await addLesson(formData, courseId);

      if (result.success) {
        alert("✅ " + result.message);
        formRef.current?.reset();
        
        // අතිශය වැදගත්: අලුත් පාඩම වහාම තිරයේ පෙන්වීමට Client-side එක Refresh කිරීම
        router.refresh(); 
      } else {
        alert(`❌ දෝෂයකි: ${result.message}`);
      }
    } catch (error) {
      alert("⚠️ Server එක සමඟ සම්බන්ධ වීමේ දෝෂයක් මතු විය.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
      <h2 className="text-lg font-bold text-gray-800 mb-4">නව පාඩමක්/වීඩියෝවක් එක් කරන්න</h2>
      <form ref={formRef} onSubmit={handleAddLesson} className="space-y-4">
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
        
        <button type="submit" disabled={loading} className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition disabled:opacity-50">
          {loading ? "එක් කරමින්..." : "පාඩම පද්ධතියට එක් කරන්න"}
        </button>
      </form>
    </div>
  );
}