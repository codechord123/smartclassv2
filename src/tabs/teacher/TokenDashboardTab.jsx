import React from "react";
import {
  Target, ChevronLeft, ChevronRight, Download, Coins,
  Search, Gift, Trash2,
} from "lucide-react";
import {
  getDetailedScoresByDate,
  getStudentTokenData,
} from "../../utils/scoreCalculator";
import { parseDateStringSafe, getLocalDateString } from "../../utils/dateHelpers";
import { TOKEN_TIERS } from "../../constants";

export default function TokenDashboardTab({
  students,
  records,
  spentTokens,
  scoreBoardDate,
  setScoreBoardDate,
  silverRewards,
  goldRewards,
  onRewardChange,
  onOpenTokenModal,
  onOpenScoreModal,
  onResetAll,
}) {
  const exportScoresCSV = () => {
    const headers = [
      "번호", "이름",
      `기준일(${scoreBoardDate}) 점수`,
      "해당 주간 점수", "해당 월간 점수", "총 누적 점수",
      "총 획득 실버", "사용한 실버", "남은 실버 토큰",
    ];
    const rows = students.map((s) => {
      const { daily, weekly, monthly, cumulative } = getDetailedScoresByDate(
        records, s.id, scoreBoardDate
      );
      const earned = Math.max(0, Math.floor(cumulative / 25));
      const spent = spentTokens[s.id] || 0;
      return [
        `${s.id}번`, s.name || "",
        `${daily}점`, `${weekly}점`, `${monthly}점`,
        `${cumulative}점`,
        `${earned}개`, `${spent}개`, `${earned - spent}개`,
      ];
    });
    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `학생점수현황_${scoreBoardDate}기준.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center bg-blue-50/30 gap-4">
          <h2 className="text-lg font-black text-blue-800 flex items-center gap-2">
            <Target className="w-5 h-5" /> 학생별 획득 상세 현황
          </h2>

          <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-blue-200 shadow-sm w-full md:w-auto">
            <span className="text-xs font-bold text-blue-600 pl-2">기준 날짜:</span>
            <button
              type="button"
              onClick={() => {
                const d = parseDateStringSafe(scoreBoardDate);
                d.setDate(d.getDate() - 1);
                setScoreBoardDate(getLocalDateString(d));
              }}
              className="p-1 hover:bg-blue-50 rounded-full"
            >
              <ChevronLeft className="w-5 h-5 text-blue-600" />
            </button>
            <input
              type="date"
              value={scoreBoardDate}
              onChange={(e) => setScoreBoardDate(e.target.value)}
              className="font-black text-blue-800 outline-none cursor-pointer bg-transparent"
            />
            <button
              type="button"
              onClick={() => {
                const d = parseDateStringSafe(scoreBoardDate);
                d.setDate(d.getDate() + 1);
                setScoreBoardDate(getLocalDateString(d));
              }}
              className="p-1 hover:bg-blue-50 rounded-full"
            >
              <ChevronRight className="w-5 h-5 text-blue-600" />
            </button>
          </div>

          <button
            type="button"
            onClick={exportScoresCSV}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg flex items-center justify-center gap-1 font-bold shadow-sm transition-colors text-xs"
          >
            <Download className="w-3 h-3" /> 통계 다운로드
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-3 font-bold text-center w-16">번호</th>
                <th className="p-3 font-bold w-24">이름</th>
                <th className="p-3 font-bold text-center w-20">해당일</th>
                <th className="p-3 font-bold text-center w-20">해당주간</th>
                <th className="p-3 font-bold text-center w-20">해당월간</th>
                <th className="p-3 font-black text-center text-blue-800 w-24 bg-blue-50 border-l border-gray-200">
                  총 누적
                </th>
                <th className="p-3 font-black text-center text-slate-700 w-40 bg-slate-100 border-l border-gray-200">
                  보유 실버 토큰
                </th>
                <th className="p-3 font-bold text-center border-l border-gray-200 w-32">
                  누적 획득
                </th>
                <th className="p-3 font-bold text-center border-l border-gray-200">
                  점수 조회
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const { daily, weekly, monthly, cumulative } =
                  getDetailedScoresByDate(records, student.id, scoreBoardDate);
                const { silverTokens, earnedSilverTokens } = getStudentTokenData(
                  records, spentTokens, student.id
                );

                return (
                  <tr
                    key={student.id}
                    className="border-b border-gray-100 hover:bg-blue-50/20 transition-colors"
                  >
                    <td className="p-3 text-center font-bold text-gray-500">{student.id}</td>
                    <td className="p-3 font-black text-gray-800">{student.name}</td>
                    <td className="p-3 text-center font-medium text-gray-600">
                      {daily > 0 ? <span className="text-blue-600 font-bold">+{daily}</span>
                        : daily < 0 ? <span className="text-red-600 font-bold">{daily}</span>
                        : "-"}
                    </td>
                    <td className="p-3 text-center font-medium text-gray-600">
                      {weekly > 0 ? <span className="text-blue-600 font-bold">{weekly}</span>
                        : weekly < 0 ? <span className="text-red-600 font-bold">{weekly}</span>
                        : "-"}
                    </td>
                    <td className="p-3 text-center font-medium text-gray-600">
                      {monthly > 0 ? <span className="text-blue-600 font-bold">{monthly}</span>
                        : monthly < 0 ? <span className="text-red-600 font-bold">{monthly}</span>
                        : "-"}
                    </td>
                    <td className="p-3 text-center font-black text-xl text-blue-800 bg-blue-50 border-l border-gray-200">
                      {cumulative}점
                    </td>
                    <td className="p-3 text-center bg-slate-100 border-l border-gray-200">
                      <div className="flex items-center justify-between gap-3 bg-white py-1.5 px-3 rounded-xl shadow-sm border border-slate-200 w-max mx-auto">
                        <div className="flex items-center gap-1">
                          <Coins className="w-4 h-4 text-slate-500" />
                          <span className={`font-black text-lg leading-none ${
                            silverTokens > 0 ? "text-blue-700" : "text-slate-400"
                          }`}>
                            {silverTokens}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenTokenModal(student)}
                          className="bg-blue-50 text-blue-600 px-2 py-1 rounded-md text-xs font-bold hover:bg-blue-100 transition-colors border border-blue-100"
                        >
                          관리
                        </button>
                      </div>
                    </td>
                    <td className="p-3 text-center font-bold text-gray-500 border-l border-gray-100 text-sm">
                      총 {earnedSilverTokens}개
                    </td>
                    <td className="p-3 text-center border-l border-gray-100">
                      <button
                        type="button"
                        onClick={() => onOpenScoreModal(student)}
                        className="bg-white border border-blue-300 hover:border-blue-400 hover:bg-blue-50 text-gray-600 hover:text-blue-700 font-bold px-3 py-1.5 rounded-lg flex items-center justify-center gap-1 mx-auto text-xs transition-colors shadow-sm"
                      >
                        <Search className="w-3 h-3" /> 보기
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 보상 설정 */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 mt-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black text-gray-800 flex items-center gap-2">
            <Gift className="w-5 h-5 text-purple-600" /> 토큰 누적 보상 설정 (10단위)
          </h2>
          <button
            type="button"
            onClick={onResetAll}
            className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 transition-colors border border-red-200"
          >
            <Trash2 className="w-4 h-4" /> 데이터 전체 초기화
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="font-black text-slate-700 mb-3 flex items-center gap-1">
              <Coins className="w-5 h-5 text-slate-400" /> 개인 실버 토큰 보상
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {TOKEN_TIERS.map((tier) => (
                <div key={`silver-${tier}`} className="flex items-center gap-2">
                  <span className="w-12 text-right font-bold text-slate-500 text-sm">
                    {tier}개:
                  </span>
                  <input
                    type="text"
                    value={silverRewards[tier] || ""}
                    onChange={(e) => onRewardChange("silver", tier, e.target.value)}
                    className="flex-1 p-1.5 border border-gray-300 rounded text-sm outline-none focus:border-blue-500"
                    placeholder="보상 내용 입력"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="bg-yellow-50/50 p-4 rounded-xl border border-yellow-200">
            <h3 className="font-black text-yellow-800 mb-3 flex items-center gap-1">
              <Coins className="w-5 h-5 text-yellow-500" /> 학급 골드 토큰 보상
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {TOKEN_TIERS.map((tier) => (
                <div key={`gold-${tier}`} className="flex items-center gap-2">
                  <span className="w-12 text-right font-bold text-yellow-700 text-sm">
                    {tier}개:
                  </span>
                  <input
                    type="text"
                    value={goldRewards[tier] || ""}
                    onChange={(e) => onRewardChange("gold", tier, e.target.value)}
                    className="flex-1 p-1.5 border border-yellow-300 rounded text-sm outline-none focus:border-yellow-500 bg-white"
                    placeholder="학급 보상 입력"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
