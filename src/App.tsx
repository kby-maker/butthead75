import React, { useState, useRef, useEffect } from "react";
import {
  Scale,
  Send,
  Sparkles,
  HelpCircle,
  FileText,
  AlertTriangle,
  RefreshCw,
  Copy,
  Printer,
  ChevronDown,
  ChevronUp,
  Download,
  Check,
  MessageSquare,
  Building,
  User,
  ExternalLink,
  ShieldCheck,
  UserCheck
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ChatMessage } from "./types";
import { DEFAULT_EMPLOYMENT_RULES } from "./data/defaultRules";
import { ScenarioCards } from "./components/ScenarioCards";
import { RulesEditor } from "./components/RulesEditor";

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `반갑습니다. **근로복지공단 20년 경력의 노무·근로기준법 전문위원 AI**입니다. 

대한민국 근로기준법 및 관련 법령에 의거하여 회사의 인사·노무 실무 판단을 정확하게 돕겠습니다.

**💡 실무자들이 가장 자주 묻는 질문들:**
- *\"수습사원 해고 시 30일 전에 무조건 해고예고 해야 하나요?\"*
- *\"연차사용 촉진 절차를 거치지 않고 연차를 남기면 무조건 수당으로 보상해야 하나요?\"*
- *\"직장 내 괴롭힘 피해 주장이 들어왔을 때 반드시 진행해야 하는 법정 조사 단계는 무엇인가요?\"*

아래의 **[자주 물어보는 실무 시나리오]**를 클릭하시거나, 하단 입력창에 직접 인사·노무 고민을 적어주세요. 사내 취업규칙 탭을 선택하여 회사의 실제 규정을 반영해 상담할 수도 있습니다.`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [companyRules, setCompanyRules] = useState(DEFAULT_EMPLOYMENT_RULES);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"scenarios" | "rules">("scenarios");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | undefined>(undefined);
  
  // Report state
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Success copy states
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle send message
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    // Try to matches key scenario if any
    if (text.includes("연차")) setSelectedScenarioId("annual_leave");
    else if (text.includes("수습")) setSelectedScenarioId("probation_dismissal");
    else if (text.includes("괴롭힘")) setSelectedScenarioId("harassment");
    else if (text.includes("휴게")) setSelectedScenarioId("rest_times");
    else if (text.includes("해고")) setSelectedScenarioId("dismissal_notice");
    else if (text.includes("퇴직금")) setSelectedScenarioId("severance_pay");
    else if (text.includes("임금")) setSelectedScenarioId("salaries");
    else if (text.includes("징계")) setSelectedScenarioId("warning_limits");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
          companyRules: companyRules
        })
      });

      if (!response.ok) {
        throw new Error("서버와의 통신에 실패했습니다.");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `⚠️ **통신 중 오류가 발생했습니다.**\n\n지속적으로 발생할 경우 다시 시도해 주세요. (상세 오류: ${error.message || "Unknown Error"})`,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Preset quick buttons
  const selectQuickQuestion = (question: string) => {
    setInputText(question);
    handleSendMessage(question);
  };

  // Generate consultation report
  const generateReport = async () => {
    if (messages.length < 2) {
      alert("보고서를 생성하려면 먼저 상담 내용(최소 1문답)이 축적되어야 합니다.");
      return;
    }
    
    setIsGeneratingReport(true);
    setGeneratedReport(null);
    setShowReportModal(true);

    try {
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatHistory: messages.map(m => ({ role: m.role, content: m.content })),
          companyRules: companyRules
        })
      });

      if (!response.ok) {
        throw new Error("보고서 생성 요청 실패");
      }

      const data = await response.json();
      setGeneratedReport(data.report);
    } catch (error: any) {
      console.error(error);
      setGeneratedReport(`⚠️ **보고서 생성 오류**\n\n대화 요약 모델 구동 중 정상 통신하지 못했습니다. 다시 시도해 주세요.\n오류 내역: ${error.message}`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    if (id === "report") {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } else {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Upper Brand Toast Navigation / Meta */}
      <div className="bg-slate-950 border-b border-slate-800 py-2.5 px-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-400 font-medium">실무자 전용 보안 채널</span>
            <span className="text-slate-600">|</span>
            <span className="text-indigo-400 font-semibold uppercase tracking-wider">LSA Standard Compliance v4.0</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <div className="flex items-center gap-1">
              <span className="text-slate-500">배정 소속:</span>
              <span className="text-slate-200 font-semibold bg-slate-800 px-2 py-0.5 rounded border border-slate-700 font-mono">한국코콤 (kby@kocom.co.kr)</span>
            </div>
            <div className="flex items-center gap-1 font-mono">
              <span className="text-slate-500">현재 시각:</span>
              <span className="text-slate-200">2026-05-28 06:23 UTC</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Core Header */}
      <header className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-indigo-900/40 px-6 py-6 shadow-inner shrink-0 relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))]" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-indigo-500/20 shadow-lg border border-indigo-400/20 text-white shrink-0">
              <Scale className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">근로기준법·취업규칙 실무 AI 상담 솔루션</h1>
                <span className="px-2.5 py-0.5 text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/20 rounded-full">
                  전문위원 매칭형 챗봇
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
                근로복지공단 20년 실무 경력 노무 전문가 시스템입니다. 현행 근로기준법을 강행 우선 적용하고, 
                입력된 사내 취업규칙 템플릿과 실시간 교차 검증하여 절차법 중심의 완결성 높은 조치 방안을 처방합니다.
              </p>
            </div>
          </div>
          
          <div className="flex gap-2 shrink-0 w-full md:w-auto">
            <button
              onClick={generateReport}
              id="report-gen-trigger"
              disabled={messages.length < 2 || isLoading}
              className={`w-full md:w-auto px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                messages.length < 2
                  ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                  : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 border border-indigo-400/30"
              }`}
              title={messages.length < 2 ? "진행된 상담 내역이 존재할 때 법률 보고서 작성이 가능합니다" : "클릭하시면 대화 기반 고품격 인사노무 보고서가 완성됩니다"}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>📋 심층 노무법률 검토보고서 완성</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch shrink-0">
        
        {/* Left Interactive Control Panel (4 Columns) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Tab Selection */}
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl flex items-center gap-1 shrink-0">
            <button
              id="tab-toggle-scenarios"
              onClick={() => setActiveTab("scenarios")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "scenarios"
                  ? "bg-slate-800 text-indigo-400 border border-slate-700 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>자주 묻는 시나리오</span>
            </button>
            <button
              id="tab-toggle-rules"
              onClick={() => setActiveTab("rules")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === "rules"
                  ? "bg-slate-800 text-indigo-400 border border-slate-700 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>실시간 사내 취업규칙 수정</span>
            </button>
          </div>

          {/* Dynamic Tab Body Container */}
          <div className="flex-1 bg-slate-950/40 rounded-2xl border border-slate-800 p-1 overflow-y-auto">
            {activeTab === "scenarios" ? (
              <div className="p-4 rounded-xl text-slate-800">
                <ScenarioCards
                  activeId={selectedScenarioId}
                  onSelectScenario={(question) => {
                    setInputText(question);
                    // Automatically scroll input into view for touch users
                    const formInput = document.getElementById("chat-textarea");
                    formInput?.focus();
                  }}
                />
              </div>
            ) : (
              <div className="p-4 text-slate-800">
                <RulesEditor
                  rulesText={companyRules}
                  onChangeRules={(updated) => setCompanyRules(updated)}
                  onResetRules={() => setCompanyRules(DEFAULT_EMPLOYMENT_RULES)}
                />
              </div>
            )}
          </div>

          {/* Safety disclaimer widget */}
          <div className="p-4 rounded-xl bg-slate-950 border border-amber-900/30 text-slate-300">
            <div className="flex items-center gap-2 mb-1.5 text-amber-500 font-bold text-xs">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>근로기준법 1순위 강행 의무 안내</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              회사의 취업규칙이나 근로계약 내용이 근로기준법상 기준보다 불리할 경우, 해당 조항은 <strong className="text-amber-400">당연 무효</strong>로 처리되고 무효화된 조항에는 근로기준법 규정이 강제 대입 우선 적용됩니다. 본 AI Advisor는 이 원칙을 엄격하게 적용합니다.
            </p>
          </div>
        </section>

        {/* Right Active Conversation Stream (7 Columns) */}
        <section className="lg:col-span-7 flex flex-col bg-slate-950/60 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl relative">
          
          {/* Top Panel Brand Bar */}
          <div className="bg-slate-950/80 backdrop-blur px-5 py-4 border-b border-slate-800/60 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-500/10 p-2 rounded-xl text-indigo-400 border border-indigo-500/20">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block font-mono">Expert Advisor Active</span>
                <span className="text-sm font-extrabold text-slate-100 flex items-center gap-1.5">
                  AI 노무사 전문위원 
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    20년 공단 실무자
                  </span>
                </span>
              </div>
            </div>
            
            {/* Quick Action Reset */}
            <button
              onClick={() => {
                if (window.confirm("현재 대화 내역 전체를 초기화하고 처음부터 다시 상담을 나누시겠습니까?")) {
                  setMessages([
                    {
                      id: "welcome-reset",
                      role: "assistant",
                      content: `대화 내용이 초기화되었습니다. \n\n새로운 인사노무 질문 사안에 대해 법 조항과 대조해 가이드라인을 제공해 드리겠습니다. 편리한 시나리오 선택 또는 직접 입력을 통해 상담해 주세요.`,
                      timestamp: new Date()
                    }
                  ]);
                  setSelectedScenarioId(undefined);
                }
              }}
              className="text-xs text-slate-400 hover:text-red-400 font-semibold px-2.5 py-1.5 rounded-lg hover:bg-slate-900 border border-slate-800 hover:border-red-900/40 transition-all cursor-pointer flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>대화 초기화</span>
            </button>
          </div>

          {/* Core Chat Stream Container */}
          <div className="flex-1 p-5 overflow-y-auto space-y-6">
            {messages.map((msg, idx) => {
              const isAssistant = msg.role === "assistant";
              return (
                <div
                  key={msg.id || idx}
                  className={`flex gap-3 max-w-[90%] md:max-w-[85%] ${
                    isAssistant ? "mr-auto items-start" : "ml-auto flex-row-reverse items-start"
                  }`}
                >
                  {/* Sender Icon */}
                  <div className={`p-2.5 rounded-xl shrink-0 border ${
                    isAssistant
                      ? "bg-indigo-950 text-indigo-300 border-indigo-800/40"
                      : "bg-slate-800 text-slate-300 border-slate-700"
                  }`}>
                    {isAssistant ? (
                      <Scale className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>

                  {/* Message Bubble wrapper */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-300">
                        {isAssistant ? "전문위원 AI 노무사 (20년 경력)" : "실무인사담당자 (한국코콤)"}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed border shadow-sm ${
                      isAssistant
                        ? "bg-slate-900/90 text-slate-200 border-slate-800/80"
                        : "bg-indigo-600/95 text-white border-indigo-500"
                    }`}>
                      {isAssistant ? (
                        <div className="prose prose-sm max-w-none text-slate-200 prose-invert prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                      )}

                      {/* Assistant-only utilities (Copy capability) */}
                      {isAssistant && (
                        <div className="mt-3.5 pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-slate-500">
                            *취업규칙 우선순위: 근로기준법 {companyRules ? "상호 검증" : "임시 기준"} 적용됨
                          </span>
                          <button
                            onClick={() => copyToClipboard(msg.content, msg.id)}
                            className="bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-md text-[11px] font-mono flex items-center gap-1 transition-all cursor-pointer border border-slate-800"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400 font-semibold">복사 완료</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>전문 복사</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Chat loading state */}
            {isLoading && (
              <div className="flex gap-3 max-w-[85%] mr-auto items-start">
                <div className="p-2.5 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-800/30 animate-pulse">
                  <Scale className="w-4 h-4 animate-spin" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-indigo-400 animate-pulse">AI 노무사가 법령 조항 및 취업규칙 교차 검증 중...</span>
                  </div>
                  <div className="bg-slate-900/60 border border-slate-800/60 p-4 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-bounce delay-100" />
                      <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-bounce delay-200" />
                      <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-bounce delay-300" />
                      <span className="text-xs text-slate-400 ml-1">관련 근로기준법 시행령 및 판례 탐색 중...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Prompt helper buttons (Static action triggers) */}
          <div className="px-5 py-3 bg-slate-950/40 border-t border-slate-800/60 shrink-0">
            <span className="text-[10px] font-bold text-slate-500 block mb-1.5 uppercase tracking-wider">주요 실무 쟁점 원터치 간편 질의</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => selectQuickQuestion("신입사원(입사 1년 미만)이 연차를 다 쓰려고 할 때, 회사가 사용 시기를 변경하거나 수수료 또는 미사용 시 정산 없이 소멸시킬 수 있나요?")}
                className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-800 hover:border-indigo-800 text-slate-400 rounded-lg transition-all cursor-pointer"
              >
                🌴 1년 미만 신입 연차 사용
              </button>
              <button
                onClick={() => selectQuickQuestion("수습 근로계약 후 계속 일한 3개월 사원이 있는데 업무능력 미달로 '당일 즉시해고' 통지해야 합니다. 해고 한 시간 전에 알려도 해고예고 예외 대상인가요?")}
                className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-800 hover:border-indigo-800 text-slate-400 rounded-lg transition-all cursor-pointer"
              >
                ⚠️ 수습사원 즉시 해고예고
              </button>
              <button
                onClick={() => selectQuickQuestion("사무실에서 직장 내 괴롭힘 또는 사내 카톡 폭언이 접수되어 인사위원회를 열고자 합니다. 징계 절차상 피징계자가 통지를 안 받았다고 거부하면 취소 사유가 되나요?")}
                className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-800 hover:border-indigo-800 text-slate-400 rounded-lg transition-all cursor-pointer"
              >
                🚫 괴롭힘 징계 절차 하자
              </button>
              <button
                onClick={() => selectQuickQuestion("1주 소정근로시간이 15시간 미만인 초단시간 알바생도 1년 이상 일했으면 퇴직금을 지급해야 하나요? 제수당이나 가산 수당 지급률도 주휴수당처럼 아예 예외인지요?")}
                className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 hover:bg-indigo-950 hover:text-indigo-300 border border-slate-800 hover:border-indigo-800 text-slate-400 rounded-lg transition-all cursor-pointer"
              >
                🪙 초단시간 근로자 퇴직금
              </button>
            </div>
          </div>

          {/* Interactive Chat Form Input Bar */}
          <div className="p-4 bg-slate-950 border-t border-slate-800 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="relative flex items-center gap-2"
            >
              <textarea
                id="chat-textarea"
                aria-label="노무 질문 입력창"
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isLoading}
                placeholder="인사·노무 관련 사안을 자유롭게 질문하십시오... (예: '수습사원 해고예고 적용 여부')"
                className="w-full pl-4 pr-14 py-3 bg-slate-900 text-slate-100 placeholder-slate-500 text-xs md:text-sm rounded-xl border border-slate-700/80 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-800/40 transition-all resize-none max-h-32 min-h-[44px] overflow-y-auto"
              />
              <button
                type="submit"
                id="chat-submit-btn"
                disabled={isLoading || !inputText.trim()}
                className={`absolute right-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  !inputText.trim() || isLoading
                    ? "bg-slate-800/80 text-slate-500"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/10"
                }`}
              >
                <span className="hidden sm:inline">질문하기</span>
                <Send className="w-3.5 h-3.5 shrink-0" />
              </button>
            </form>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>* 기밀 유지: 사내에 업로드된 취업규칙 텍스트는 암호화 통신으로 연동됩니다.</span>
              <span className="font-mono">Enter누르면 전송 / Shift+Enter는 줄 바꿈</span>
            </div>
          </div>

        </section>

      </main>

      {/* REPORT MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="bg-slate-950 p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">사내 보관용 인사노무 심층 법률 보고서</h3>
                  <p className="text-xs text-slate-400 mt-0.5">상담 대화 내역 전체를 토대로 자동 빌드된 사내 보고서 모델</p>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-200 p-1 bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer transition-all text-xs font-semibold px-2"
              >
                닫기 ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-950/20 text-slate-200">
              {isGeneratingReport ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-4 border-indigo-900 border-t-indigo-400 animate-spin" />
                    <Scale className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-200 animate-pulse">노무 실무 AI 대표위원 보고서 작성 중...</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
                      대화 전체 흐름 분석, 근로기준법 조항 대조, 취업규칙 적법성 위반 여부를 입체적으로 심의하고 있습니다. 약 5초가 소요됩니다.
                    </p>
                  </div>
                </div>
              ) : generatedReport ? (
                <article className="prose prose-sm prose-invert max-w-none bg-slate-900/90 border border-slate-800 p-6 md:p-8 rounded-2xl print:bg-white print:text-black">
                  <ReactMarkdown>{generatedReport}</ReactMarkdown>
                </article>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  보고서를 생성하지 못했습니다.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950 p-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-left">
                <span className="text-[11px] text-amber-500 font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>실제 제도 시행 전 노무사 실사 권장</span>
                </span>
                <span className="text-[10px] text-slate-500 block">이 보고서는 현행 노동 관계법령 행정해석을 기반으로 도출된 의사결정 보조자료입니다.</span>
              </div>
              
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {generatedReport && (
                  <>
                    <button
                      onClick={() => copyToClipboard(generatedReport, "report")}
                      id="report-copy-btn"
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copiedReport ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">복사 완료</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>보고서 전체 복사</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={handlePrint}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>인쇄 / PDF 저장</span>
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold cursor-pointer"
                >
                  닫기
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-800 py-6 px-4 shrink-0 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
              <Scale className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <span className="font-extrabold text-slate-400">근로기준법 및 취업규칙 실무 AI 상담봇</span>
              <span className="block text-[10px] text-slate-600">© 2026 주식회사 한국코콤. All rights reserved.</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400">
            <span className="text-[10px] text-slate-500">주의: 본 서비스는 AI 노무 실무 검토 시스템으로, 사내 특수한 인적 사안에 대해서는 공인노무사 심층 상담을 보강하시길 권고합니다.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
