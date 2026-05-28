// app/admin/users/BulkAddUsers.tsx
"use client";

import { useState, useRef } from "react";
import { addMultipleUsersToWhitelist } from "./actions";

// Modal එක ඇතුළත පෙන්වන තිර 4 (Steps) වෙන් කර හඳුනාගැනීම
type Step = 'INPUT' | 'PREVIEW' | 'PROCESSING' | 'RESULTS';

export default function BulkAddUsers() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>('INPUT');
  
  const [activeTab, setActiveTab] = useState<'paste' | 'csv'>('paste');
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');
  const [textInput, setTextInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  
  // Staging Area එක සඳහා අලුත් States
  const [extractedEmails, setExtractedEmails] = useState<string[]>([]);
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  
  const [results, setResults] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Regex මඟින් ඊමේල් වෙන් කර ගැනීම
  const extractEmails = (text: string) => {
    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
    const matches = text.match(emailRegex);
    return matches ? Array.from(new Set(matches)) : [];
  };

  // 2. Preview (පෙර-දසුන) තිරයට යාම
  const handlePreview = async () => {
    let emailsFound: string[] = [];

    if (activeTab === 'paste') {
      emailsFound = extractEmails(textInput);
    } else if (activeTab === 'csv' && file) {
      const fileContent = await file.text();
      emailsFound = extractEmails(fileContent);
    }

    if (emailsFound.length === 0) {
      alert("කරුණාකර වලංගු ඊමේල් ලිපින ඇතුළත් කරන්න.");
      return;
    }

    setExtractedEmails(emailsFound);
    setSelectedEmails(emailsFound); // ආරම්භයේදී සියලුම ඊමේල් තෝරා (Select) ඇත
    setStep('PREVIEW'); // Preview තිරය පෙන්වීමට මාරු වීම
  };

  // 3. තනි ඊමේල් එකක් තේරීම / ඉවත් කිරීම
  const toggleEmail = (email: string) => {
    setSelectedEmails(prev => 
      prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
    );
  };

  // 4. සියල්ලම තේරීම / ඉවත් කිරීම (Select All)
  const toggleAll = () => {
    if (selectedEmails.length === extractedEmails.length) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(extractedEmails);
    }
  };

  // 5. තෝරාගත් ඊමේල් ටිකට පමණක් Invite යැවීම
  const handleSubmit = async () => {
    if (selectedEmails.length === 0) {
      alert("කරුණාකර අවම වශයෙන් එක් ඊමේල් ලිපිනයක් හෝ තෝරන්න.");
      return;
    }

    setStep('PROCESSING');
    
    try {
      const response = await addMultipleUsersToWhitelist(selectedEmails, role);
      setResults(response);
      setStep('RESULTS');
    } catch (error) {
      alert("දෝෂයක් මතු විය. කරුණාකර නැවත උත්සාහ කරන්න.");
      setStep('PREVIEW');
    }
  };

  const resetForm = () => {
    setIsOpen(false);
    setStep('INPUT');
    setTextInput("");
    setFile(null);
    setExtractedEmails([]);
    setSelectedEmails([]);
    setResults(null);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 font-medium transition-all shadow-sm flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
        සමූහ වශයෙන් එක් කරන්න
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 relative max-h-[90vh] flex flex-col">
            
            <div className="flex justify-between items-center mb-6 shrink-0">
              <h2 className="text-2xl font-bold text-gray-800">
                {step === 'INPUT' ? "සමූහ වශයෙන් Invite කිරීම" : 
                 step === 'PREVIEW' ? "ඊමේල් ලැයිස්තුව තහවුරු කරන්න" : 
                 step === 'RESULTS' ? "ප්‍රතිඵල සාරාංශය" : "කරුණාකර රැඳී සිටින්න..."}
              </h2>
              {step !== 'PROCESSING' && (
                <button onClick={resetForm} className="text-gray-400 hover:text-red-500">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              )}
            </div>

            <div className="overflow-y-auto flex-1 pr-2">
              
              {/* STEP 1: දත්ත ඇතුළත් කිරීමේ තිරය */}
              {step === 'INPUT' && (
                <>
                  <div className="flex border-b mb-6">
                    <button
                      className={`pb-2 px-4 font-medium text-sm transition-all ${activeTab === 'paste' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                      onClick={() => setActiveTab('paste')}
                    >
                      ඊමේල් Paste කරන්න
                    </button>
                    <button
                      className={`pb-2 px-4 font-medium text-sm transition-all ${activeTab === 'csv' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
                      onClick={() => setActiveTab('csv')}
                    >
                      CSV/Text Upload
                    </button>
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">තනතුර (Role) තෝරන්න</label>
                    <select
                      value={role} onChange={(e) => setRole(e.target.value as any)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500"
                    >
                      <option value="STUDENT">Student (සිසුවා)</option>
                      <option value="TEACHER">Teacher (ගුරුවරයා)</option>
                    </select>
                  </div>

                  {activeTab === 'paste' ? (
                    <div className="mb-2">
                      <textarea
                        rows={6} value={textInput} onChange={(e) => setTextInput(e.target.value)}
                        placeholder="student1@gmail.com, student2@gmail.com..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 font-mono text-sm"
                      />
                    </div>
                  ) : (
                    <div className="mb-2 border-2 border-dashed border-gray-300 p-8 text-center rounded-lg bg-gray-50">
                      <input 
                        type="file" accept=".csv, .txt" ref={fileInputRef}
                        onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden"
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700"
                      >
                        ගොනුව තෝරන්න
                      </button>
                      <p className="mt-2 text-sm text-gray-500">
                        {file ? <span className="font-bold text-indigo-600">{file.name}</span> : "CSV හෝ TXT ගොනුවක් පමණි"}
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: තෝරාගැනීමේ Preview තිරය (අලුත් Checkbox පහසුකම) */}
              {step === 'PREVIEW' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                    <span className="text-sm text-indigo-800 font-medium">
                      මුළු ඊමේල් ගණන: <strong>{extractedEmails.length}</strong> | තෝරාගත් ගණන: <strong>{selectedEmails.length}</strong>
                    </span>
                    <button 
                      onClick={toggleAll}
                      className="text-sm font-bold text-indigo-600 hover:text-indigo-800 underline"
                    >
                      {selectedEmails.length === extractedEmails.length ? "සියල්ල ඉවත් කරන්න" : "සියල්ල තෝරන්න"}
                    </button>
                  </div>

                  <div className="border rounded-md max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="p-3 border-b w-10 text-center">
                            <input 
                              type="checkbox" 
                              checked={selectedEmails.length === extractedEmails.length && extractedEmails.length > 0}
                              onChange={toggleAll}
                              className="w-4 h-4 text-indigo-600 rounded border-gray-300"
                            />
                          </th>
                          <th className="p-3 border-b text-gray-600">හඳුනාගත් ඊමේල් ලිපින</th>
                        </tr>
                      </thead>
                      <tbody>
                        {extractedEmails.map((email, idx) => (
                          <tr key={idx} className={`border-b last:border-0 hover:bg-gray-50 cursor-pointer ${selectedEmails.includes(email) ? 'bg-indigo-50/30' : ''}`} onClick={() => toggleEmail(email)}>
                            <td className="p-3 text-center">
                              <input 
                                type="checkbox"
                                checked={selectedEmails.includes(email)}
                                onChange={() => toggleEmail(email)}
                                className="w-4 h-4 text-indigo-600 rounded border-gray-300 pointer-events-none"
                              />
                            </td>
                            <td className={`p-3 font-medium ${selectedEmails.includes(email) ? 'text-gray-800' : 'text-gray-400 line-through'}`}>
                              {email}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* STEP 3 & 4 (Processing & Results - පෙර කේතයට සමානයි) */}
              {step === 'PROCESSING' && (
                <div className="flex flex-col items-center justify-center py-12">
                  <svg className="animate-spin h-10 w-10 text-indigo-600 mb-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  <p className="text-gray-600 font-medium text-center">ආරක්ෂිතව Invite යවමින් පවතී...<br/>මෙයට සුළු වේලාවක් ගතවිය හැක.</p>
                </div>
              )}

              {step === 'RESULTS' && results && (
                <div className="space-y-6">
                  <div className="flex justify-center gap-4 text-sm">
                    <div className="p-4 bg-blue-50 text-blue-800 rounded-lg border border-blue-100 flex-1 text-center">
                      <span className="block text-2xl font-black">{results.total}</span> යැවූ ගණන
                    </div>
                    <div className="p-4 bg-green-50 text-green-800 rounded-lg border border-green-100 flex-1 text-center">
                      <span className="block text-2xl font-black">{results.successful}</span> සාර්ථකයි
                    </div>
                    <div className="p-4 bg-red-50 text-red-800 rounded-lg border border-red-100 flex-1 text-center">
                      <span className="block text-2xl font-black">{results.failed}</span> අසාර්ථකයි
                    </div>
                  </div>

                  {results.failed > 0 && (
                    <div className="bg-white p-4 rounded-lg border border-red-200 shadow-sm">
                      <h4 className="font-bold text-red-800 mb-3 border-b pb-2">අසාර්ථක වූ ඊමේල් ලැයිස්තුව</h4>
                      <ul className="text-sm text-red-600 max-h-40 overflow-y-auto space-y-2">
                        {results.errors.map((err: any, idx: number) => (
                          <li key={idx} className="flex flex-col sm:flex-row sm:justify-between bg-red-50 p-2 rounded">
                            <strong className="truncate">{err.email}</strong> 
                            <span className="opacity-80 text-xs sm:text-sm">{err.reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Footer Buttons */}
            <div className="pt-6 mt-2 flex justify-end gap-3 shrink-0 border-t bg-white">
              {step !== 'PROCESSING' && step !== 'RESULTS' && (
                <button 
                  onClick={step === 'PREVIEW' ? () => setStep('INPUT') : resetForm} 
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-all"
                >
                  {step === 'PREVIEW' ? "පසුපසට (Back)" : "අවලංගු කරන්න"}
                </button>
              )}
              
              {step === 'INPUT' && (
                <button 
                  onClick={handlePreview} disabled={(activeTab === 'paste' && !textInput) || (activeTab === 'csv' && !file)}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium transition-all disabled:opacity-50"
                >
                  පෙර-දසුන බලන්න (Preview)
                </button>
              )}

              {step === 'PREVIEW' && (
                <button 
                  onClick={handleSubmit} disabled={selectedEmails.length === 0}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium transition-all disabled:opacity-50"
                >
                  තෝරාගත් ({selectedEmails.length}) යවන්න
                </button>
              )}

              {step === 'RESULTS' && (
                <button 
                  onClick={resetForm} 
                  className="px-6 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 font-medium transition-all w-full sm:w-auto"
                >
                  අවසන් කරන්න
                </button>
              )}
            </div>
            
          </div>
        </div>
      )}
    </>
  );
}