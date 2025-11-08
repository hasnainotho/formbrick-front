import { apiFetch } from '../lib/api';

export interface ResponseWithAnswers {
  id: string;
  form_id?: string;
  respondent_email?: string;
  status?: string;
  answers?: any[];
}

export interface SubmitResponseData {
  formId: string;
  respondentId?: string | null;
  respondentEmail?: string | null;
  referenceId?: string | null;
  referenceType?: string | null;
  status?: 'draft' | 'submitted';
  answers: Array<{
    questionId: string;
    answerText?: string | null;
    answerNumber?: number | null;
    answerDate?: string | null;
    answerJson?: unknown;
  }>;
}

export const responseService = {
  async getResponses(formId: string, filters?: { status?: string; respondentId?: string; }) {
    const params = new URLSearchParams();
    params.append('form_id', formId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.respondentId) params.append('respondent_id', filters.respondentId);
    const resp = await apiFetch(`/responses?${params.toString()}`);
    return resp.responses as ResponseWithAnswers[];
  },

  async getResponseById(responseId: string) {
    const resp = await apiFetch(`/responses/${responseId}`);
    return resp.response as ResponseWithAnswers | null;
  },

  async submitResponse(responseData: SubmitResponseData) {
    const resp = await apiFetch('/responses', { method: 'POST', body: JSON.stringify(responseData) });
    // return full response so callers can inspect workflow outputs (e.g., resp.next_form_id)
    return resp as { response: ResponseWithAnswers;[key: string]: any };
  },

  async updateResponse(responseId: string, updates: Partial<Partial<ResponseWithAnswers>>) {
    const resp = await apiFetch(`/responses/${responseId}`, { method: 'PUT', body: JSON.stringify(updates) });
    return resp.response as ResponseWithAnswers;
  },

  async updateAnswers(responseId: string, answers: Array<{ questionId: string; answerText?: string | null; answerNumber?: number | null; answerDate?: string | null; answerJson?: unknown; }>) {
    const resp = await apiFetch(`/responses/${responseId}/answers`, { method: 'PUT', body: JSON.stringify(answers) });
    return resp.updated;
  },

  async deleteResponse(responseId: string) {
    // Not yet implemented on backend; fallback to update status or implement when needed.
    await apiFetch(`/responses/${responseId}`, { method: 'DELETE' }).catch(() => null);
  },
};
