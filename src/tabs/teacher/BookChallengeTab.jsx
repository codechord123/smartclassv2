import React, { useState } from "react";
import { BookOpen, ClipboardList, Trash2, Plus } from "lucide-react";
import TurtleRace from "../../components/TurtleRace";

export default function BookChallengeTab({
  students,
  bookRecords,
  onAddBook,
  onDeleteBook,
}) {
  const [selectedStudentId, setSelectedStudentId] = useState(
    students.length > 0 ? students[0].id : 1
  );
  const [teacherBookTitle, setTeacherBookTitle] = useState("");

  const getStudentBookCount = (studentId) =>
    bookRecords.filter((r) => r.studentId === studentId).length;

  const maxCount = Math.max(
    ...students.map((s) => getStudentBookCount(s.id)),
    1
  );

  const handleTeacherAddBook = () => {
    if (!teacherBookTitle.trim()) return;
    const student = students.find((s) => s.id === parseInt(selectedStudentId));
    if (!student) return;
    onAddBook(teacherBookTitle.trim(), student);
    setTeacherBookTitle("");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <TurtleRace count={bookRecords.length} />

      {/* 선생님이 직접 책 기록 추가 */}
      <div className="bg-white rounded-2xl shadow-sm border-2 border-emerald-200 overflow-hidden">
        <div className="p-4 bg-emerald-50 border-b border-emerald-200">
          <h2 className="text-lg font-black text-emerald-800 flex items-center gap-2">
            <Plus className="w-5 h-5" /> 선생님이 직접 책 기록 추가
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            학생 선택 → 책 제목 입력 → 추가
          </p>
        </div>
        <div className="p-4 flex flex-col md:flex-row gap-3">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="p-3 border border-emerald-300 rounded-lg font-bold text-gray-700 outline-none focus:ring-2 focus:ring-emerald-500 md:w-48"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.id}번 {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={teacherBookTitle}
            onChange={(e) => setTeacherBookTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleTeacherAddBook()}
            placeholder="책 제목 입력"
            className="flex-1 p-3 border border-emerald-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-bold"
          />
          <button
            type="button"
            onClick={handleTeacherAddBook}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> 추가
          </button>
        </div>
      </div>

      {/* 학생별 현황 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-emerald-50/30">
          <h2 className="text-lg font-black text-emerald-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> 학생별 책 읽기 현황
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-3 font-bold text-center w-16">번호</th>
                <th className="p-3 font-bold w-32">이름</th>
                <th className="p-3 font-bold text-center w-24">읽은 권수</th>
                <th className="p-3 font-bold">기여도</th>
              </tr>
            </thead>
            <tbody>
              {[...students]
                .map((s) => ({ ...s, bookCount: getStudentBookCount(s.id) }))
                .sort((a, b) => b.bookCount - a.bookCount)
                .map((student) => {
                  const count = student.bookCount;
                  const pct = (count / maxCount) * 100;
                  return (
                    <tr key={student.id} className="border-b border-gray-100 hover:bg-emerald-50/20">
                      <td className="p-3 text-center font-bold text-gray-500">{student.id}</td>
                      <td className="p-3 font-black text-gray-800">{student.name}</td>
                      <td className="p-3 text-center">
                        <span className={`font-black text-lg ${count > 0 ? "text-emerald-700" : "text-gray-300"}`}>
                          {count}권
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-emerald-400 to-emerald-600 h-full rounded-full transition-all duration-500 flex items-center justify-end px-2"
                            style={{ width: `${pct}%` }}
                          >
                            {count > 0 && pct > 15 && (
                              <span className="text-[10px] text-white font-bold">🐢</span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 전체 기록 로그 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-gray-600" /> 전체 기록 로그
          </h2>
          <span className="text-sm text-gray-500 font-bold">총 {bookRecords.length}건</span>
        </div>
        <div className="max-h-80 overflow-y-auto custom-scrollbar">
          {bookRecords.length === 0 ? (
            <p className="p-8 text-center text-gray-400">아직 기록이 없습니다.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {[...bookRecords].reverse().map((r) => (
                <div key={r.id} className="p-3 hover:bg-gray-50 flex items-center justify-between group">
                  <div className="flex items-center gap-3 flex-1 overflow-hidden">
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2 py-1 rounded-lg shrink-0">
                      {r.studentName}
                    </span>
                    <span className="font-medium text-gray-700 truncate">{r.title}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-gray-400">
                      {new Date(r.date).toLocaleDateString("ko-KR")}
                    </span>
                    <button
                      onClick={() => onDeleteBook(r.id)}
                      className="text-gray-300 hover:text-red-500 p-1.5 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
