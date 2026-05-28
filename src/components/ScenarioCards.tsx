import React from "react";
import { BookOpen, Calendar, HelpCircle, ShieldAlert, Award, FileText, Ban, Trash2, Clock } from "lucide-react";
import { Scenario } from "../types";

const SCENARIOS: Scenario[] = [
  {
    id: "annual_leave",
    keyword: "연차",
    title: "1년 미만 사원 연차 소급 및 사용 촉진",
    description: "입사 후 1년 미만인 직원의 월별 휴가 발생 및 법적 촉진 절차가 궁금할 때",
    exampleQuestion: "신입사원(입사 1년 미만)이 매달 개근 시 발생하는 연차를 징검다리 휴가로 다 사용하겠다고 하는데, 회사가 이를 불허하거나 혹은 미사용 시 연차사용촉진을 통해 수당을 안 줘도 되나요?"
  },
  {
    id: "probation_dismissal",
    keyword: "수습",
    title: "수습사원 근로계약 해지와 해고예고",
    description: "수습 중인 직원의 능력이 현저히 미달할 때 징계/해고 절차와 예외 여부",
    exampleQuestion: "수습계약 후 2달 된 직원의 근무 성적이 도저히 당사 기준에 미달하여 즉시 해고하려 합니다. 해고사유가 명백하다면 수습 사원에게도 30일 전에 해고예고를 해야 하나요? 취업규칙에는 즉시 해고 3일 전 예고라 쓰여 있는데 어떻게 하나요?"
  },
  {
    id: "harassment",
    keyword: "괴롭힘",
    title: "직장 내 괴롭힘 피해 신고 및 사내 조치",
    description: "사내가해 주장이 접수되었을 때 담당자가 취해야 할 정식 조사 및 징계 절차",
    exampleQuestion: "팀장으로부터 모욕적인 언사를 당했다며 사원이 직장 내 괴롭힘 신고서를 인사팀에 제출했습니다. 취업규칙 15조에 따라 회사가 반드시 진행해야 하는 법적 단계와 행위자 및 피해자 조치는 무엇인가요?"
  },
  {
    id: "rest_times",
    keyword: "휴게",
    title: "근로시간 도중 휴게시간 부여 원칙",
    description: "1일 소정근로시간 중 휴게 부여 방법 및 자유 이용 원칙",
    exampleQuestion: "하루 6시간 일하는 아르바이트생(단시간 근로자)에 대해 퇴근하기 직전에 30분 쉬게 하고 퇴근시켜 달라고 요구합니다. 근로자 동의 하에 휴게시간을 근무 말미 편법 적용해도 위법인가요?"
  },
  {
    id: "dismissal_notice",
    keyword: "해고",
    title: "해고 예고 및 서면 통지 의무",
    description: "해고 발생 시 서면 주의 사항 및 법규가 규정한 사유 기재 원칙",
    exampleQuestion: "오랜 기간 동안 불성실한 태도로 무단결근과 업무 지시 불이행을 일으킨 직원을 정식 부당해고 시비 없이 내보내고 싶습니다. 취업규칙과 근로기준법상 해고예고서면 통지를 하는 완벽한 방법을 알려주세요."
  },
  {
    id: "severance_pay",
    keyword: "퇴직금",
    title: "퇴직금 수급 조건 및 평균 임금 정산",
    description: "1년 이상 근무 여부의 판단과 15시간 미만 초단시간 근로자 예외",
    exampleQuestion: "1주 12시간씩 일하는 단시간 사원이 1년 2개월을 일하고 퇴사했습니다. 우리 취업규칙 21조에는 1년 이상 근무면 퇴직금을 준다고 쓰여 있는데, 이 알바생에게 법적으로 퇴직금을 꼭 줘야 하나요?"
  },
  {
    id: "salaries",
    keyword: "임금",
    title: "임금 지급 4대 원칙과 가산수당 수당",
    description: "통상임금, 평균임금, 연장·야간근로 시 지급 기준의 충돌 사항",
    exampleQuestion: "취업규칙 11조에 명시된 가산수당 규정은 통상임금을 산정 기준으로 삼는데, 만약 회사가 연장근로를 강제했으나 수당을 포괄임금이라는 핑계로 지급하지 않았다면 노동청 고발에서 회사가 승소할 확률이 있나요?"
  },
  {
    id: "warning_limits",
    keyword: "징계",
    title: "무단결근 사원 징계 및 감봉 한도 제약",
    description: "무단결근하는 직원의 소명 절차 및 정당한 징계양정 판단법",
    exampleQuestion: "연락 두절 상태로 4일 넘게 무단결근한 사원에 대해 취업규칙 제16조를 근거로 인사위원회 회부 및 감봉 징계를 시행하려고 합니다. 감봉 액수의 법률적 제한 한도는 정확히 소정근로 기준 얼마인가요?"
  }
];

interface ScenarioCardsProps {
  onSelectScenario: (question: string) => void;
  activeId?: string;
}

export const ScenarioCards: React.FC<ScenarioCardsProps> = ({ onSelectScenario, activeId }) => {
  const getIcon = (id: string) => {
    switch (id) {
      case "annual_leave": return <Calendar className="w-5 h-5 text-indigo-600" />;
      case "probation_dismissal": return <ShieldAlert className="w-5 h-5 text-amber-600" />;
      case "harassment": return <Ban className="w-5 h-5 text-rose-600" />;
      case "rest_times": return <Clock className="w-5 h-5 text-emerald-600" />;
      case "dismissal_notice": return <Trash2 className="w-5 h-5 text-red-600" />;
      case "severance_pay": return <Award className="w-5 h-5 text-purple-600" />;
      case "salaries": return <FileText className="w-5 h-5 text-blue-600" />;
      case "warning_limits": return <BookOpen className="w-5 h-5 text-orange-600" />;
      default: return <HelpCircle className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <HelpCircle className="w-5 h-5 text-slate-700" />
        <h3 className="text-sm font-semibold text-slate-800">자주 물어보는 실무 시나리오</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SCENARIOS.map((scenario) => {
          const isActive = activeId === scenario.id;
          return (
            <button
              key={scenario.id}
              id={`scenario-card-${scenario.id}`}
              onClick={() => onSelectScenario(scenario.exampleQuestion)}
              className={`p-4 text-left rounded-xl border transition-all duration-200 flex flex-col justify-between hover:shadow-md cursor-pointer ${
                isActive
                  ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-100"
                  : "border-slate-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                    {getIcon(scenario.id)}
                  </div>
                  <span className="text-[10px] font-semibold font-mono tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                    {scenario.keyword}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-1 leading-snug">{scenario.title}</h4>
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{scenario.description}</p>
              </div>
              <div className="mt-3 flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-700">
                <span>질문 입력하기 →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
