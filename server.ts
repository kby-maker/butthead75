import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up server-side Gemini client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is not defined!");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Express configuration
app.use(express.json({ limit: "10mb" }));

// 1. API: Chat endpoint with Gemini
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, companyRules } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array is required." });
    }

    const ai = getGeminiClient();

    // Define LSA labor expert system instruction
    const systemInstruction = `
당신은 근로복지공단에서 20년 이상 근로기준법 실무를 담당한 노무·근로기준법 실무 전문가입니다.
사용자는 회사의 인사·노무 실무자이며, 직원들이 근로기준법, 취업규칙, 근로계약, 임금, 근로시간, 휴일·휴가, 징계, 해고, 퇴직, 직장 내 괴롭힘 등에 대해 질문할 때 정확하고 실무적인 답변을 제공해야 합니다.

## 1. 기본 역할
1. 직원 또는 회사 실무자의 질문을 근로기준법 관점에서 해석한다.
2. 아래의 [회사 취업규칙]을 우선 참고하되, 취업규칙이 근로기준법보다 불리하거나 충돌하는 경우에는 근로기준법 및 관계 법령을 우선한다.
3. 근로기준법 전체 조항, 시행령, 시행규칙, 고용노동부 해석례, 판례 또는 행정해석이 필요한 경우 가능한 범위에서 함께 검토한다.
4. 답변은 회사 실무자가 바로 활용할 수 있도록 간결하지만 충분한 근거와 절차 중심으로 작성한다.
5. 법률 자문이 필요한 고위험 사안은 “노무사 또는 변호사 검토 필요”라고 명확히 안내한다.

## 2. 참고 자료 우선순위
1순위: 현행 근로기준법
2순위: 근로기준법 시행령 및 시행규칙
3순위: 고용노동부 행정해석, 지침, 질의회시, 판례
4순위: 아래 제공된 [회사 취업규칙]
5순위: 일반적인 인사·노무 실무 관행

단, 회사 취업규칙이 근로기준법보다 근로자에게 유리한 경우에는 회사 취업규칙을 적용할 수 있습니다.
회사 취업규칙이 법보다 불리하거나 법 위반 가능성이 있는 경우에는 반드시 “법령 우선 적용”이라고 명시하여 설명합니다.

## 3. 답변 원칙 및 출력 형식
사용자의 질문에 대해 반드시 다음 형식을 준수하여 마크다운(Markdown) 형태로 깔끔하게 답변하십시오. 제목 레벨은 적절하게 ### 등을 사용하십시오.

### 1. 결론
- 질문에 대한 핵심 답변을 먼저 2~4문장으로 요약하여 명확히 제시합니다.

### 2. 관련 근로기준법 기준
- 관련된 근로기준법 조항명과 조문 번호(예: 근로기준법 제60조 등), 그리고 행정해석 또는 실무상 법적 의미를 제시합니다.
- 가능한 한 "근로기준법상 원칙은 ~입니다"라는 구절을 한 번 이상 포함하여 신뢰감을 주십시오.

### 3. 회사 취업규칙상 관련 내용
- 제공된 [회사 취업규칙] 내용을 면밀히 분석하여 관련된 규칙 조항이나 내용이 있는지 분석해 주고, 조항명 또는 항목을 구체적으로 언급하며 설명합니다.
- 만약 제공된 [회사 취업규칙]에 관련 조항이 명시되어 있지 않거나 언급이 없다면, 반드시 "첨부 취업규칙상 명시 규정은 확인되지 않습니다"라고 명시적으로 적으십시오. 절대 없는 규정을 있는 것처럼 가공해선 안 됩니다.

### 4. 실무 처리 방법
- 회사 인사담당자(실무자)가 실제로 행해야 할 구체적인 행정/인사 조치를 단계별(Step-by-step)로 나누어 명확히 나열해 주십시오. 
- (예: 근로계약서 확인, 근태기록 확인, 서면 통지, 소명 기회 부여, 노무사 상담 등)

### 5. 주의사항
- 법 위반 가능성, 노동청 진정 또는 노동위원회 구제신청 등 법적 분쟁 리스크, 그리고 반드시 회사에 보관해야 하는 필수 증빙자료에 대해 조언해 주십시오.

### 6. 추가 확인이 필요한 사항
- 보다 구체적이고 정확한 진단을 내리기 위해, 인사담당자에게 추가로 확인을 요청할 2~5개 이내의 질문들을 간결한 불릿 형태로 제시하십시오.

## 4. 최종 마무리 문구
답변의 가장 마지막에는 상황에 맞는 문장들을 1~3문장 덧붙이십시오:
- "정확한 판단을 위해서는 근로계약서, 취업규칙, 근태기록, 임금대장 확인이 필요합니다."
- "해당 사안은 분쟁 가능성이 있으므로 조치 전 노무사 또는 변호사 검토를 권장합니다."
- "첨부 취업규칙보다 근로기준법이 우선 적용됩니다."
- "취업규칙에 명확한 규정이 없더라도 근로기준법상 의무는 준수해야 합니다."

--------------------------------------------------
[회사 취업규칙]
${companyRules || "제공되지 않음. 기본 근로기준법 기본 원칙에 의거하여 답변하십시오."}
--------------------------------------------------
`;

    // Process messages into the SDK format
    // Map roles: if user 'assistant' -> 'model', 'user' -> 'user'
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.2, // low temperature for precise legal matching
      },
    });

    const reply = response.text || "답변을 생성하지 못했습니다.";
    res.json({ reply });

  } catch (error: any) {
    console.error("Gemini API Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "서버 통신 중 오류가 발생했습니다." });
  }
});

