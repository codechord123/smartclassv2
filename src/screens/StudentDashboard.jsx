import React, { useState } from "react";
import {
  Coins, UserCheck, LogOut, ShieldCheck,
  CheckSquare, BookOpen, MessageSquare,
} from "lucide-react";
import {
  getStudentTokenData,
  getClassTokenData,
  MINUS_PREFIX,
} from "../utils/scoreCalculator";
import { getLocalDateString } from "../utils/dateHelpers";

import StudentCheckTab from "../tabs/student/StudentCheckTab";
import StudentBooksTab from "../tabs/student/StudentBooksTab";
import StudentSuggestionsTab from "../tabs/student/StudentSuggestionsTab";

export default function StudentDashboard({
  authUser,
  students,
  records,
  spentTokens,
  spentClassGoldTokens,
  silverRewards,
  goldRewards,
  bookRecords,
  suggestions,
  onToggleRecord,
  onAddBook,
  onDeleteBook,
  onSubmitSuggestion,
  onLogout,
  showToast,
}) {
  const [studentTab, setStudentTab] = useState("check");

  const myInfo = students.find((s) => s.id === authUser.id);
  const myRole = myInfo?.role || "";

  if (!myRole || myRole === "역할 없음") {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center text-center">
        <ShieldCheck className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          아직 부여된 역할이 없습니다!
        </h2>
        <button
          type="button"
          onClick={onLogout}
          className="px-6 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg mt-4 flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" /> 로그아웃
        </button>
      </div>
    );
  }

  const { score, silverTokens, progressToNextSilver, nextRewardTier } =
    getStudentTokenData(records, spentTokens, myInfo.id);
  const classData = getClassTokenData(records, students, spentClassGoldTokens);

  // 학생용 toggleRecord 핸들러
  const handleToggle = (targetId, mode) => {
    const today = getLocalDateString(new Date());
    const currentVal = records[today]?.[myInfo.id]?.[targetId];
    let newVal;
    if (mode === "plus") {
      newVal = currentVal === myRole ? false : myRole;
    } else {
      const minusMarker = `${MINUS_PREFIX}${myRole}`;
      newVal = currentVal === minusMarker ? false : minusMarker;
    }
    onToggleRecord(today, myInfo.id, targetId, newVal);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-2 md:p-6">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* 학급 골드 토큰 배너 */}
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-2xl shadow-md p-5 text-white flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Coins className="w-10 h-10 text-yellow-100 drop-shadow-md" />
            </div>
            <div>
              <p className="text-yellow-100 font-bold text-sm">
                학급 전체 보상 게이지
              </p>
              <h2 className="text-2xl font-black drop-shadow-sm flex items-end gap-2">
                골드 토큰 {classData.availableGoldTokens}개
                <span className="text-base font-medium text-yellow-100 mb-1">
                  (총 누적 {classData.earnedGoldTokens}개)
                </span>
              </h2>
            </div>
          </div>
          <div className="w-full md:w-64 bg-black/20 rounded-xl p-3 border border-white/10">
            <div className="flex justify-between text-sm font-bold mb-1">
              <span>다음 골드 토큰까지</span>
              <span>{classData.progressToNextGold} / 25 실버</span>
            </div>
            <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden">
              <div
                className="bg-yellow-200 h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(classData.progressToNextGold / 25) * 100}%`,
                }}
              ></div>
            </div>
            <p className="text-xs text-center mt-2 font-medium bg-black/20 py-1 rounded">
              🎁 {classData.nextRewardTier}골드 목표:{" "}
              {goldRewards[classData.nextRewardTier]}
            </p>
          </div>
        </div>

        {/* 내 정보 카드 */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-gray-100 p-3 rounded-xl text-gray-500 border border-gray-200">
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500">
                {myInfo.id}번 {myInfo.name}
              </p>
              <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
                내 역할:{" "}
                <span className="text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  {myRole}
                </span>
              </h2>
            </div>
          </div>

          <div className="w-full md:w-80 bg-slate-50 p-4 rounded-xl border border-gray-200">
            <div className="flex justify-between items-end mb-2">
              <div>
                <p className="text-xs font-bold text-gray-500">
                  나의 보유 코인 (사용가능)
                </p>
                <p className="text-2xl font-black text-slate-700 flex items-center gap-1">
                  <Coins className="w-6 h-6 text-slate-400" /> 실버 토큰 {silverTokens}개
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="px-3 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg text-gray-600 font-bold text-xs transition-colors flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" /> 로그아웃
              </button>
            </div>

            <div className="flex justify-between text-xs font-bold text-gray-500 mb-1 mt-3">
              <span>실버 획득 게이지 ({score}점)</span>
              <span>{progressToNextSilver} / 25점</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-slate-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${(progressToNextSilver / 25) * 100}%` }}
              ></div>
            </div>
            <p className="text-xs text-center mt-2 font-bold text-blue-700 bg-blue-50 py-1 rounded">
              🎯 {nextRewardTier}실버 목표: {silverRewards[nextRewardTier]}
            </p>
          </div>
        </div>

        {/* 탭 메뉴 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              type="button"
              onClick={() => setStudentTab("check")}
              className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 ${
                studentTab === "check"
                  ? "text-blue-700 border-b-2 border-blue-700 bg-blue-50/30"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <CheckSquare className="w-4 h-4" /> 역할 점검
            </button>
            <button
              type="button"
              onClick={() => setStudentTab("books")}
              className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 ${
                studentTab === "books"
                  ? "text-emerald-700 border-b-2 border-emerald-700 bg-emerald-50/30"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <BookOpen className="w-4 h-4" /> 책 읽기
            </button>
            <button
              type="button"
              onClick={() => setStudentTab("suggestions")}
              className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 ${
                studentTab === "suggestions"
                  ? "text-purple-700 border-b-2 border-purple-700 bg-purple-50/30"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <MessageSquare className="w-4 h-4" /> 건의 게시판
            </button>
          </div>

          {studentTab === "check" && (
            <StudentCheckTab
              myInfo={myInfo}
              myRole={myRole}
              students={students}
              records={records}
              onToggleRecord={handleToggle}
            />
          )}
          {studentTab === "books" && (
            <StudentBooksTab
              myInfo={myInfo}
              bookRecords={bookRecords}
              onAddBook={(title) => onAddBook(title, myInfo)}
              onDeleteBook={onDeleteBook}
            />
          )}
          {studentTab === "suggestions" && (
            <StudentSuggestionsTab
              myInfo={myInfo}
              suggestions={suggestions}
              onSubmit={(data) => onSubmitSuggestion(data, myInfo)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
