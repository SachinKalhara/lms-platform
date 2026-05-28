// app/page.tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-4xl w-full text-center space-y-8">
        
        {/* ප්‍රධාන සිරස්තලය */}
        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight">
          LMS Platform එකට <span className="text-indigo-600">සාදරයෙන් පිළිගනිමු!</span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
          ඔබගේ ඉගෙනුම් කටයුතු සහ ඉගැන්වීම් කටයුතු වඩාත් පහසු කරන නවීනතම ඩිජිටල් පන්තිකාමරය.
        </p>
        
        {/* Login සහ Sign Up බොත්තම් */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <Link 
            href="/auth/login" 
            className="px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition shadow-md flex items-center justify-center gap-2"
          >
            ඇතුළත් වන්න (Login)
          </Link>
        </div>

      </div>
    </div>
  );
}