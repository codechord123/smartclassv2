import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

import { useClassData } from "./hooks/useClassData";
import LoginScreen from "./screens/LoginScreen";
import StudentDashboard from "./screens/StudentDashboard";
import TeacherDashboard from "./screens/TeacherDashboard";
import Toast from "./components/Toast";
import ConfirmModal from "./components/ConfirmModal";

export default function App() {
  // Firebase 데이터 (커스텀 훅으로 분리됨)
  const classData = useClassData();
  const {
    isDBLoaded, dbUser,
    teacherPassword,
    students, setStudents,
    records, setRecords,
    spentTokens, setSpentTokens,
    spentClassGoldTokens, setSpentClassGoldTokens,
    rotationCount, setRotationCount,
    rolePool, setRolePool,
    roleAliases, setRoleAliases,
    silverRewards, setSilverRewards,
    goldRewards, setGoldRewards,
    suggestions, setSuggestions,
    bookRecords, setBookRecords,
    saveToDB,
  } = classData;

  // 로그인/UI 상태
  const [authStatus, setAuthStatus] = useState({ type: null, user: null });
  const [toastMsg, setToastMsg] = useState("");
  const [confirmModal, setConfirmModal] = useState(null);

  // Toast 표시 함수
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  // Confirm Modal 열기
  const onConfirm = ({ title, message, onConfirm: confirmAction }) => {
    setConfirmModal({
      title,
      message,
      onConfirm: () => {
        confirmAction();
        setConfirmModal(null);
      },
    });
  };

  // 로그아웃
  const handleLogout = () => {
    setAuthStatus({ type: null, user: null });
  };

  // ============================
  // 학생용 액션 핸들러
  // ============================

  // 학생이 친구 점검 토글
  const handleToggleRecord = async (date, checkerId, targetId, newVal) => {
    setRecords((prev) => ({
      ...prev,
      [date]: {
        ...(prev[date] || {}),
        [checkerId]: {
          ...(prev[date]?.[checkerId] || {}),
          [targetId]: newVal,
        },
      },
    }));

    if (dbUser && db) {
      try {
        const docRef = doc(db, "classData", "mainState");
        await setDoc(
          docRef,
          { records: { [date]: { [checkerId]: { [targetId]: newVal } } } },
          { merge: true }
        );
      } catch (e) {
        console.error("점수 업데이트 실패:", e);
      }
    }
  };

  // 책 추가
  const handleAddBook = (title, myInfo) => {
    if (!title.trim()) {
      showToast("책 제목을 입력해주세요.");
      return;
    }
    const newRecord = {
      id: Date.now(),
      studentId: myInfo.id,
      studentName: myInfo.name,
      title: title.trim(),
      date: new Date().toISOString(),
    };
    const updated = [...bookRecords, newRecord];
    setBookRecords(updated);
    saveToDB({ bookRecords: updated });
    showToast(`📚 "${title.trim()}" 기록 완료! 화이팅!`);
  };

  // 책 삭제 (학생/선생님 공용)
  const handleDeleteBook = (recordId) => {
    onConfirm({
      title: "책 기록 삭제",
      message: "이 책 기록을 삭제하시겠습니까?",
      onConfirm: () => {
        const updated = bookRecords.filter((r) => r.id !== recordId);
        setBookRecords(updated);
        saveToDB({ bookRecords: updated });
      },
    });
  };

  // 건의사항 제출
  const handleSubmitSuggestion = ({ title, text, isAnonymous }, myInfo) => {
    if (!title.trim() || !text.trim()) {
      showToast("제목과 내용을 모두 입력해주세요.");
      return;
    }
    const newSug = {
      id: Date.now(),
      studentId: myInfo.id,
      studentName: myInfo.name,
      isAnonymous,
      title: title.trim(),
      text: text.trim(),
      date: new Date().toLocaleString("ko-KR", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const updated = [...suggestions, newSug];
    setSuggestions(updated);
    saveToDB({ suggestions: updated });
    showToast("건의사항이 성공적으로 전달되었습니다.");
  };

  // ============================
  // 렌더링
  // ============================

  // DB 로딩 중
  if (!isDBLoaded) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
        <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-gray-700">
          클라우드 데이터 연결 중...
        </h2>
      </div>
    );
  }

  return (
    <>
      {/* 로그인 안 됨 */}
      {!authStatus.type && (
        <LoginScreen
          students={students}
          teacherPassword={teacherPassword}
          onLoginStudent={(student) =>
            setAuthStatus({ type: "student", user: student })
          }
          onLoginTeacher={() =>
            setAuthStatus({ type: "teacher", user: null })
          }
        />
      )}

      {/* 선생님 로그인 */}
      {authStatus.type === "teacher" && (
        <TeacherDashboard
          students={students}
          records={records}
          spentTokens={spentTokens}
          spentClassGoldTokens={spentClassGoldTokens}
          rotationCount={rotationCount}
          rolePool={rolePool}
          roleAliases={roleAliases}
          silverRewards={silverRewards}
          goldRewards={goldRewards}
          suggestions={suggestions}
          bookRecords={bookRecords}
          dbUser={dbUser}
          setStudents={setStudents}
          setRecords={setRecords}
          setSpentTokens={setSpentTokens}
          setSpentClassGoldTokens={setSpentClassGoldTokens}
          setRotationCount={setRotationCount}
          setRolePool={setRolePool}
          setRoleAliases={setRoleAliases}
          setSilverRewards={setSilverRewards}
          setGoldRewards={setGoldRewards}
          setSuggestions={setSuggestions}
          setBookRecords={setBookRecords}
          saveToDB={saveToDB}
          onLogout={handleLogout}
          showToast={showToast}
          onConfirm={onConfirm}
          onDeleteBook={handleDeleteBook}
        />
      )}

      {/* 학생 로그인 */}
      {authStatus.type === "student" && (
        <StudentDashboard
          authUser={authStatus.user}
          students={students}
          records={records}
          spentTokens={spentTokens}
          spentClassGoldTokens={spentClassGoldTokens}
          silverRewards={silverRewards}
          goldRewards={goldRewards}
          bookRecords={bookRecords}
          suggestions={suggestions}
          onToggleRecord={handleToggleRecord}
          onAddBook={handleAddBook}
          onDeleteBook={handleDeleteBook}
          onSubmitSuggestion={handleSubmitSuggestion}
          onLogout={handleLogout}
          showToast={showToast}
        />
      )}

      {/* 전역 UI (로그인 여부 상관없이 항상 최상단) */}
      <Toast message={toastMsg} />
      <ConfirmModal modal={confirmModal} onClose={() => setConfirmModal(null)} />
    </>
  );
}
