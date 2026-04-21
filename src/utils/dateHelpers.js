// 날짜를 YYYY-MM-DD 형식 문자열로
export const getLocalDateString = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// YYYY-MM-DD 문자열 → Date 객체 (타임존 이슈 방지)
export const parseDateStringSafe = (dateStr) => {
  const [y, m, d] = dateStr.split("-");
  return new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
};
