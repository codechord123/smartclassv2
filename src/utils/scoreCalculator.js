import { parseDateStringSafe } from "./dateHelpers";

// 감점을 표시하는 마커
export const MINUS_PREFIX = "MINUS::";

// 저장된 값에서 점수 추출 (true=+1, "역할명"=+1, "MINUS::역할명"=-1, 숫자=그대로)
export const getPoints = (val) => {
  if (val === true) return 1;
  if (typeof val === "string") {
    if (val.trim() === "" || val === "false") return 0;
    if (val.startsWith(MINUS_PREFIX)) return -1;
    return 1;
  }
  if (typeof val === "number") return val;
  return 0;
};

// 저장된 값에서 역할명만 추출
export const getRoleNameFromVal = (val) => {
  if (typeof val !== "string") return null;
  if (val.startsWith(MINUS_PREFIX)) return val.substring(MINUS_PREFIX.length);
  if (val === "false" || val === "") return null;
  return val;
};

// 학생의 총 누적 점수
export const getCumulativeScore = (records, studentId) => {
  let score = 0;
  Object.values(records).forEach((dayRecord) => {
    Object.values(dayRecord).forEach((targets) => {
      const val = targets[studentId];
      score += getPoints(val);
    });
  });
  return score;
};

// 학생의 토큰 데이터 계산
export const getStudentTokenData = (records, spentTokens, studentId) => {
  const score = getCumulativeScore(records, studentId);
  const earnedSilverTokens = Math.max(0, Math.floor(score / 25));
  const spent = spentTokens[studentId] || 0;

  const silverTokens = earnedSilverTokens - spent;
  const progressToNextSilver = score >= 0 ? score % 25 : 0;

  let nextRewardTier = Math.ceil((earnedSilverTokens + 1) / 10) * 10;
  if (earnedSilverTokens >= 100) nextRewardTier = 100;
  if (nextRewardTier === 0) nextRewardTier = 10;

  return {
    score,
    earnedSilverTokens,
    silverTokens,
    progressToNextSilver,
    nextRewardTier,
  };
};

// 학급 전체 토큰 데이터
export const getClassTokenData = (records, students, spentClassGoldTokens) => {
  let totalEarnedSilverTokens = 0;
  students.forEach((s) => {
    totalEarnedSilverTokens += Math.max(
      0,
      Math.floor(getCumulativeScore(records, s.id) / 25)
    );
  });
  const earnedGoldTokens = Math.floor(totalEarnedSilverTokens / 25);
  const availableGoldTokens = earnedGoldTokens - spentClassGoldTokens;
  const progressToNextGold = totalEarnedSilverTokens % 25;

  let nextRewardTier = Math.ceil((earnedGoldTokens + 1) / 10) * 10;
  if (earnedGoldTokens >= 100) nextRewardTier = 100;
  if (nextRewardTier === 0) nextRewardTier = 10;

  return {
    totalSilverTokens: totalEarnedSilverTokens,
    earnedGoldTokens,
    availableGoldTokens,
    progressToNextGold,
    nextRewardTier,
  };
};

// 날짜별 점수 상세 (일/주/월/누적)
export const getDetailedScoresByDate = (records, targetStudentId, baseDateStr) => {
  const baseDate = parseDateStringSafe(baseDateStr);
  const dayOfWeek = baseDate.getDay();
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const startOfWeek = new Date(baseDate);
  startOfWeek.setDate(baseDate.getDate() + diffToMon);
  startOfWeek.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const targetMonth = baseDate.getMonth();
  const targetYear = baseDate.getFullYear();
  let daily = 0, weekly = 0, monthly = 0, cumulative = 0;

  Object.entries(records).forEach(([dateStr, dayRecord]) => {
    const recordDate = parseDateStringSafe(dateStr);
    let pointsThisDay = 0;
    Object.values(dayRecord).forEach((targets) => {
      const val = targets[targetStudentId];
      pointsThisDay += getPoints(val);
    });

    if (pointsThisDay !== 0) {
      cumulative += pointsThisDay;
      if (dateStr === baseDateStr) daily += pointsThisDay;
      if (recordDate >= startOfWeek && recordDate <= endOfWeek)
        weekly += pointsThisDay;
      if (
        recordDate.getMonth() === targetMonth &&
        recordDate.getFullYear() === targetYear
      )
        monthly += pointsThisDay;
    }
  });
  return { daily, weekly, monthly, cumulative };
};

// 하루 단위 점수 상세 (누가 준 점수인지)
export const getDailyDetails = (records, dateString, targetStudentId) => {
  const dayRecords = records[dateString] || {};
  let dailyScore = 0;
  let checkedBy = [];

  Object.entries(dayRecords).forEach(([checkerId, targets]) => {
    const val = targets[targetStudentId];
    let pts = getPoints(val);
    let roleStr = "";

    if (checkerId === "teacher_racing") {
      if (pts !== 0) roleStr = `두근두근레이싱(${pts > 0 ? "+" : ""}${pts})`;
    } else if (pts !== 0) {
      const roleName = getRoleNameFromVal(val) || "이전 역할(기록됨)";
      roleStr = `${roleName}(${pts > 0 ? "+" : ""}${pts})`;
    }

    if (pts !== 0 && roleStr) {
      dailyScore += pts;
      checkedBy.push({ text: roleStr, isMinus: pts < 0 });
    }
  });
  return { dailyScore, checkedBy };
};

// 한 학생이 받은 점수를 역할별로 분류
export const getCheckerBreakdown = (records, students, targetStudentId) => {
  const breakdown = {};
  students.forEach((s) => {
    const rName = s.role || "역할 없음";
    if (!breakdown[rName]) breakdown[rName] = 0;
  });
  breakdown["두근두근레이싱"] = 0;

  Object.values(records).forEach((dayRecord) => {
    Object.entries(dayRecord).forEach(([checkerId, targets]) => {
      const val = targets[targetStudentId];
      let pts = getPoints(val);
      let roleName = null;

      if (checkerId === "teacher_racing") {
        roleName = "두근두근레이싱";
      } else if (pts !== 0) {
        roleName = getRoleNameFromVal(val) || "이전 역할(기록됨)";
      }

      if (pts !== 0 && roleName) {
        if (breakdown[roleName] !== undefined) breakdown[roleName] += pts;
        else breakdown[roleName] = pts;
      }
    });
  });
  return breakdown;
};
