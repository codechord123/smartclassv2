import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 z-[80]">
      <CheckCircle2 className="w-5 h-5 text-green-400" />
      <span className="font-medium text-sm">{message}</span>
    </div>
  );
}
