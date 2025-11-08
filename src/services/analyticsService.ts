import { apiFetch } from '../lib/api';

export interface FormAnalytics {
  totalResponses: number;
  responsesByStatus: Record<string, number>;
  averageCompletionTime?: number;
  questionAnalytics: QuestionAnalytics[];
}

export interface QuestionAnalytics {
  questionId: string;
  questionText: string;
  questionType: string;
  totalAnswers: number;
  answers: unknown[];
  statistics?: {
    numericAverage?: number;
    numericMin?: number;
    numericMax?: number;
    mostCommon?: string;
    distribution?: Record<string, number>;
  };
}

export const analyticsService = {
  async getFormAnalytics(formId: string): Promise<FormAnalytics> {
    const { form } = await apiFetch(`/forms/${formId}`);
    const { responses } = await apiFetch(`/responses?form_id=${encodeURIComponent(formId)}`);

    const responsesByStatus: Record<string, number> = {};
    responses?.forEach((r: any) => {
      responsesByStatus[r.status] = (responsesByStatus[r.status] || 0) + 1;
    });

    const questionAnalytics: QuestionAnalytics[] = (form.questions || []).map((question: any) => {
      const answers = (responses || []).flatMap((r: any) => r.answers?.filter((a: any) => a.question_id === question.id) || []);

      const analytics: QuestionAnalytics = {
        questionId: question.id,
        questionText: question.question_text,
        questionType: question.question_type,
        totalAnswers: answers.length,
        answers: answers,
      };

      if (question.question_type === 'number' || question.question_type === 'rating') {
        const numericAnswers = answers.map((a: any) => a.answer_number).filter((n: any) => n !== null && n !== undefined);
        if (numericAnswers.length > 0) {
          analytics.statistics = {
            numericAverage: numericAnswers.reduce((a: number, b: number) => a + b, 0) / numericAnswers.length,
            numericMin: Math.min(...numericAnswers),
            numericMax: Math.max(...numericAnswers),
          };
        }
      }

      if (question.question_type === 'single_choice' || question.question_type === 'multiple_choice') {
        const distribution: Record<string, number> = {};
        answers.forEach((a: any) => {
          if (a.answer_text) distribution[a.answer_text] = (distribution[a.answer_text] || 0) + 1;
          if (Array.isArray(a.answer_json)) a.answer_json.forEach((c: string) => (distribution[c] = (distribution[c] || 0) + 1));
        });
        const mostCommon = Object.entries(distribution).sort((a, b) => b[1] - a[1])[0]?.[0];
        analytics.statistics = { distribution, mostCommon };
      }

      return analytics;
    });

    return {
      totalResponses: (responses || []).length,
      responsesByStatus,
      questionAnalytics,
    };
  },

  async exportResponsesToCSV(formId: string): Promise<string> {
    const { form } = await apiFetch(`/forms/${formId}`);
    const { responses } = await apiFetch(`/responses?form_id=${encodeURIComponent(formId)}`);

    if (!responses || responses.length === 0) return 'No responses to export';

    const headers = ['Response ID', 'Submitted At', 'Status', 'Respondent Email', ...((form.questions || []).map((q: any) => q.question_text))];
    const rows = (responses || []).map((response: any) => {
      const base = [response.id, response.submitted_at, response.status, response.respondent_email || ''];
      (form.questions || []).forEach((question: any) => {
        const ans = (response.answers || []).find((a: any) => a.question_id === question.id);
        if (ans) {
          const value = ans.answer_text || (ans.answer_number !== undefined ? String(ans.answer_number) : '') || ans.answer_date || (ans.answer_json ? JSON.stringify(ans.answer_json) : '');
          base.push(value);
        } else base.push('');
      });
      return base;
    });

    type CSVCell = string | number | boolean | null | undefined;
    type CSVRow = CSVCell[];

    const typedHeaders: string[] = headers;
    const typedRows: CSVRow[] = rows.map((r: any) => r.map((c: any) => c as CSVCell));

    const csv: string = [
      typedHeaders.map((h: string) => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...typedRows.map((r: CSVRow) => r.map((c: CSVCell) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    return csv;
  },
};
