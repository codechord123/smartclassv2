import React, { useState } from "react";
import {
  ShieldCheck, Coins, LogOut, Trophy, BookOpen, BarChart,
  CalendarSearch, Users, MessageSquare, Settings,
} from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";

import { getClassTokenData } from "../utils/scoreCalculator";
import { getLocalDateString } from "../utils/dateHelpers";
import { getInitialStudents } from "../constants";

import TokenDashboardTab from "../tabs/teacher/TokenDashboardTab";
import BookChallengeTab from "../tabs/teacher/BookChallengeTab";
import RoleStatsTab from "../tabs/teacher/RoleStatsTab";
import DailyRecordsTab from "../tabs/teacher/DailyRecordsTab";
import SeatingTab from "../tabs/teacher/SeatingTab";
import TeacherSuggestionsTab from "../tabs/teacher/TeacherSuggestionsTab";
import SettingsTab from "../tabs/teacher/SettingsTab";
import SummaryTab from "../tabs/teacher/SummaryTab";

import ScoreDetailModal from "../components/ScoreDetailModal";
import RoleStatModal from "../components/RoleStatModal";
import TokenManageModal from "../components/TokenManageModal";
import GoldTokenManageModal from "../components/GoldTokenManageModal";

export default function TeacherDashboard({
  // 데이터
  students, records, spentTokens, spentClassGoldTokens,
  rotationCount, rolePool, roleAliases, silverRewards, goldRewards, suggestions, bookRecords,
  dbUser,
  // setter
  setStudents, setRecords, setSpentTokens, setSpentClassGoldTokens,
  setRotationCount, setRolePool, setRoleAliases, setSilverRewards, setGoldRewards,
  setSuggestions, setBookRecords,
  saveToDB,
  // 공용
  onLogout, showToast, onConfirm,
  onDeleteBook,
}) {
  const [teacherTab, setTeacherTab] = useState("summary");
  const [selectedDate, setSelectedDate] = useState(getLocalDateString(new Date()));
  const [scoreBoardDate, setScoreBoardDate] = useState(getLocalDateString(new Date()));

  // 모달 상태
  const [scoreModalStudent, setScoreModalStudent] = useState(null);
  const [selectedRoleStat, setSelectedRoleStat] = useState(null);
  const [tokenManageStudent, setTokenManageStudent] = useState(null);
  const [manageGoldTokenOpen, setManageGoldTokenOpen] = useState(false);

  const classData = getClassTokenData(records, students, spentClassGoldTokens);

  // ========================
  // 비즈니스 로직 함수들
  // ========================

  // 학생 명단 저장
  const saveStudentSettings = (editedStudents) => {
    setStudents(editedStudents);
    saveToDB({ students: editedStudents });
    showToast("명단 및 역할 설정이 성공적으로 저장되었습니다!");
  };

  // 선생님 비밀번호 변경
  const changeTeacherPassword = (newPw) => {
    if (newPw.trim() === "") return;
    saveToDB({ teacherPassword: newPw });
    showToast("선생님 관리자 비밀번호가 변경되었습니다.");
  };

  // 역할 랜덤 배정
  const handleShuffleRoles = (editingStudents, updateCallback) => {
    onConfirm({
      title: "역할 랜덤 배정",
      message:
        "고정(🔒) 설정되지 않은 학생들의 역할만 새롭게 섞입니다.\n계속하시겠습니까?",
      onConfirm: () => {
        const lockedStudents = editingStudents.filter((s) => s.isLocked);
        const unlockedStudents = editingStudents.filter((s) => !s.isLocked);
        const lockedRoles = lockedStudents.map((s) => s.role);
        const currentUnlockedRoles = unlockedStudents.map((s) => s.role);

        let availableRoles = [...rolePool];
        lockedRoles.forEach((lr) => {
          const idx = availableRoles.indexOf(lr);
          if (idx !== -1) availableRoles.splice(idx, 1);
        });

        while (availableRoles.length < unlockedStudents.length)
          availableRoles.push("예비 도우미");
        let rolesToShuffle = availableRoles.slice(0, unlockedStudents.length);
        let newRoles = [];
        let isValid = false;
        let attempts = 0;

        while (!isValid && attempts < 1000) {
          newRoles = [...rolesToShuffle];
          for (let i = newRoles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newRoles[i], newRoles[j]] = [newRoles[j], newRoles[i]];
          }
          isValid = true;
          for (let i = 0; i < unlockedStudents.length; i++) {
            if (newRoles[i] === currentUnlockedRoles[i]) {
              isValid = false;
              break;
            }
          }
          attempts++;
        }

        let unlockedIdx = 0;
        const newStudents = editingStudents.map((s) => {
          if (s.isLocked) return s;
          return { ...s, role: newRoles[unlockedIdx++] };
        });

        updateCallback(newStudents);
        showToast("역할이 섞였습니다! ('정보 확정 저장'을 눌러주세요)");
      },
    });
  };

  // 비밀번호 자동 생성
  const handleGeneratePasswords = (editingStudents, updateCallback) => {
    onConfirm({
      title: "비밀번호 자동 생성",
      message:
        "기존 접속 비번(ID)이 지워지고 새로운 4자리 숫자로 일괄 재생성됩니다.\n계속하시겠습니까?",
      onConfirm: () => {
        const newStudents = editingStudents.map((s) => ({
          ...s,
          password: Math.floor(1000 + Math.random() * 9000).toString(),
        }));
        updateCallback(newStudents);
        showToast("비번 생성 완료! ('정보 확정 저장'을 눌러주세요)");
      },
    });
  };

  // 노션 복사
  const copyToClipboard = () => {
    const text = students
      .map((s) => `${s.id}번\t${s.name}\t${s.role}\t${s.password}`)
      .join("\n");
    const fullText = "번호\t이름\t1인1역\t접속비밀번호(ID)\n" + text;
    const textArea = document.createElement("textarea");
    textArea.value = fullText;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      showToast("✅ 복사 완료! 노션이나 엑셀에 붙여넣으세요.");
    } catch (err) {
      showToast("복사에 실패했습니다.");
    }
    document.body.removeChild(textArea);
  };

  // 역할 목록(pool) 저장
  const saveRolePool = (localRolePoolText) => {
    const newPool = localRolePoolText
      .split("\n")
      .map((r) => r.trim())
      .filter((r) => r !== "");
    setRolePool(newPool);
    saveToDB({ rolePool: newPool });
    showToast("1인 1역 전체 목록이 성공적으로 업데이트되었습니다.");
  };

  // 전체 초기화
  const resetAllRecords = () => {
    onConfirm({
      title: "데이터 전체 초기화",
      message:
        "⚠️ 경고: 누적 점수, 토큰 사용내역, 게시판, 책 기록이 초기 세팅으로 완전히 되돌아갑니다.\n정말 초기화하시겠습니까?",
      onConfirm: () => {
        const initialStudents = getInitialStudents();
        setStudents(initialStudents);
        setRecords({});
        setSpentTokens({});
        setSpentClassGoldTokens(0);
        setSuggestions([]);
        setBookRecords([]);
        saveToDB({
          records: {},
          spentTokens: {},
          spentClassGoldTokens: 0,
          students: initialStudents,
          suggestions: [],
          bookRecords: [],
        });
        showToast("전체 데이터가 25명 기준으로 초기화되었습니다.");
      },
    });
  };

  // 건의사항 삭제
  const deleteSuggestion = (id) => {
    onConfirm({
      title: "건의사항 삭제",
      message: "이 건의사항을 삭제하시겠습니까?",
      onConfirm: () => {
        const updated = suggestions.filter((s) => s.id !== id);
        setSuggestions(updated);
        saveToDB({ suggestions: updated });
      },
    });
  };

  // 보상 변경
  const handleRewardChange = (type, tier, value) => {
    if (type === "silver") {
      const newRewards = { ...silverRewards, [tier]: value };
      setSilverRewards(newRewards);
      saveToDB({ silverRewards: newRewards });
    } else {
      const newRewards = { ...goldRewards, [tier]: value };
      setGoldRewards(newRewards);
      saveToDB({ goldRewards: newRewards });
    }
  };

  // 선생님 레이싱 점수 조정
  const adjustTeacherScore = async (studentId, delta) => {
    const date = selectedDate;
    const checkerId = "teacher_racing";
    const currentVal = records[date]?.[checkerId]?.[studentId] || 0;
    const newVal = currentVal + delta;

    setRecords((prev) => {
      const dayData = prev[date] || {};
      const checkerData = dayData[checkerId] || {};
      return {
        ...prev,
        [date]: {
          ...dayData,
          [checkerId]: { ...checkerData, [studentId]: newVal },
        },
      };
    });

    if (dbUser && db) {
      try {
        const docRef = doc(db, "classData", "mainState");
        await setDoc(
          docRef,
          { records: { [date]: { [checkerId]: { [studentId]: newVal } } } },
          { merge: true }
        );
      } catch (e) {
        console.error("선생님 점수 업데이트 실패:", e);
      }
    }
  };

  // 모둠 회차 변경
  const handleRotationChange = (v) => {
    setRotationCount(v);
    saveToDB({ rotationCount: v });
  };

  // 개인 토큰 사용 저장
  const saveTokenManage = (studentId, amount) => {
    const newSpentTokens = { ...spentTokens, [studentId]: amount };
    setSpentTokens(newSpentTokens);
    saveToDB({ spentTokens: newSpentTokens });
    setTokenManageStudent(null);
    showToast("토큰 사용 내역이 저장되었습니다.");
  };

  // 학급 골드 토큰 저장
  const saveGoldTokenManage = (amount) => {
    setSpentClassGoldTokens(amount);
    saveToDB({ spentClassGoldTokens: amount });
    setManageGoldTokenOpen(false);
    showToast("학급 골드 토큰 내역이 업데이트되었습니다.");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-2 md:p-6 font-sans text-gray-800">
      <div className="max-w-7xl mx-auto relative bg-white md:rounded-2xl md:shadow-xl overflow-hidden flex flex-col h-full min-h-[90vh]">
        {/* 헤더 */}
        <header className="bg-slate-900 text-white p-5 flex flex-col md:flex-row justify-between items-center shrink-0 gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-blue-400" />
            <div>
              <h1 className="text-xl font-bold">스마트 학급 관리 시스템</h1>
              <p className="text-slate-400 text-xs mt-0.5">
                클라우드 동기화 완료 (배포용 독립 서버)
              </p>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-2 px-4 flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Coins className="w-6 h-6 text-yellow-400" />
              <div className="text-sm">
                <p className="text-slate-400 text-[10px] font-bold">
                  학급 누적 골드 토큰
                </p>
                <p className="font-black text-yellow-400 leading-tight">
                  보유 {classData.availableGoldTokens}개{" "}
                  <span className="text-xs text-slate-300 font-medium">
                    (누적 {classData.earnedGoldTokens}개)
                  </span>
                </p>
              </div>
              <button
                onClick={() => setManageGoldTokenOpen(true)}
                className="ml-2 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/40 px-2 py-1 rounded-lg text-xs font-bold transition-colors"
              >
                사용/관리
              </button>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-bold text-sm transition-colors flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" /> 로그아웃
            </button>
          </div>
        </header>

        {/* 탭 네비게이션 */}
        <div className="flex border-b border-gray-200 bg-gray-50 overflow-x-auto custom-scrollbar shrink-0 text-sm md:text-base">
          {[
            { id: "summary", icon: Trophy, label: "📊 요약", color: "purple" },
            { id: "token_dashboard", icon: Trophy, label: "점수 대시보드", color: "blue" },
            { id: "books", icon: BookOpen, label: "📚 책 읽기 도전", color: "emerald" },
            { id: "role_stats", icon: BarChart, label: "역할별 통계", color: "blue" },
            { id: "daily_records", icon: CalendarSearch, label: "일일 점검", color: "slate-800" },
            { id: "seating", icon: Users, label: "자리 배치", color: "slate-800" },
            { id: "suggestions", icon: MessageSquare, label: "건의 게시판", color: "slate-800" },
            { id: "settings", icon: Settings, label: "명단 설정", color: "slate-800" },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = teacherTab === tab.id;
            const activeBorderColor = tab.color === "emerald" ? "border-emerald-600" : tab.color === "blue" ? "border-blue-600" : tab.color === "purple" ? "border-purple-600" : "border-slate-800";
            const activeTextColor = tab.color === "emerald" ? "text-emerald-700" : tab.color === "blue" ? "text-blue-700" : tab.color === "purple" ? "text-purple-700" : "text-slate-800";
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTeacherTab(tab.id)}
                className={`flex-1 min-w-[130px] py-4 font-bold flex items-center justify-center gap-2 ${
                  isActive
                    ? `border-b-4 ${activeBorderColor} ${activeTextColor} bg-white`
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* 탭 컨텐츠 */}
        <div className="p-4 md:p-6 flex-1 overflow-auto bg-slate-50">
          {teacherTab === "summary" && (
            <SummaryTab
              students={students}
              records={records}
              spentTokens={spentTokens}
              spentClassGoldTokens={spentClassGoldTokens}
              bookRecords={bookRecords}
            />
          )}

          {teacherTab === "token_dashboard" && (
            <TokenDashboardTab
              students={students}
              records={records}
              spentTokens={spentTokens}
              scoreBoardDate={scoreBoardDate}
              setScoreBoardDate={setScoreBoardDate}
              silverRewards={silverRewards}
              goldRewards={goldRewards}
              onRewardChange={handleRewardChange}
              onOpenTokenModal={setTokenManageStudent}
              onOpenScoreModal={setScoreModalStudent}
              onResetAll={resetAllRecords}
            />
          )}

          {teacherTab === "books" && (
            <BookChallengeTab
              students={students}
              bookRecords={bookRecords}
              onAddBook={(title, student) => {
                const newRecord = {
                  id: Date.now(),
                  studentId: student.id,
                  studentName: student.name,
                  title: title,
                  date: new Date().toISOString(),
                };
                const updated = [...bookRecords, newRecord];
                setBookRecords(updated);
                saveToDB({ bookRecords: updated });
                showToast(`📚 ${student.name}의 "${title}" 기록 완료!`);
              }}
              onDeleteBook={onDeleteBook}
            />
          )}

          {teacherTab === "role_stats" && (
            <RoleStatsTab
              records={records}
              students={students}
              rolePool={rolePool}
              roleAliases={roleAliases}
              onSelectStat={setSelectedRoleStat}
            />
          )}

          {teacherTab === "daily_records" && (
            <DailyRecordsTab
              students={students}
              records={records}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              onAdjustTeacherScore={adjustTeacherScore}
            />
          )}

          {teacherTab === "seating" && (
            <SeatingTab
              students={students}
              rotationCount={rotationCount}
              onRotationChange={handleRotationChange}
            />
          )}

          {teacherTab === "suggestions" && (
            <TeacherSuggestionsTab
              suggestions={suggestions}
              onDelete={deleteSuggestion}
            />
          )}

          {teacherTab === "settings" && (
            <SettingsTab
              students={students}
              rolePool={rolePool}
              roleAliases={roleAliases}
              onSaveStudents={saveStudentSettings}
              onChangeTeacherPw={changeTeacherPassword}
              onShuffleRoles={handleShuffleRoles}
              onGeneratePasswords={handleGeneratePasswords}
              onCopyToClipboard={copyToClipboard}
              onSaveRolePool={saveRolePool}
              onRenameRole={(oldName, newName) => {
                // 역할명 변경 시 별칭 등록 (과거 기록 통계 합산용)
                const newAliases = { ...roleAliases, [oldName]: newName };
                setRoleAliases(newAliases);
                saveToDB({ roleAliases: newAliases });
              }}
              onConfirm={onConfirm}
              showToast={showToast}
            />
          )}
        </div>
      </div>

      {/* 모달들 */}
      <ScoreDetailModal
        student={scoreModalStudent}
        records={records}
        students={students}
        onClose={() => setScoreModalStudent(null)}
      />
      <RoleStatModal
        stat={selectedRoleStat}
        students={students}
        onClose={() => setSelectedRoleStat(null)}
      />
      <TokenManageModal
        student={tokenManageStudent}
        records={records}
        spentTokens={spentTokens}
        onSave={saveTokenManage}
        onClose={() => setTokenManageStudent(null)}
      />
      <GoldTokenManageModal
        open={manageGoldTokenOpen}
        records={records}
        students={students}
        spentClassGoldTokens={spentClassGoldTokens}
        onSave={saveGoldTokenManage}
        onClose={() => setManageGoldTokenOpen(false)}
      />
    </div>
  );
}
