import React from "react";
import { BarChart, Search } from "lucide-react";
import { getPoints, getRoleNameFromVal } from "../../utils/scoreCalculator";

export default function RoleStatsTab({
  records,
  students,
  rolePool,
  roleAliases = {},
  onSelectStat,
}) {
  // roleAliases를 적용해서 이전 역할명 → 현재 역할명으로 매핑
  const resolveRoleName = (name) => roleAliases[name] || name;

  const roleStats = {};
  rolePool.forEach((r) => {
    roleStats[r] = { role: r, pointsAwarded: 0, receivers: {} };
  });
  roleStats["두근두근레이싱 (선생님)"] = {
    role: "두근두근레이싱 (선생님)",
    pointsAwarded: 0,
    receivers: {},
  };

  Object.values(records).forEach((dayRecord) => {
    Object.entries(dayRecord).forEach(([checkerId, targets]) => {
      Object.entries(targets).forEach(([targetStudentId, val]) => {
        const pts = getPoints(val);
        if (pts === 0) return;

        let roleName = "이전 역할(기록됨)";
        if (checkerId === "teacher_racing") {
          roleName = "두근두근레이싱 (선생님)";
        } else {
          const extractedRole = getRoleNameFromVal(val);
          if (extractedRole) {
            roleName = resolveRoleName(extractedRole);
          } else {
            const checker = students.find((s) => s.id === parseInt(checkerId));
            if (checker) roleName = checker.role;
          }
        }

        if (!roleStats[roleName]) {
          roleStats[roleName] = { role: roleName, pointsAwarded: 0, receivers: {} };
        }
        roleStats[roleName].pointsAwarded += pts;
        if (!roleStats[roleName].receivers[targetStudentId]) {
          roleStats[roleName].receivers[targetStudentId] = 0;
        }
        roleStats[roleName].receivers[targetStudentId] += pts;
      });
    });
  });

  // 현재 rolePool에 있는 역할 vs 과거 역할 분리
  const currentRoleStats = [];
  const legacyRoleStats = [];
  Object.values(roleStats).forEach((stat) => {
    if (stat.pointsAwarded === 0 && !rolePool.includes(stat.role) && stat.role !== "두근두근레이싱 (선생님)") return;
    if (rolePool.includes(stat.role) || stat.role === "두근두근레이싱 (선생님)") {
      currentRoleStats.push(stat);
    } else {
      legacyRoleStats.push(stat);
    }
  });
  currentRoleStats.sort((a, b) => Math.abs(b.pointsAwarded) - Math.abs(a.pointsAwarded));
  legacyRoleStats.sort((a, b) => Math.abs(b.pointsAwarded) - Math.abs(a.pointsAwarded));

  const renderRow = (stat, idx) => (
    <tr
      key={`${stat.role}-${idx}`}
      onClick={() => onSelectStat(stat)}
      className="border-b border-gray-100 hover:bg-indigo-50/30 transition-colors cursor-pointer group"
    >
      <td className="p-4 pl-6 font-bold text-gray-800 group-hover:text-indigo-700 flex items-center gap-2">
        <Search className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        {stat.role}
      </td>
      <td className={`p-4 text-center font-black text-lg ${
        stat.pointsAwarded > 0 ? "text-indigo-600 bg-indigo-50/20"
          : stat.pointsAwarded < 0 ? "text-red-600 bg-red-50/20"
          : "text-gray-400 bg-gray-50/20"
      }`}>
        {stat.pointsAwarded > 0 ? `+${stat.pointsAwarded}` : stat.pointsAwarded}점
      </td>
    </tr>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-indigo-50/30">
          <h2 className="text-lg font-black text-indigo-800 flex items-center gap-2">
            <BarChart className="w-5 h-5" /> 각 역할이 부여한 점수 통계
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            목록을 <strong className="text-indigo-600">클릭</strong>하면 해당 역할이
            누구에게 점수를 주었는지 확인할 수 있습니다.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-sm border-b border-gray-200">
                <th className="p-4 font-bold w-1/2 pl-6">1인 1역 역할명</th>
                <th className="p-4 font-black text-indigo-700 text-center w-1/2 bg-indigo-50/50">
                  이 역할이 부여한 총 점수
                </th>
              </tr>
            </thead>
            <tbody>
              {currentRoleStats.map(renderRow)}
              {legacyRoleStats.length > 0 && (
                <tr className="bg-gray-100">
                  <td colSpan={2} className="p-3 text-center text-xs font-bold text-gray-500">
                    ── 이전에 사용된 역할 (현재 목록에 없음) ──
                  </td>
                </tr>
              )}
              {legacyRoleStats.map(renderRow)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
