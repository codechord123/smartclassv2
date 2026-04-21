import React, { useState } from "react";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import TurtleRace from "../../components/TurtleRace";

export default function StudentBooksTab({
  myInfo,
  bookRecords,
  onAddBook,
  onDeleteBook,
}) {
  const [bookTitle, setBookTitle] = useState("");

  const myBookCount = bookRecords.filter((r) => r.studentId === myInfo.id).length;
  const myBooks = bookRecords
    .filter((r) => r.studentId === myInfo.id)
    .reverse();

  const handleAdd = () => {
    if (!bookTitle.trim()) return;
    onAddBook(bookTitle);
    setBookTitle("");
  };

  return (
    <div className="p-5 space-y-5">
      <TurtleRace count={bookRecords.length} />

      <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs font-bold text-emerald-700">내가 읽은 책</p>
            <p className="text-3xl font-black text-emerald-800">{myBookCount}권</p>
          </div>
          <BookOpen className="w-12 h-12 text-emerald-400" />
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border-2 border-emerald-200">
        <h4 className="font-black text-emerald-800 mb-3 flex items-center gap-2">
          <BookOpen className="w-5 h-5" /> 방금 읽은 책 기록하기
        </h4>
        <div className="flex gap-2">
          <input
            type="text"
            value={bookTitle}
            onChange={(e) => setBookTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="책 제목을 입력하세요"
            className="flex-1 p-3 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm font-bold"
          />
          <button
            type="button"
            onClick={handleAdd}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-lg transition-colors flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> 추가
          </button>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2">
          📖 내가 읽은 책 목록
        </h4>
        <div className="max-h-60 overflow-y-auto pr-2 space-y-1.5 custom-scrollbar">
          {myBooks.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between bg-white p-2 px-3 rounded-lg border border-gray-200 hover:border-emerald-300 group"
            >
              <span className="text-sm font-medium text-gray-700 truncate flex-1">
                {r.title}
              </span>
              <button
                onClick={() => onDeleteBook(r.id)}
                className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                title="잘못 입력한 경우 삭제"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {myBooks.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              아직 기록한 책이 없어요. 첫 책을 기록해보세요! 📚
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
