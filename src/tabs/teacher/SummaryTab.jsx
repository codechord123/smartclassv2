import React from "react";
import { Trophy, BookOpen, Coins, Crown, Medal, Award } from "lucide-react";
import {
  getCumulativeScore,
  getStudentTokenData,
  getClassTokenData,
} from "../../utils/scoreCalculator";

export default function SummaryTab({
  students,
  records,
  spentTokens,
  spentClassGoldTokens,
  bookRecords,
}) {
  const classData = getClassTokenData(records, students, spentClassGoldTokens);
  const totalBooks = bookRecords.length;

  // 학생별 데이터 준비
  const studentData = students.map((s) => {
    const tokenData = getStudentTokenData(records, spentTokens, s.id);
    const bookCount = bookRecords.filter((r) => r.studentId === s.id).length;
    return { ...s, ...tokenData, bookCount };
  });

  // 누적 점수 TOP 5
  const scoreTop = [...studentData]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // 실버 토큰 보유 TOP 5
  const tokenTop = [...studentData]
    .sort((a, b) => b.silverTokens - a.silverTokens)
    .slice(0, 5);

  // 책 기여도 TOP 5
  const bookTop = [...studentData]
    .sort((a, b) => b.bookCount - a.bookCount)
    .slice(0, 5);

  const rankIcons = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];
  const rankColors = [
    "bg-yellow-50 border-yellow-300",
    "bg-slate-50 border-slate-300",
    "bg-orange-50 border-orange-300",
    "bg-gray-50 border-gray-200",
    "bg-gray-50 border-gray-200",
  ];

  const RankingCard = ({ title, icon, data, valueKey, unit, color }) => (
    <div className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden`}>
      <div className={`p-4 border-b border-gray-100 ${color}`}>
        <h3 className="font-black text-gray-800 flex items-center gap-2">
          {icon} {title}
        </h3>
      </div>
      <div className="p-4 space-y-2">
        {data.map((s, i) => {
          const value = s[valueKey];
          if (value <= 0) return null;
          return (
            <div
              key={s.id}
              className={`flex items-center justify-between p-3 rounded-xl border-2 ${rankColors[i]}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{rankIcons[i]}</span>
                <div>
                  <span className="font-black text-gray-800">{s.name}</span>
                  <span className="text-xs text-gray-500 ml-2">{s.id}번</span>
                </div>
              </div>
              <span className="font-black text-lg text-blue-700">
                {value}
                {unit}
              </span>
            </div>
          );
        })}
        {data.every((s) => s[valueKey] <= 0) && (
          <p className="text-center text-gray-400 py-4">아직 데이터가 없습니다.</p>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 학급 전체 요약 카드 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-5 rounded-2xl shadow-md">
          <Coins className="w-8 h-8 text-blue-200 mb-2" />
          <p className="text-blue-200 text-xs font-bold">학급 총 누적 점수</p>
          <p className="text-3xl font-black mt-1">
            {students.reduce((sum, s) => sum + getCumulativeScore(records, s.id), 0)}점
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white p-5 rounded-2xl shadow-md">
          <Trophy className="w-8 h-8 text-yellow-200 mb-2" />
          <p className="text-yellow-200 text-xs font-bold">학급 골드 토큰</p>
          <p className="text-3xl font-black mt-1">{classData.availableGoldTokens}개</p>
          <p className="text-xs text-yellow-200 mt-1">누적 {classData.earnedGoldTokens}개</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white p-5 rounded-2xl shadow-md">
          <BookOpen className="w-8 h-8 text-emerald-200 mb-2" />
          <p className="text-emerald-200 text-xs font-bold">학급 책 읽기</p>
          <p className="text-3xl font-black mt-1">{totalBooks}권</p>
          <p className="text-xs text-emerald-200 mt-1">목표 1,250권 중</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white p-5 rounded-2xl shadow-md">
          <Award className="w-8 h-8 text-purple-200 mb-2" />
          <p className="text-purple-200 text-xs font-bold">1인당 평균 점수</p>
          <p className="text-3xl font-black mt-1">
            {students.length > 0
              ? Math.round(
                  students.reduce((sum, s) => sum + getCumulativeScore(records, s.id), 0) /
                    students.length
                )
              : 0}
            점
          </p>
        </div>
      </div>

      {/* TOP 5 랭킹 3개 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RankingCard
          title="누적 점수 TOP 5"
          icon={<Crown className="w-5 h-5 text-yellow-500" />}
          data={scoreTop}
          valueKey="score"
          unit="점"
          color="bg-blue-50/50"
        />
        <RankingCard
          title="실버 토큰 보유 TOP 5"
          icon={<Medal className="w-5 h-5 text-slate-500" />}
          data={tokenTop}
          valueKey="silverTokens"
          unit="개"
          color="bg-slate-50"
        />
        <RankingCard
          title="📚 책 읽기 기여도 TOP 5"
          icon={<BookOpen className="w-5 h-5 text-emerald-600" />}
          data={bookTop}
          valueKey="bookCount"
          unit="권"
          color="bg-emerald-50/50"
        />
      </div>
    </div>
  );
}
