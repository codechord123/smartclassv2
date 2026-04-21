import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getDailyDetails } from "../../utils/scoreCalculator";
import { parseDateStringSafe, getLocalDateString } from "../../utils/dateHelpers";

export default function DailyRecordsTab({
  students,
  records,
  selectedDate,
  setSelectedDate,
  onAdjustTeacherScore,
}) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row items-center justify-between bg-white p-5 rounded-xl border border-gray-200 shadow-sm gap-4">
        <div>
          <h2 className="text-lg font-black text-gray-800">
            날짜별 점수 획득 내역 및 교정
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            학생들 부여 점수 확인 및 선생님 전용{" "}
            <strong className="text-purple-600">두근두근레이싱(+1/-1)</strong> 점수 관리
          </p>
        </div>
        <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-lg border border-gray-200">
          <button
            type="button"
            onClick={() => {
              const d = parseDateStringSafe(selectedDate);
              d.setDate(d.getDate() - 1);
              setSelectedDate(getLocalDateString(d));
            }}
            className="p-2 hover:bg-white rounded-full transition-colors shadow-sm border border-gray-200"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-base font-black text-gray-800 text-center outline-none bg-transparent cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              const d = parseDateStringSafe(selectedDate);
              d.setDate(d.getDate() + 1);
              setSelectedDate(getLocalDateString(d));
            }}
            className="p-2 hover:bg-white rounded-full transition-colors shadow-sm border border-gray-200"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-blue-50 text-blue-800 border-b border-blue-100 text-sm">
                <th className="p-3 font-semibold w-16 text-center">번호</th>
                <th className="p-3 font-semibold w-24 text-center">이름</th>
                <th className="p-3 font-semibold w-24 text-center">오늘 총 획득</th>
                <th className="p-3 font-bold w-40 text-center text-purple-700 border-l border-r border-blue-100 bg-purple-50/50">
                  선생님 레이싱 수정
                </th>
                <th className="p-3 font-semibold">점수 제공 역할 내역 (익명)</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const { dailyScore, checkedBy } = getDailyDetails(
                  records, selectedDate, student.id
                );
                const teacherPts =
                  records[selectedDate]?.["teacher_racing"]?.[student.id] || 0;
                return (
                  <tr
                    key={student.id}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="p-3 font-bold text-gray-500 text-center">
                      {student.id}
                    </td>
                    <td className="p-3 font-bold text-gray-800 text-center">
                      {student.name}
                    </td>
                    <td className="p-3 text-center">
                      {dailyScore !== 0 ? (
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            dailyScore > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {dailyScore > 0 ? "+" + dailyScore : dailyScore}점
                        </span>
                      ) : (
                        <span className="text-gray-300 font-bold">-</span>
                      )}
                    </td>
                    <td className="p-2 text-center border-l border-r border-gray-100 bg-purple-50/10">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onAdjustTeacherScore(student.id, -1)}
                          className="bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 px-2 py-1 rounded font-bold text-sm shadow-sm transition-colors"
                        >
                          -1
                        </button>
                        <span
                          className={`w-8 font-black text-center ${
                            teacherPts > 0
                              ? "text-blue-600"
                              : teacherPts < 0
                              ? "text-red-600"
                              : "text-gray-400"
                          }`}
                        >
                          {teacherPts}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustTeacherScore(student.id, 1)}
                          className="bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 px-2 py-1 rounded font-bold text-sm shadow-sm transition-colors"
                        >
                          +1
                        </button>
                      </div>
                    </td>
                    <td className="p-3">
                      {checkedBy.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {checkedBy.map((item, idx) => (
                            <span
                              key={idx}
                              className={`text-xs px-2 py-1 rounded border font-medium ${
                                item.text.includes("레이싱")
                                  ? "bg-purple-100 text-purple-700 border-purple-200"
                                  : item.isMinus
                                  ? "bg-red-50 text-red-700 border-red-200"
                                  : "bg-blue-50 text-blue-700 border-blue-100"
                              }`}
                            >
                              {item.text}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">기록 없음</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
