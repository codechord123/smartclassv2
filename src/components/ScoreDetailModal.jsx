import React from "react";
import {
  getCumulativeScore,
  getCheckerBreakdown,
} from "../utils/scoreCalculator";

export default function ScoreDetailModal({ student, records, students, onClose }) {
  if (!student) return null;

  const breakdown = getCheckerBreakdown(records, students, student.id);
  const roleEntries = Object.entries(breakdown).filter(
    ([k]) => k !== "두근두근레이싱"
  );
  const teacherPts = breakdown["두근두근레이싱"] || 0;

  return (
    <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full p-6 md:p-8 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="mb-6 pb-4 border-b border-gray-100 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="bg-blue-100 text-blue-800 font-black px-3 py-1 rounded-full text-sm">
                {student.id}번
              </span>
              <h3 className="text-2xl font-black text-gray-900">
                {student.name}의 획득 내역
              </h3>
            </div>
            <p className="text-sm font-medium text-gray-500 mt-2">
              어떤 역할이 점수를 주었는지 파악합니다. (익명 보장)
            </p>
          </div>
          <div className="text-right bg-blue-50 p-3 rounded-xl border border-blue-100">
            <p className="text-xs font-bold text-blue-600 mb-1">총 누적 점수</p>
            <p className="text-3xl font-black text-blue-800">
              {getCumulativeScore(records, student.id)}점
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {roleEntries.map(([roleName, pts], idx) => (
              <div
                key={`role-${idx}`}
                className={`p-3 rounded-xl border-2 flex flex-col justify-between transition-all ${
                  pts > 0
                    ? "bg-white border-blue-400 shadow-sm"
                    : pts < 0
                    ? "bg-red-50 border-red-300 shadow-sm"
                    : "bg-gray-50 border-gray-100 opacity-70"
                }`}
              >
                <span className="text-xs font-black text-gray-800 mb-2 line-clamp-2 leading-tight h-8">
                  {roleName}
                </span>
                <div className="flex justify-end items-end mt-1 pt-2 border-t border-gray-100/50">
                  <span
                    className={`text-lg font-black ${
                      pts > 0
                        ? "text-blue-600"
                        : pts < 0
                        ? "text-red-500"
                        : "text-gray-300"
                    }`}
                  >
                    {pts > 0 ? `+${pts}` : pts}점
                  </span>
                </div>
              </div>
            ))}

            <div
              className={`p-3 rounded-xl border-2 flex flex-col justify-between transition-all ${
                teacherPts !== 0
                  ? "bg-purple-50 border-purple-300 shadow-sm"
                  : "bg-gray-50 border-gray-100 opacity-70"
              }`}
            >
              <span className="text-xs font-black text-purple-900 mb-2 leading-tight h-8">
                두근두근레이싱<br />(선생님 부여)
              </span>
              <div className="flex justify-end items-end mt-1 pt-2 border-t border-purple-200">
                <span
                  className={`text-lg font-black ${
                    teacherPts > 0
                      ? "text-purple-700"
                      : teacherPts < 0
                      ? "text-red-600"
                      : "text-gray-300"
                  }`}
                >
                  {teacherPts > 0 ? `+${teacherPts}` : teacherPts}점
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 flex justify-center border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-12 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-colors shadow-md"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
