// app/admin/users/DeleteUserButton.tsx
"use client";

import { useState } from "react";
import { deleteUserAction, getTeacherDeleteInfo } from "./actions";

export default function DeleteUserButton({ email }: { email: string }) {
  const [isChecking, setIsChecking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [courseCount, setCourseCount] = useState(0);
  const [otherTeachers, setOtherTeachers] = useState<any[]>([]);
  const [selectedAction, setSelectedAction] = useState<'reassign' | 'delete_all'>('reassign');
  const [selectedTeacherId, setSelectedTeacherId] = useState("");

  const handleInitialClick = async () => {
    setIsChecking(true);
    
    // 1. මකා දැමීමට පෙර පාඨමාලා තිබේදැයි පරීක්ෂා කිරීම
    const info = await getTeacherDeleteInfo(email);
    setIsChecking(false);

    if (!info.success) {
      alert(info.message);
      return;
    }

    // 2. පාඨමාලා තිබෙන ගුරුවරයෙක් නම් Modal එක පෙන්වීම
    if (info.needsAction) {
      setCourseCount(info.courseCount || 0);
      setOtherTeachers(info.otherTeachers || []);
      if (info.otherTeachers && info.otherTeachers.length > 0) {
        setSelectedTeacherId(info.otherTeachers[0].id);
      }
      setShowModal(true);
    } else {
      // 3. ශිෂ්‍යයෙක් හෝ පාඨමාලා නැති අයෙක් නම් කෙලින්ම මකා දැමීම
      const confirmDelete = window.confirm("මෙම පරිශීලකයාව සම්පූර්ණයෙන්ම ඉවත් කිරීමට ඔබට විශ්වාසද?");
      if (confirmDelete) {
        executeDelete();
      }
    }
  };

  const executeDelete = async (action?: 'delete_all' | 'reassign', teacherId?: string) => {
    setIsDeleting(true);
    try {
      const result = await deleteUserAction(email, action, teacherId);
      if (result.success) {
        alert(result.message);
        setShowModal(false);
      } else {
        alert(`දෝෂයකි: ${result.message}`);
      }
    } catch (err) {
      alert("සේවාදායකයේ (Server) දෝෂයක් මතු විය.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleModalConfirm = () => {
    if (selectedAction === 'reassign' && !selectedTeacherId) {
      alert("කරුණාකර පවරන අලුත් ගුරුවරයා තෝරන්න!");
      return;
    }
    executeDelete(selectedAction, selectedTeacherId);
  };

  return (
    <>
      <button
        onClick={handleInitialClick}
        disabled={isChecking || isDeleting}
        className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded-md text-sm font-medium transition-all disabled:opacity-50"
      >
        {isChecking ? "පරීක්ෂා කරමින්..." : isDeleting ? "මකමින්..." : "මකන්න (Delete)"}
      </button>

      {/* Tailwind CSS අලංකාර Modal එක */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 relative">
            <h3 className="text-xl font-bold text-gray-800 mb-2">පද්ධතියේ දත්ත ආරක්ෂා කිරීම</h3>
            <p className="text-sm text-gray-600 mb-6">
              ඔබ මකා දැමීමට යන ගුරුවරයා යටතේ දැනට <strong>පාඨමාලා {courseCount} ක්</strong> පවතී. කරුණාකර එම පාඨමාලා සඳහා සිදු කළ යුතු ක්‍රියාව තෝරන්න.
            </p>

            <div className="space-y-4 mb-6">
              {/* Option 1: Reassign */}
              <label className={`block p-4 border rounded-lg cursor-pointer transition-all ${selectedAction === 'reassign' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'}`}>
                <div className="flex items-center">
                  <input 
                    type="radio" name="courseAction" value="reassign"
                    checked={selectedAction === 'reassign'}
                    onChange={() => setSelectedAction('reassign')}
                    className="w-4 h-4 text-indigo-600"
                  />
                  <span className="ml-3 font-medium text-gray-800">වෙනත් ගුරුවරයෙකුට පවරන්න</span>
                </div>
                {selectedAction === 'reassign' && (
                  <div className="mt-3 ml-7">
                    {otherTeachers.length > 0 ? (
                      <select 
                        className="w-full text-sm p-2 border border-gray-300 rounded-md"
                        value={selectedTeacherId}
                        onChange={(e) => setSelectedTeacherId(e.target.value)}
                      >
                        {otherTeachers.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.email} {t.firstName ? `(${t.firstName})` : ''}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-red-600 font-medium">පද්ධතියේ වෙනත් ගුරුවරුන් නොමැත. කරුණාකර පාඨමාලා මකා දමන්න.</p>
                    )}
                  </div>
                )}
              </label>

              {/* Option 2: Delete All */}
              <label className={`block p-4 border rounded-lg cursor-pointer transition-all ${selectedAction === 'delete_all' ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}>
                <div className="flex items-center">
                  <input 
                    type="radio" name="courseAction" value="delete_all"
                    checked={selectedAction === 'delete_all'}
                    onChange={() => setSelectedAction('delete_all')}
                    className="w-4 h-4 text-red-600"
                  />
                  <span className="ml-3 font-medium text-red-800">පාඨමාලා සමඟම මකා දමන්න</span>
                </div>
              </label>
            </div>

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => setShowModal(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                අවලංගු කරන්න
              </button>
              <button 
                onClick={handleModalConfirm}
                disabled={isDeleting || (selectedAction === 'reassign' && otherTeachers.length === 0)}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md disabled:opacity-50"
              >
                {isDeleting ? "ක්‍රියාත්මක වෙමින් පවතී..." : "තහවුරු කරන්න"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}