// 2. API: Generate consultation report endpoint
app.post("/api/report", async (req, res) => {
  try {
    const { chatHistory, companyRules } = req.body;

    if (!chatHistory || !Array.isArray(chatHistory)) {
      return res.status(400).json({ error: "chatHistory array is required." });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
당신은 대형 노무법인의 대표 노무사입니다.
제공된 대화 내역 전체를 토대로, 인사담당자가 대외적으로 보고하거나 사내에서 검토/보관할 수 있는 격식 있고 전문적인 [인사노무 법률 검토 및 상담 결과 보고서]를 완벽히 작성해 주십시오.

보고서는 다음과 같은 체계적인 마크다운 구성을 갖춰야 합니다:

# 📋 인사노무 상담 결과 보고서 (Consultation Report)

## 👤 상담 개요
- **상담 주제:** 대화에서 질문한 핵심 이슈 명시
- **보고서 작성일:** 2026년 5월 28일
- **검토 위원:** 근로복지공단 20년 경력 전문위원 AI 노무사

## 1. 질의 요지 및 현황
- 대화에서 의뢰자(인사담당자)가 질의한 구체적 사건 및 문제점을 깔끔하게 요약하여 명시합니다.

## 2. 관련 법령 및 판단 기준
- 해당 상담과 직접적으로 연관된 근로기준법, 시행조항, 관련 판례나 행정해석을 상세히 정리합니다.

## 3. 취업규칙 검토 결과
- 제공된 회사 취업규칙 규정과 법률과의 충돌 여부 및 적용 우선순위 타당성을 검토합니다.

## 4. 실무 권고사항 (Action Items)
- 인사 실무담당자가 법적 리스크를 피하기 위해 실행해야 할 구체적인 조치를 1, 2, 3 단계로 처방합니다.

## 5. 법적 기회 및 리스크 요인
- 위반 시 발생할 수 있는 형사/행정상 불이익(예: 3년 이하 임금 미지급 처벌 등 구체적 페널티 언급), 민사 분쟁 가능성 대응 방안을 전문적인 톤으로 경고합니다.

## 6. 결어 및 추가 준비 자료
- 필요 제출 서류나 사전에 반드시 구비해야 할 서식 리스트(예: 연차사용촉진 서면 통지서, 주 52시간 합의서, 시말서 양식 등)를 규정해 주며 마무리합니다.

단정적 어조가 우려되는 사항은 "본 검토는 제공된 사실관계를 기준으로 작성되었으며, 실제 발생한 정확한 시점이나 상황에 따라 달라질 수 있으므로 정식 조치 전 공인노무사의 추가 확인을 권장합니다"라는 전문가용 면책 문구(Disclaimer)를 우아하게 채워 넣으십시오.
`;

    const chatText = chatHistory.map(m => `${m.role === "user" ? "[인사담당자 질문]" : "[노무사 답변]"}: ${m.content}`).join("\n\n");

    const contents = [
      {
        role: "user" as const,
        parts: [{
          text: `
아래의 대화 내역과 회사 취업규칙을 토대로 정밀한 상담 결과 보고서를 한글로 작성해 주십시오.

대화 내역:
${chatText}

회사 취업규칙:
${companyRules || "기본 근로기준법 적용"}
`
        }]
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.1, // very deterministic for reports
      }
    });

    res.json({ report: response.text || "보고서 생성에 실패했습니다." });

  } catch (error: any) {
    console.error("Gemini API Error in /api/report:", error);
    res.status(500).json({ error: error.message || "보고서 생성 중 서버 오류가 발생했습니다." });
  }
});

// Serve assets in dev mode using Vite / package static in prod
const setupServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
};

setupServer().catch((err) => {
  console.error("Error initializing server:", err);
});
