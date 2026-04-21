import React, { useState } from "react";
import { Send, EyeOff, ChevronUp, ChevronDown } from "lucide-react";

export default function StudentSuggestionsTab({
  myInfo,
  suggestions,
  onSubmit,
}) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const handleSubmit = () => {
    if (!title.trim() || !text.trim()) return;
    onSubmit({ title: title.trim(), text: text.trim(), isAnonymous });
    setTitle("");
    setText("");
    setIsAnonymous(false);
  };

  // 공개글만 표시
  const publicSuggestions = [...suggestions].filter((s) => !s.isAnonymous).reverse();

  return (
    <div className="p-5 space-y-5">
      <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-200">
        <h4 className="text-lg font-black text-purple-800 flex items-center gap-2 mb-3">
          <Send className="w-5 h-5" /> 선생님께 의견 남기기
        </h4>
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="어떤 의견인가요? (제목)"
            className="w-full p-3 border border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm font-bold"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="내용을 자세하게 적어주세요..."
            className="w-full p-3 border border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none text-sm resize-none h-20"
          />

          <label className="flex items-center gap-2 cursor-pointer select-none bg-white p-2 rounded-lg border border-purple-200 hover:border-purple-400 transition-colors">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 accent-purple-600"
            />
            <EyeOff className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-bold text-purple-800">
              익명으로 제출 (선생님만 볼 수 있어요)
            </span>
          </label>

          <button
            type="button"
            onClick={handleSubmit}
            className="bg-purple-600 text-white font-bold py-3 rounded-xl hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 w-full"
          >
            <Send className="w-4 h-4" /> 전송하기
          </button>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
          💬 반 친구들의 건의사항
          <span className="text-xs font-medium text-gray-400">
            (익명 제출글은 선생님만 볼 수 있어요)
          </span>
        </h4>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {publicSuggestions.map((sug) => {
            const isExpanded = expandedId === sug.id;
            const isMine = sug.studentId === myInfo.id;
            return (
              <div
                key={sug.id}
                onClick={() => setExpandedId(isExpanded ? null : sug.id)}
                className={`bg-white p-3 rounded-xl border transition-all cursor-pointer ${
                  isExpanded
                    ? "border-purple-300 shadow-md ring-2 ring-purple-50"
                    : "border-gray-200 hover:border-purple-200"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-1 overflow-hidden">
                    <span
                      className={`text-xs font-black px-2 py-1 rounded-lg shrink-0 ${
                        isMine
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {sug.studentName}
                      {isMine && " (나)"}
                    </span>
                    <span className="font-bold text-gray-800 truncate text-sm flex-1">
                      {sug.title}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-gray-100 text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                    <p className="text-xs text-gray-400 mb-2">{sug.date}</p>
                    {sug.text}
                  </div>
                )}
              </div>
            );
          })}
          {publicSuggestions.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              아직 공개된 건의사항이 없습니다.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
