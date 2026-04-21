import React from "react";
import { Plus, Minus } from "lucide-react";
import { MINUS_PREFIX } from "../../utils/scoreCalculator";
import { getLocalDateString } from "../../utils/dateHelpers";

// 학생이 친구들을 점검하는 탭 (+1점 / -1점 토글)
export default function StudentCheckTab({
  myInfo,
  myRole,
  students,
  records,
  onToggleRecord,
}) {
  const todayStr = getLocalDateString(new Date());

  return (
    <div className="p-5">
      <h3 className="text-lg font-black text-gray-800 mb-2 text-center">
        {todayStr} 친구들 역할 점검표
      </h3>
      <p className="text-xs text-gray-500 mb-4 text-center">
        👍 칭찬(+1) / 👎 감점(-1) 버튼을 눌러 친구를 점검해주세요
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {students.map((target) => {
          const currentVal = records[todayStr]?.[myInfo.id]?.[target.id];
          const isPlus = currentVal === myRole;
          const isMinus = currentVal === `${MINUS_PREFIX}${myRole}`;

          return (
            <div
              key={target.id}
              className={`relative flex flex-col items-center justify-between p-3 rounded-xl border-2 transition-all duration-200 ${
                isPlus
                  ? "bg-blue-50 border-blue-400 shadow-md"
                  : isMinus
                  ? "bg-red-50 border-red-400 shadow-md"
                  : "bg-white border-gray-200 shadow-sm"
              }`}
            >
              <span
                className={`absolute top-1.5 left-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  isPlus
                    ? "bg-blue-200 text-blue-800"
                    : isMinus
                    ? "bg-red-200 text-red-800"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {target.id}
              </span>
              <span className="text-base font-black mt-3 mb-1 truncate w-full text-center text-gray-800">
                {target.name || "-"}
              </span>

              {myRole.includes("반장") && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded truncate w-[95%] text-center mb-1 bg-indigo-50 text-indigo-600">
                  {target.role || "역할 없음"}
                </span>
              )}

              <div className="flex gap-1.5 mt-1 w-full">
                <button
                  type="button"
                  onClick={() => onToggleRecord(target.id, "plus")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    isPlus
                      ? "bg-blue-600 text-white shadow-inner scale-95"
                      : "bg-gray-100 text-gray-500 hover:bg-blue-100 hover:text-blue-700"
                  }`}
                  disabled={isMinus}
                >
                  <Plus className="w-3 h-3" /> 1점
                </button>
                <button
                  type="button"
                  onClick={() => onToggleRecord(target.id, "minus")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    isMinus
                      ? "bg-red-600 text-white shadow-inner scale-95"
                      : "bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-700"
                  }`}
                  disabled={isPlus}
                >
                  <Minus className="w-3 h-3" /> 1점
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
