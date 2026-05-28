// app/admin/users/UsersTable.tsx
"use client";

import { useState } from "react";
import DeleteUserButton from "./DeleteUserButton";
import { sendBulkInvitesAction, deleteBulkStudentsAction } from "./actions";

export default function UsersTable({ users }: { users: any[] }) {
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  // පද්ධතියේ සිටින සිසුන්ගේ ඊමේල් පමණක් වෙන් කර ගැනීම (Select All සඳහා)
  const studentEmails = users.filter(u => u.role === 'STUDENT').map(u => u.email);

  const handleSelectAll = () => {
    if (selectedEmails.length === studentEmails.length) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(studentEmails);
    }
  };

  const toggleEmail = (email: string) => {
    setSelectedEmails(prev =>
      prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
    );
  };

  // 1. තෝරාගත් අයට Invite යැවීමේ ක්‍රියාවලිය
  const handleBulkInvite = async () => {
    if (!window.confirm(`තෝරාගත් සිසුන් ${selectedEmails.length} දෙනාට Invite ඊමේල් යැවීමට අවශ්‍යද?`)) return;
    
    setIsProcessing(true);
    try {
      const result = await sendBulkInvitesAction(selectedEmails);
      alert(`සාර්ථකයි: ${result.successful} | අසාර්ථකයි: ${result.failed}`);
      setSelectedEmails([]); // යවා අවසන් වූ පසු Checkboxes හිස් කිරීම
    } catch (error) {
      alert("දෝෂයක් මතු විය.");
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. තෝරාගත් සිසුන්ව මකා දැමීමේ ක්‍රියාවලිය
  const handleBulkDelete = async () => {
    if (!window.confirm(`අවවාදයි! තෝරාගත් සිසුන් ${selectedEmails.length} දෙනාව පද්ධතියෙන් සම්පූර්ණයෙන්ම ඉවත් කිරීමට ඔබට විශ්වාසද?`)) return;
    
    setIsProcessing(true);
    try {
      const result = await deleteBulkStudentsAction(selectedEmails);
      if (result.success) {
        alert(result.message);
        setSelectedEmails([]);
      } else {
        alert(`දෝෂයකි: ${result.message}`);
      }
    } catch (error) {
      alert("දෝෂයක් මතු විය.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 relative">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">පද්ධතියේ ලියාපදිංචි පරිශීලකයින් ({users.length})</h2>
      </div>

      {/* Bulk Actions Menu (සිසුන් එකක් හෝ තේරූ විට පමණක් මතු වේ) */}
      {selectedEmails.length > 0 && (
        <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex flex-wrap items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4">
          <span className="text-indigo-800 font-semibold text-sm">
            සිසුන් {selectedEmails.length} දෙනෙකු තෝරාගෙන ඇත
          </span>
          <div className="flex gap-3">
            <button
              onClick={handleBulkInvite} disabled={isProcessing}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2 shadow-sm"
            >
              ✉️ Invite යවන්න
            </button>
            <button
              onClick={handleBulkDelete} disabled={isProcessing}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 disabled:opacity-50 transition-all flex items-center gap-2 shadow-sm"
            >
              🗑️ මකා දමන්න
            </button>
          </div>
        </div>
      )}
      
      <div className="overflow-x-auto border rounded-md">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
            <tr>
              <th className="p-3 w-12 text-center">
                {/* Select All Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedEmails.length === studentEmails.length && studentEmails.length > 0}
                  onChange={handleSelectAll}
                  disabled={studentEmails.length === 0 || isProcessing}
                  className="w-4 h-4 text-indigo-600 rounded border-gray-300 cursor-pointer disabled:opacity-50"
                  title="සියලුම සිසුන් තෝරන්න"
                />
              </th>
              <th className="p-3">ඊමේල් ලිපිනය</th>
              <th className="p-3">තනතුර (Role)</th>
              <th className="p-3">එක් කළ දිනය</th>
              <th className="p-3 text-right">ක්‍රියාවන්</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-gray-500">
                  කිසිදු පරිශීලකයෙක් තවමත් පද්ධතියේ නොමැත.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isStudent = user.role === 'STUDENT';
                const isSelected = selectedEmails.includes(user.email);

                return (
                  <tr key={user.id} className={`border-b border-gray-100 transition-all ${isSelected ? 'bg-indigo-50/50' : 'hover:bg-gray-50'}`}>
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleEmail(user.email)}
                        disabled={!isStudent || isProcessing}
                        className={`w-4 h-4 rounded border-gray-300 ${!isStudent ? 'opacity-30 cursor-not-allowed bg-gray-200' : 'text-indigo-600 cursor-pointer'}`}
                        title={!isStudent ? "ගුරුවරුන්ව සමූහ වශයෙන් තේරිය නොහැක" : ""}
                      />
                    </td>
                    <td className="p-3 font-medium text-gray-800">{user.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                        user.role === 'TEACHER' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString('si-LK')}
                    </td>
                    <td className="p-3 text-right">
                      {user.role !== 'ADMIN' && (
                        <DeleteUserButton email={user.email} />
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}