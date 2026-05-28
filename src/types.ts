export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface Scenario {
  id: string;
  keyword: string;
  title: string;
  description: string;
  exampleQuestion: string;
}
