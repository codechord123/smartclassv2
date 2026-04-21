import React from "react";

export default function ConfirmModal({ modal, onClose }) {
  if (!modal) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95">
        <h3 className="text-xl font-bold text-gray-900 mb-3">{modal.title}</h3>
        <p className="text-gray-600 text-sm whitespace-pre-wrap mb-6 leading-relaxed">
          {modal.message}
        </p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg transition-colors"
          >
            취소
          </button>
          <button
            type="button"
            onClick={modal.onConfirm}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
          >
            확인 및 실행
          </button>
        </div>
      </div>
    </div>
  );
}
