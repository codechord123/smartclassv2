import { useState, useEffect } from "react";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase";
import {
  DEFAULT_ROLES,
  DEFAULT_SILVER_REWARDS,
  DEFAULT_GOLD_REWARDS,
  DEFAULT_TEACHER_PASSWORD,
  DEFAULT_ROLE_ALIASES,
  getInitialStudents,
} from "../constants";

// Firebase와 연결해서 학급 데이터 전체를 관리하는 커스텀 훅
export const useClassData = () => {
  const [dbUser, setDbUser] = useState(null);
  const [isDBLoaded, setIsDBLoaded] = useState(false);

  const [teacherPassword, setTeacherPassword] = useState(DEFAULT_TEACHER_PASSWORD);
  const [students, setStudents] = useState(getInitialStudents);
  const [records, setRecords] = useState({});
  const [spentTokens, setSpentTokens] = useState({});
  const [spentClassGoldTokens, setSpentClassGoldTokens] = useState(0);
  const [rotationCount, setRotationCount] = useState(0);
  const [rolePool, setRolePool] = useState(DEFAULT_ROLES);
  const [roleAliases, setRoleAliases] = useState(DEFAULT_ROLE_ALIASES);
  const [silverRewards, setSilverRewards] = useState(DEFAULT_SILVER_REWARDS);
  const [goldRewards, setGoldRewards] = useState(DEFAULT_GOLD_REWARDS);
  const [suggestions, setSuggestions] = useState([]);
  const [bookRecords, setBookRecords] = useState([]);

  // 로그인 (익명)
  useEffect(() => {
    if (!auth) {
      setIsDBLoaded(true);
      return;
    }
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) {
        setIsDBLoaded(true);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setDbUser(user);
      if (!user) setIsDBLoaded(true);
    });
    return () => unsubscribe();
  }, []);

  // Firebase 실시간 동기화
  useEffect(() => {
    if (!dbUser || !db) return;

    const docRef = doc(db, "classData", "mainState");
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.teacherPassword !== undefined)
            setTeacherPassword(String(data.teacherPassword));
          if (data.students && data.students.length > 0) {
            const mergedStudents = data.students.map((s) => ({
              ...s,
              isLocked: s.isLocked || false,
            }));
            setStudents(mergedStudents);
          }
          if (data.records) setRecords(data.records);
          if (data.spentTokens) setSpentTokens(data.spentTokens);
          if (data.spentClassGoldTokens !== undefined)
            setSpentClassGoldTokens(data.spentClassGoldTokens);
          if (data.rotationCount !== undefined)
            setRotationCount(data.rotationCount);
          if (data.silverRewards) setSilverRewards(data.silverRewards);
          if (data.goldRewards) setGoldRewards(data.goldRewards);
          if (data.rolePool) setRolePool(data.rolePool);
          if (data.roleAliases) setRoleAliases(data.roleAliases);
          if (data.suggestions) setSuggestions(data.suggestions);
          if (data.bookRecords) setBookRecords(data.bookRecords);
        }
        setIsDBLoaded(true);
      },
      (error) => {
        console.error("데이터 불러오기 실패:", error);
        setIsDBLoaded(true);
      }
    );
    return () => unsub();
  }, [dbUser]);

  // DB 저장 함수 (어디서든 호출 가능)
  const saveToDB = async (updateObj) => {
    if (!dbUser || !db) return false;
    try {
      await setDoc(doc(db, "classData", "mainState"), updateObj, {
        merge: true,
      });
      return true;
    } catch (e) {
      console.error("DB 저장 실패:", e);
      return false;
    }
  };

  return {
    // 로딩 상태
    isDBLoaded,
    dbUser,
    // 데이터
    teacherPassword, setTeacherPassword,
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
    // 함수
    saveToDB,
  };
};
