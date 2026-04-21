import React from "react";
import { BarChart } from "lucide-react";

export default function RoleStatModal({ stat, students, onClose }) {
  if (!stat) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 md:p-8 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        <div className="mb-6 pb-4 border-b border-indigo-100">
          <h3 className="text-2xl font-black text-gray-900 mb-2 flex items-center gap-2">
            <BarChart className="w-6 h-6 text-indigo-600" />
            [{stat.role}] 점수 부여 랭킹
          </h3>
          <p className="text-gray-500 font-medium">
            이 역할로부터{" "}
            <strong className="text-indigo-600">
              누가 가장 점수를 많이 받았는지
            </strong>{" "}
            (수혜 내역) 보여줍니다.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(stat.receivers)
              .sort(([, a], [, b]) => b - a)
              .map(([targetId, pts], index) => {
                const targetStudent = students.find(
                  (s) => s.id === parseInt(targetId)
                );
                const rank = index + 1;
                return (
                  <div
                    key={targetId}
                    className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 flex justify-between items-center shadow-sm relative overflow-hidden"
                  >
                    <div
                      className={`absolute top-0 left-0 bottom-0 w-8 flex items-center justify-center font-black text-white ${
                        rank === 1
                          ? "bg-yellow-400"
                          : rank === 2
                          ? "bg-slate-400"
                          : rank === 3
                          ? "bg-orange-400"
                          : "bg-indigo-200 text-indigo-700"
                      }`}
                    >
                      {rank}
                    </div>
                    <span className="font-bold text-gray-700 ml-10">
                      {targetStudent ? targetStudent.name : `${targetId}번`}
                    </span>
                    <span
                      className={`font-black text-lg ${
                        pts > 0 ? "text-indigo-600" : "text-red-500"
                      }`}
                    >
                      {pts > 0 ? `+${pts}` : pts}점
                    </span>
                  </div>
                );
              })}
            {Object.keys(stat.receivers).length === 0 && (
              <p className="text-gray-400 col-span-full text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                이 역할이 부여한 점수 내역이 없습니다.
              </p>
            )}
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
