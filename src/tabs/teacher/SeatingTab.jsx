import React from "react";
import { RefreshCw } from "lucide-react";

// 학생 목록을 회차별로 섞기
const getShuffledSeats = (students, rotationCount) => {
  const total = students.length;
  if (total === 0) return [];
  const safeRotation = parseInt(rotationCount) || 0;
  let step = 7;
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  while (gcd(total, step) !== 1) step++;
  const result = [];
  for (let i = 0; i < total; i++) {
    const targetIndex = (i * step + safeRotation) % total;
    result.push(students[targetIndex]);
  }
  return result.filter(Boolean);
};

// 4명 단위로 자르기 (마지막 5명은 함께)
const chunkArrayCustom = (array) => {
  const chunked = [];
  let index = 0;
  while (index < array.length) {
    const remaining = array.length - index;
    if (remaining === 5) {
      chunked.push(array.slice(index, index + 5));
      break;
    }
    chunked.push(array.slice(index, index + 4));
    index += 4;
  }
  return chunked;
};

export default function SeatingTab({
  students,
  rotationCount,
  onRotationChange,
}) {
  const currentSeats = getShuffledSeats(students, rotationCount);
  const groups = chunkArrayCustom(currentSeats);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row items-center justify-between bg-white p-6 rounded-xl shadow-sm border border-gray-200 gap-4">
        <div>
          <h2 className="text-xl font-black text-gray-800">
            제 {rotationCount}회차 모둠 배치표
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            4명 단위 자동 배정, 남은 인원은 마지막 모둠에 편성됩니다.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
          <span className="text-sm font-bold text-gray-600 pl-2">현재 회차:</span>
          <input
            type="number"
            value={rotationCount}
            onChange={(e) =>
              onRotationChange(Math.max(0, parseInt(e.target.value) || 0))
            }
            className="w-16 p-1 border rounded text-center font-bold text-slate-800"
            min="0"
          />
          <button
            type="button"
            onClick={() => onRotationChange((parseInt(rotationCount) || 0) + 1)}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-md font-bold whitespace-nowrap flex items-center gap-1"
          >
            <RefreshCw className="w-4 h-4" /> 섞기
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {groups.map((group, index) => (
          <div
            key={`group-${index}`}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col"
          >
            <div className="bg-slate-700 p-2 text-center flex justify-between px-4 items-center">
              <h3 className="font-bold text-white text-sm">{index + 1}모둠</h3>
              <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                {group.length}명
              </span>
            </div>
            <div className="p-3 bg-slate-50 flex flex-wrap justify-center gap-2 flex-1 items-center">
              {group.map((student, sIdx) => (
                <div
                  key={`student-${student?.id || sIdx}`}
                  className="w-[45%] bg-white p-2 rounded-lg border border-gray-200 flex flex-col items-center justify-center text-center shadow-sm h-[4.5rem]"
                >
                  <span className="text-[10px] text-gray-400 font-bold mb-1">
                    {student?.id}번
                  </span>
                  <span className="font-black text-gray-800 truncate w-full">
                    {student?.name || "-"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
