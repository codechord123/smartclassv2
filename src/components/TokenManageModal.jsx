import React, { useState, useEffect } from "react";
import { getStudentTokenData } from "../utils/scoreCalculator";

export default function TokenManageModal({
  student,
  records,
  spentTokens,
  onSave,
  onClose,
}) {
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    if (student) setAmount(spentTokens[student.id] || 0);
  }, [student, spentTokens]);

  if (!student) return null;

  const { earnedSilverTokens } = getStudentTokenData(records, spentTokens, student.id);

  return (
    <div className="fixed inset-0 bg-black/60 z-[80] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          {student.name} 실버 토큰 관리
        </h3>

        <div className="bg-slate-50 p-3 rounded-lg mb-4 text-sm border border-slate-200">
          <p className="flex justify-between mb-1 text-gray-600">
            <span>총 획득 실버:</span>
            <span className="font-bold">{earnedSilverTokens}개</span>
          </p>
          <p className="flex justify-between text-blue-700 font-bold">
            <span>현재 사용 가능:</span>
            <span>{earnedSilverTokens - amount}개</span>
          </p>
        </div>

        <label className="block text-sm font-bold text-gray-700 mb-2">
          총 사용(차감)한 실버 토큰 수
        </label>
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setAmount(Math.max(0, amount - 1))}
            className="bg-gray-100 text-gray-700 font-bold text-xl p-3 rounded-xl hover:bg-gray-200 w-12 flex justify-center items-center"
          >
            -
          </button>
          <input
            type="number"
            value={amount}
            onChange={(e) =>
              setAmount(
                Math.min(earnedSilverTokens, Math.max(0, parseInt(e.target.value) || 0))
              )
            }
            className="flex-1 text-center font-black text-2xl p-2 border-2 border-blue-500 rounded-xl outline-none"
          />
          <button
            onClick={() => setAmount(Math.min(earnedSilverTokens, amount + 1))}
            className="bg-gray-100 text-gray-700 font-bold text-xl p-3 rounded-xl hover:bg-gray-200 w-12 flex justify-center items-center"
          >
            +
          </button>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200"
          >
            취소
          </button>
          <button
            onClick={() => onSave(student.id, amount)}
            className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700"
          >
            저장 및 적용
          </button>
        </div>
      </div>
    </div>
  );
}
