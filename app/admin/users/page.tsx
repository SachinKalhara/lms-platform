// app/admin/users/page.tsx
import { prisma } from "../../../utils/prisma";
import { addUserToWhitelist } from "./actions";
import BulkAddUsers from "./BulkAddUsers";
import UsersTable from "./UsersTable"; // අලුතින් හැදූ Interactive වගුව Import කර ඇත

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* නව පරිශීලකයින් Database එකට එකතු කරන කොටස */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h2 className="text-xl font-bold text-gray-800">නව පරිශීලකයින් එකතු කිරීම (Database)</h2>
            <BulkAddUsers />
          </div>

          <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">තනි පරිශීලකයෙක් එකතු කිරීම</h3>
            <form action={addUserToWhitelist} className="flex flex-col sm:flex-row gap-4">
              <input
                type="email" name="email" required placeholder="ඊමේල් ලිපිනය"
                className="flex-1 px-4 py-2 border rounded-md focus:ring-indigo-500 text-sm"
              />
              <select name="role" className="px-4 py-2 border rounded-md focus:ring-indigo-500 text-sm bg-white">
                <option value="STUDENT">Student (සිසුවා)</option>
                <option value="TEACHER">Teacher (ගුරුවරයා)</option>
              </select>
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium transition-all text-sm whitespace-nowrap shadow-sm"
              >
                එකතු කරන්න (Add)
              </button>
            </form>
          </div>
          
        </div>

        {/* ලියාපදිංචි වී ඇති පරිශීලකයින් පෙන්වන Interactive දත්ත වගුව */}
        <UsersTable users={users} />

      </div>
    </div>
  );
}