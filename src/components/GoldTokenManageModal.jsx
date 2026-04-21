import React, { useState, useEffect } from "react";
import { Coins } from "lucide-react";
import { getClassTokenData } from "../utils/scoreCalculator";

export default function GoldTokenManageModal({
  open,
  records,
  students,
  spentClassGoldTokens,
  onSave,
  onClose,
}) {
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    if (open) setAmount(spentClassGoldTokens);
  }, [open, spentClassGoldTokens]);

  if (!open) return null;

  const { earnedGoldTokens } = getClassTokenData(records, students, spentClassGoldTokens);

  return (
    <div className="fixed inset-0 bg-black/60 z-[80] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 border-t-4 border-yellow-400">
        <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          <Coins className="w-6 h-6 text-yellow-500" /> 학급 골드 토큰 관리
        </h3>

        <div className="bg-yellow-50 p-3 rounded-lg mb-4 text-sm border border-yellow-200">
          <p className="flex justify-between mb-1 text-yellow-800">
            <span>학급 총 누적 획득:</span>
            <span className="font-bold">{earnedGoldTokens}개</span>
          </p>
          <p className="flex justify-between text-yellow-600 font-bold">
            <span>현재 사용 가능:</span>
            <span className="text-xl">{earnedGoldTokens - amount}개</span>
          </p>
        </div>

        <label className="block text-sm font-bold text-gray-700 mb-2">
          선생님이 차감한 학급 골드 토큰 수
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
                Math.min(earnedGoldTokens, Math.max(0, parseInt(e.target.value) || 0))
              )
            }
            className="flex-1 text-center font-black text-2xl p-2 border-2 border-yellow-500 rounded-xl outline-none text-yellow-700"
          />
          <button
            onClick={() => setAmount(Math.min(earnedGoldTokens, amount + 1))}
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
            onClick={() => onSave(amount)}
            className="px-4 py-2 bg-yellow-500 text-white font-bold rounded-lg hover:bg-yellow-600"
          >
            저장 및 적용
          </button>
        </div>
      </div>
    </div>
  );
}
