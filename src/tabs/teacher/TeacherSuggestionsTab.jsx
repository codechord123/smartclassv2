import React, { useState } from "react";
import {
  MessageSquare, Trash2, ChevronUp, ChevronDown, EyeOff,
} from "lucide-react";

export default function TeacherSuggestionsTab({ suggestions, onDelete }) {
  const [expandedId, setExpandedId] = useState(null);
  const anonymousCount = suggestions.filter((s) => s.isAnonymous).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white p-5 md:p-8 rounded-2xl shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-blue-600" /> 학생 건의 게시판
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              🔒 익명 표시는 선생님만 볼 수 있습니다.
            </p>
          </div>
          <div className="bg-blue-50 text-blue-800 font-bold px-4 py-2 rounded-xl text-sm border border-blue-100">
            총 누적: {suggestions.length}건 (익명: {anonymousCount}건)
          </div>
        </div>

        {suggestions.length === 0 ? (
          <div className="bg-gray-50 rounded-xl p-10 flex flex-col items-center justify-center border border-gray-200 border-dashed">
            <MessageSquare className="w-12 h-12 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">
              아직 등록된 건의사항이 없습니다.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
            {[...suggestions].reverse().map((sug) => {
              const isExpanded = expandedId === sug.id;
              return (
                <div
                  key={sug.id}
                  onClick={() => setExpandedId(isExpanded ? null : sug.id)}
                  className={`bg-white p-4 rounded-xl border transition-all cursor-pointer group ${
                    sug.isAnonymous ? "border-purple-200 bg-purple-50/20" : ""
                  } ${
                    isExpanded
                      ? "border-blue-300 shadow-md ring-2 ring-blue-50"
                      : "border-gray-200 shadow-sm hover:border-blue-200 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 md:gap-4 flex-1 overflow-hidden">
                      {sug.isAnonymous && (
                        <span className="bg-purple-100 text-purple-800 text-xs font-black px-2 py-1.5 rounded-lg shrink-0 flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> 익명
                        </span>
                      )}
                      <span className="bg-indigo-100 text-indigo-800 text-xs font-black px-2.5 py-1.5 rounded-lg shrink-0">
                        {sug.studentName} ({sug.studentId}번)
                      </span>
                      <span className="font-bold text-gray-800 truncate text-sm md:text-base flex-1">
                        {sug.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-gray-400 font-medium hidden md:inline-block">
                        {sug.date}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(sug.id);
                        }}
                        className="text-gray-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors hidden group-hover:flex"
                        title="삭제하기"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-100 text-gray-700 text-sm md:text-base leading-relaxed whitespace-pre-wrap animate-in slide-in-from-top-2">
                      <p className="mb-2 text-xs text-gray-400 font-medium md:hidden">
                        작성일: {sug.date}
                      </p>
                      {sug.text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
