import React, { useState, useEffect } from "react";
import {
  Lock, Unlock, Save, Shuffle, Key, Copy,
  UserPlus, UserMinus, GripVertical,
} from "lucide-react";

export default function SettingsTab({
  students,
  rolePool,
  roleAliases = {},
  onSaveStudents,
  onChangeTeacherPw,
  onShuffleRoles,
  onGeneratePasswords,
  onCopyToClipboard,
  onSaveRolePool,
  onRenameRole,
  onConfirm,
  showToast,
}) {
  // 로컬 편집 상태
  const [editingStudents, setEditingStudents] = useState(students);
  const [localRolePool, setLocalRolePool] = useState([...rolePool]);
  const [newRoleName, setNewRoleName] = useState("");
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // students prop이 바뀌면 로컬 상태 동기화
  useEffect(() => {
    setEditingStudents(students);
  }, [students]);

  useEffect(() => {
    setLocalRolePool([...rolePool]);
  }, [rolePool]);

  const handleEditStudent = (index, field, value) => {
    setEditingStudents((prev) => {
      const newData = [...prev];
      newData[index] = { ...newData[index], [field]: value };
      return newData;
    });
  };

  const handleAddStudent = () => {
    const maxId =
      editingStudents.length > 0
        ? Math.max(...editingStudents.map((s) => parseInt(s.id) || 0))
        : 0;
    const newStudent = {
      id: maxId + 1,
      name: "",
      role: "예비 도우미",
      password: Math.floor(1000 + Math.random() * 9000).toString(),
      isLocked: false,
    };
    setEditingStudents([...editingStudents, newStudent]);
    showToast("전입생이 추가되었습니다. 번호와 이름을 수정한 후 저장해주세요.");
  };

  const handleRemoveStudent = (index) => {
    onConfirm({
      title: "학생 삭제(전출)",
      message:
        "이 학생을 명단에서 삭제하시겠습니까?\n(확인 후 상단의 [💾 정보 확정 저장]을 눌러야 반영됩니다.)",
      onConfirm: () => {
        setEditingStudents((prev) => prev.filter((_, i) => i !== index));
      },
    });
  };

  // 드래그 & 드롭
  const handleDragStart = (index) => setDraggedIndex(index);
  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };
  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const newStudents = [...editingStudents];
    const draggedRole = newStudents[draggedIndex].role;
    const dropRole = newStudents[dropIndex].role;
    newStudents[draggedIndex] = { ...newStudents[draggedIndex], role: dropRole };
    newStudents[dropIndex] = { ...newStudents[dropIndex], role: draggedRole };
    setEditingStudents(newStudents);
    setDraggedIndex(null);
    setDragOverIndex(null);
    showToast("역할이 교환되었습니다. '정보 확정 저장'을 눌러주세요.");
  };

  const handleShuffle = () => {
    onShuffleRoles(editingStudents, (shuffled) => setEditingStudents(shuffled));
  };

  const handleGeneratePw = () => {
    onGeneratePasswords(editingStudents, (updated) => setEditingStudents(updated));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 마스터 비밀번호 변경 */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Lock className="w-5 h-5" /> 마스터 비밀번호 변경
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            기본값: 05041106 (잊어버려도 이 번호로 항상 접속 가능)
          </p>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            id="newTeacherPw"
            placeholder="새 비밀번호 입력"
            className="w-full md:w-40 p-2 border border-gray-300 rounded outline-none focus:border-blue-500"
          />
          <button
            type="button"
            onClick={() => {
              const val = document.getElementById("newTeacherPw").value;
              onChangeTeacherPw(val);
              document.getElementById("newTeacherPw").value = "";
            }}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded font-bold whitespace-nowrap"
          >
            변경 적용
          </button>
        </div>
      </div>

      {/* 학급 명단 */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
          <div>
            <h2 className="text-lg font-black text-gray-800">
              학급 명단 / 역할 / 학생 비번 세팅
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              💡 <strong className="text-blue-600">행 맨 왼쪽의 ⋮⋮ 손잡이</strong>를
              드래그하면 역할을 교환할 수 있습니다. (과거 상점 기록은 그대로 유지됩니다)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => onSaveStudents(editingStudents)}
              className="flex-1 lg:flex-none bg-green-600 text-white hover:bg-green-700 px-4 py-2 rounded-lg flex items-center justify-center gap-1 font-bold text-sm shadow-sm transition-colors mr-2"
            >
              <Save className="w-4 h-4" /> 💾 정보 확정 저장
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              className="flex-1 lg:flex-none bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-2 rounded-lg flex items-center justify-center gap-1 font-bold text-sm border border-blue-200"
            >
              <Shuffle className="w-4 h-4" /> 랜덤 배정
            </button>
            <button
              type="button"
              onClick={handleGeneratePw}
              className="flex-1 lg:flex-none bg-purple-50 text-purple-700 hover:bg-purple-100 px-3 py-2 rounded-lg flex items-center justify-center gap-1 font-bold text-sm border border-purple-200"
            >
              <Key className="w-4 h-4" /> 비번 생성
            </button>
            <button
              type="button"
              onClick={onCopyToClipboard}
              className="flex-1 lg:flex-none bg-slate-800 text-white hover:bg-slate-900 px-3 py-2 rounded-lg flex items-center justify-center gap-1 font-bold text-sm"
            >
              <Copy className="w-4 h-4" /> 노션 복사
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50 text-slate-700 border-b border-gray-200">
                <th className="p-3 font-semibold w-10 text-center">드래그</th>
                <th className="p-3 font-semibold w-16 text-center">고정</th>
                <th className="p-3 font-semibold w-16 text-center">번호(ID)</th>
                <th className="p-3 font-semibold w-1/4">이름</th>
                <th className="p-3 font-semibold w-1/4">1인 1역 지정</th>
                <th className="p-3 font-semibold w-32 text-center">
                  고유 접속 비번(ID)
                </th>
                <th className="p-3 font-semibold w-20 text-center">전출 관리</th>
              </tr>
            </thead>
            <tbody>
              {editingStudents.map((student, index) => (
                <tr
                  key={`edit-${index}`}
                  draggable={true}
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`border-b border-gray-50 transition-all ${
                    student.isLocked ? "bg-orange-50/30" : ""
                  } ${
                    draggedIndex === index
                      ? "opacity-40"
                      : dragOverIndex === index && draggedIndex !== null
                      ? "bg-blue-100 border-blue-400 border-2"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <td className="p-2 text-center cursor-grab active:cursor-grabbing">
                    <div className="flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors">
                      <GripVertical className="w-5 h-5" />
                    </div>
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        handleEditStudent(index, "isLocked", !student.isLocked)
                      }
                      className={`p-1.5 rounded transition-colors ${
                        student.isLocked
                          ? "bg-orange-100 text-orange-600"
                          : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                      }`}
                    >
                      {student.isLocked ? (
                        <Lock className="w-4 h-4" />
                      ) : (
                        <Unlock className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="number"
                      value={student.id}
                      onChange={(e) =>
                        handleEditStudent(index, "id", parseInt(e.target.value) || "")
                      }
                      className="w-14 p-1 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded outline-none font-bold text-center text-gray-600 bg-transparent"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={student.name}
                      onChange={(e) => handleEditStudent(index, "name", e.target.value)}
                      className="w-full p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded outline-none font-bold bg-transparent"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={student.role}
                      onChange={(e) => handleEditStudent(index, "role", e.target.value)}
                      className={`w-full p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded outline-none font-bold bg-transparent ${
                        student.isLocked ? "text-orange-700" : "text-blue-600"
                      }`}
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={student.password}
                      onChange={(e) =>
                        handleEditStudent(index, "password", e.target.value)
                      }
                      className="w-full p-2 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded outline-none text-center font-mono font-bold text-gray-500 bg-transparent"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveStudent(index)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="전출/삭제"
                    >
                      <UserMinus className="w-5 h-5 mx-auto" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-center">
          <button
            type="button"
            onClick={handleAddStudent}
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-4 py-2 rounded-lg transition-colors text-sm border border-gray-300"
          >
            <UserPlus className="w-4 h-4" /> + 전학생(새 번호) 추가
          </button>
        </div>
      </div>

      {/* 1인 1역 목록 관리 (개별 추가/삭제/이름변경) */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 mt-6">
        <h2 className="text-lg font-black text-gray-800 mb-2">
          📋 1인 1역 전체 목록 관리
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          역할 이름을 수정하면 과거 통계도 자동 합산됩니다. 역할을 추가/삭제할 수 있어요.
        </p>

        {/* 역할 목록 */}
        <div className="space-y-1.5 max-h-80 overflow-y-auto pr-2 custom-scrollbar mb-4">
          {localRolePool.map((role, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border border-gray-200 hover:border-blue-300 group"
            >
              <span className="text-xs font-bold text-gray-400 w-8 text-center shrink-0">
                {idx + 1}
              </span>
              <input
                type="text"
                value={role}
                onChange={(e) => {
                  const newPool = [...localRolePool];
                  newPool[idx] = e.target.value;
                  setLocalRolePool(newPool);
                }}
                onBlur={(e) => {
                  const newName = e.target.value.trim();
                  const oldName = rolePool[idx];
                  // 이름이 실제로 바뀌었고, 유효한 값이면 별칭 등록
                  if (oldName && newName && oldName !== newName && onRenameRole) {
                    onRenameRole(oldName, newName);
                  }
                }}
                className="flex-1 p-1.5 border border-transparent hover:border-gray-300 focus:border-blue-500 rounded outline-none font-bold text-blue-700 bg-transparent"
              />
              <button
                type="button"
                onClick={() => {
                  onConfirm({
                    title: "역할 삭제",
                    message: `"${role}" 역할을 목록에서 삭제하시겠습니까?\n(이미 부여된 점수 기록은 삭제되지 않습니다.)`,
                    onConfirm: () => {
                      const newPool = localRolePool.filter((_, i) => i !== idx);
                      setLocalRolePool(newPool);
                      // 즉시 저장
                      onSaveRolePool(newPool.join("\n"));
                    },
                  });
                }}
                className="text-gray-300 hover:text-red-500 p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                title="삭제"
              >
                <UserMinus className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* 새 역할 추가 */}
        <div className="flex items-center gap-2 border-t border-gray-200 pt-4">
          <input
            type="text"
            value={newRoleName}
            onChange={(e) => setNewRoleName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && newRoleName.trim()) {
                setLocalRolePool([...localRolePool, newRoleName.trim()]);
                setNewRoleName("");
                showToast("역할이 추가되었습니다. '목록 저장'을 눌러주세요.");
              }
            }}
            placeholder="새 역할명 입력 후 Enter 또는 추가 버튼"
            className="flex-1 p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm font-bold"
          />
          <button
            type="button"
            onClick={() => {
              if (!newRoleName.trim()) return;
              setLocalRolePool([...localRolePool, newRoleName.trim()]);
              setNewRoleName("");
              showToast("역할이 추가되었습니다. '목록 저장'을 눌러주세요.");
            }}
            className="bg-blue-50 text-blue-700 hover:bg-blue-100 px-4 py-2.5 rounded-lg font-bold text-sm border border-blue-200 flex items-center gap-1"
          >
            <UserPlus className="w-4 h-4" /> 추가
          </button>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onSaveRolePool(localRolePool.join("\n"))}
            className="bg-blue-600 text-white hover:bg-blue-700 px-6 py-2 rounded-lg font-bold transition-colors"
          >
            목록 저장
          </button>
        </div>
      </div>
    </div>
  );
}
