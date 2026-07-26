const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${path} failed (${res.status}): ${body}`);
  }
  return res.json();
}

export type Mode = "hr" | "technical" | "coding" | "system_design";

export interface StartSessionResponse {
  session_id: string;
  first_question_id: string;
  first_question: string;
  difficulty: number;
}

export interface AnswerResponse {
  feedback_summary: string;
  strengths: string[];
  improvements: string[];
  next_question_id: string;
  next_question: string;
  difficulty: number;
  is_follow_up: boolean;
}

export interface ReportResponse {
  overall_score: number;
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  coding_score: number;
  improvements: string[];
  recommended_topics: string[];
}

export const api = {
  startSession: (payload: {
    user_name: string;
    mode: Mode;
    company_profile: string;
    resume_text?: string;
  }) =>
    request<StartSessionResponse>("/api/interview/start", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  submitAnswer: (payload: {
    session_id: string;
    question_id: string;
    transcript: string;
    code_submission?: string;
  }) =>
    request<AnswerResponse>("/api/interview/answer", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getReport: (sessionId: string) =>
    request<ReportResponse>(`/api/report/${sessionId}`),

  uploadResume: async (file: File): Promise<{ resume_text: string }> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_URL}/api/resume/upload`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error(`Resume upload failed (${res.status})`);
    return res.json();
  },
};
