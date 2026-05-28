import React, { useState } from "react";
import { Edit3, RotateCcw, ShieldCheck, CheckCircle2, ChevronRight, FileText, Info } from "lucide-react";
import { DEFAULT_EMPLOYMENT_RULES } from "../data/defaultRules";

interface RulesEditorProps {
  rulesText: string;
  onChangeRules: (text: string) => void;
  onResetRules: () => void;
}

const CHAPTERS = [
  { name: "제1장 총칙", key: "제1장" },
  { name: "제2장 채용 및 계약", key: "제2장" },
  { name: "제3장 근로시간·휴게", key: "제3장" },
  { name: "제4장 휴일·휴가", key: "제4장" },
  { name: "제5장 임금·수당", key: "제5장" },
  { name: "제9장 직장 괴롭힘", key: "제9장" },
  { name: "제10장 사내 징계", key: "제10장" },
  { name: "제11장 퇴직·해고", key: "제11장" }
];

export const RulesEditor: React.FC<RulesEditorProps> = ({ rulesText, onChangeRules, onResetRules }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const jumpToChapter = (chapterKey: string) => {
    const textarea = document.getElementById("rules-editor-textarea") as HTMLTextAreaElement;
    if (!textarea) return;

    const index = rulesText.indexOf(chapterKey);
    if (index !== -1) {
      textarea.focus();
      textarea.setSelectionRange(index, index + chapterKey.length);
      const lineCount = rulesText.substring(0, index).split("\n").length;
      // Scroll approximation
      const lineHeight = 20; // approximate
      textarea.scrollTop = (lineCount - 3) * lineHeight;
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-800">사내 취업규칙 (Employment Rules)</h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">회사 맞춤형 규정을 수정하여 상담에 실시간 반영하세요.</p>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <button
              id="rules-save-btn"
              onClick={handleSave}
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer shadow-sm transition-all flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              편집 적용
            </button>
          ) : (
            <button
              id="rules-edit-btn"
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer shadow-sm transition-all flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              직접 수정하기
            </button>
          )}

          <button
            id="rules-reset-btn"
            onClick={() => {
              if (window.confirm("기존에 입력해 둔 모범 취업규칙 템플릿으로 원복하시겠습니까?")) {
                onResetRules();
              }
            }}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-red-600 cursor-pointer shadow-sm transition-all"
            title="기본 템플릿으로 초기화"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dynamic Status / System Alert */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50 border border-indigo-100/50">
        <ShieldCheck className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
        <div className="text-xs text-slate-700 leading-normal">
          {justSaved ? (
            <span className="font-semibold text-emerald-700 animate-pulse">✓ 수정 조항이 상담 챗봇 전용 캐시에 합법적으로 연동되었습니다.</span>
          ) : (
            <span>
              <strong>실시간 우선 제어:</strong> 상담 시 사용자가 입력한 취업규칙이 우선 고려되며, 만약 근로법보다 불리한 내용이 있을 때는 AI 전문위원이 알아서 <span className="font-semibold text-indigo-700">“근로기준법 우선 조치”</span>를 지시합니다.
            </span>
          )}
        </div>
      </div>

      {/* Chapter Finder Shortcuts */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-slate-400 block tracking-wider uppercase font-mono">빠른 조항 점검</span>
        <div className="flex flex-wrap gap-1">
          {CHAPTERS.map((chap) => (
            <button
              key={chap.key}
              onClick={() => jumpToChapter(chap.key)}
              className="px-2 py-1 rounded text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 border border-slate-200 hover:border-indigo-100 transition-all cursor-pointer flex items-center"
            >
              <span>{chap.name}</span>
              <ChevronRight className="w-3 h-3 opacity-40 ml-0.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Code Editor TextArea */}
      <div className="relative">
        <textarea
          id="rules-editor-textarea"
          value={rulesText}
          onChange={(e) => onChangeRules(e.target.value)}
          disabled={!isEditing}
          spellCheck={false}
          className={`w-full min-h-[360px] max-h-[500px] p-4 font-mono text-xs leading-relaxed rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-indigo-200 overflow-y-auto ${
            isEditing
              ? "bg-white border-indigo-300 text-slate-800 shadow-inner"
              : "bg-slate-100 text-slate-600 border-slate-200 select-all cursor-not-allowed"
          }`}
          placeholder="여기에 사내 취업규칙을 자유롭게 채워 넣으세요..."
        />
        {!isEditing && (
          <div className="absolute inset-0 bg-transparent pointer-events-none rounded-xl border border-slate-200" />
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Info className="w-3.5 h-3.5 text-slate-400" />
        <span>편집 활성화 후 텍스트를 고치고 ‘편집 적용’을 누르면 AI 노무사가 이를 반영하여 답해줍니다.</span>
      </div>
    </div>
  );
};
