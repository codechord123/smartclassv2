import React from "react";
import { BOOK_GOAL } from "../constants";

// 🐢 거북이가 목표를 향해 달려가는 그래픽
export default function TurtleRace({ count }) {
  const progress = Math.min(1, count / BOOK_GOAL);
  const percentage = (progress * 100).toFixed(1);

  return (
    <div className="bg-gradient-to-br from-sky-50 via-emerald-50 to-green-50 rounded-2xl p-6 border-2 border-emerald-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-black text-emerald-800 flex items-center gap-2">
          🐢 우리 반 책 읽기 도전
        </h3>
        <div className="bg-white px-4 py-2 rounded-xl border border-emerald-200 shadow-sm">
          <span className="text-emerald-700 font-black text-2xl">{count}</span>
          <span className="text-emerald-600 font-bold"> / {BOOK_GOAL}권</span>
        </div>
      </div>

      <div className="relative bg-white rounded-2xl p-4 border-2 border-emerald-300 shadow-inner overflow-hidden">
        {/* 배경 풍경 */}
        <div className="absolute inset-0 flex items-end justify-around opacity-20 pointer-events-none">
          <span className="text-4xl">🌳</span>
          <span className="text-3xl">🌲</span>
          <span className="text-4xl">🌳</span>
          <span className="text-3xl">🌲</span>
          <span className="text-4xl">🌳</span>
        </div>

        <div className="relative h-20 flex items-center">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-emerald-100 rounded-full"></div>
          <div
            className="absolute top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-700"
            style={{ width: `${percentage}%` }}
          ></div>

          {/* 거북이 */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700 z-10"
            style={{ left: `${Math.max(3, percentage)}%` }}
          >
            <span className="text-5xl drop-shadow-md inline-block transform hover:scale-110 transition-transform">
              🐢
            </span>
          </div>

          {/* 목표 깃발 */}
          <div className="absolute top-1/2 -translate-y-1/2 right-0 flex flex-col items-center">
            <span className="text-4xl">🏁</span>
            <span className="text-xs font-black text-emerald-700 bg-white/80 px-1.5 rounded mt-1">
              {BOOK_GOAL}권
            </span>
          </div>

          {/* 중간 지점 */}
          {[25, 50, 75].map((pct) => (
            <div
              key={pct}
              className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-emerald-300"
              style={{ left: `${pct}%` }}
            ></div>
          ))}
        </div>

        <div className="mt-3 pt-3 border-t border-emerald-100 flex items-center justify-between text-sm">
          <div className="text-emerald-700 font-bold">
            현재 진행률:{" "}
            <span className="text-emerald-900 text-base">{percentage}%</span>
          </div>
          <div className="text-emerald-600 font-medium">
            남은 권수:{" "}
            <span className="text-emerald-800 font-bold">
              {Math.max(0, BOOK_GOAL - count)}권
            </span>
          </div>
        </div>
      </div>

      {count >= BOOK_GOAL && (
        <div className="mt-4 bg-gradient-to-r from-yellow-300 to-yellow-500 text-yellow-900 font-black p-3 rounded-xl text-center shadow-md animate-pulse">
          🎉 축하합니다! 목표 {BOOK_GOAL}권 달성! 🎉
        </div>
      )}
    </div>
  );
}
