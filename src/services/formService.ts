import { apiFetch } from '../lib/api';

export interface FormWithQuestions {
  id: string;
  title: string;
  description?: string;
  form_type?: string;
  is_template?: boolean;
  is_active?: boolean;
  created_at?: string;
  questions?: any[];
  [key: string]: any;
}

export const formService = {
  async getForms(_organizationId: string, filters?: { formType?: string; isTemplate?: boolean; isActive?: boolean; }) {
    const params = new URLSearchParams();
    if (filters?.formType) params.set('form_type', filters.formType);
    const resp = await apiFetch(`/forms${params.toString() ? `?${params.toString()}` : ''}`);
    return resp.forms as FormWithQuestions[];
  },

  async getFormById(formId: string) {
    const resp = await apiFetch(`/forms/${formId}`);
    // convert to the original shape expected by frontend
    const f = resp.form;
    if (!f) return null;
    return {
      id: f.id,
      title: f.title,
      description: f.description,
      form_type: f.form_type,
      is_template: f.is_template,
      is_active: f.is_active,
      created_at: f.created_at,
      questions: f.questions?.map((q: any) => ({
        id: q.id,
        form_id: f.id,
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options,
        validation_rules: q.validation_rules,
        conditional_logic: q.conditional_logic,
        is_required: q.is_required,
        order_index: q.order_index,
        section: q.section,
        help_text: q.help_text,
      })) || [],
    } as FormWithQuestions;
  },

  async createForm(form: Partial<FormWithQuestions>) {
    const payload = {
      title: form.title,
      description: form.description,
      form_type: form.form_type,
      is_template: form.is_template,
      is_active: form.is_active,
      settings: form.settings,
      // optional: include questions directly if provided
      questions: form.questions?.map(q => ({
        id: q.id,
        question_text: q.question_text || q.questionText,
        question_type: q.question_type || q.questionType,
        options: q.options,
        validation_rules: q.validation_rules || q.validationRules,
        conditional_logic: q.conditional_logic || q.conditionalLogic,
        is_required: q.is_required || q.isRequired,
        order_index: q.order_index || q.orderIndex,
        section: q.section,
        help_text: q.help_text || q.helpText,
      })) || [],
    };
    const resp = await apiFetch('/forms', { method: 'POST', body: JSON.stringify(payload) });
    const createdForm = resp.form;
    // if we returned createdForm id and questions supplied, create questions separately
    if (form.questions && form.questions.length > 0) {
      await this.createQuestions(createdForm.id, form.questions as any[]);
    }
    return createdForm;
  },

  async updateForm(formId: string, updates: Partial<FormWithQuestions>) {
    const payload = {
      title: updates.title,
      description: updates.description,
      form_type: updates.form_type,
      is_template: updates.is_template,
      is_active: updates.is_active,
      settings: updates.settings,
    };
    const resp = await apiFetch(`/forms/${formId}`, { method: 'PUT', body: JSON.stringify(payload) });
    return resp.form;
  },

  async deleteForm(formId: string) {
    await apiFetch(`/forms/${formId}`, { method: 'DELETE' });
  },

  async duplicateForm(formId: string, newTitle: string) {
    const original = await this.getFormById(formId);
    if (!original) throw new Error('Form not found');
    const { questions, ...formData } = original;
    const newForm = await this.createForm({ ...formData, title: newTitle, is_template: false });
    if (questions && questions.length > 0) {
      const mapped = questions.map(q => ({
        question_text: q.question_text,
        question_type: q.question_type,
        options: q.options,
        validation_rules: q.validation_rules,
        conditional_logic: q.conditional_logic,
        is_required: q.is_required,
        order_index: q.order_index,
        section: q.section,
        help_text: q.help_text,
      }));
      await this.createQuestions(newForm.id, mapped as any[]);
    }
    return newForm;
  },

  async createQuestions(formId: string, questions: any[]) {
    const resp = await apiFetch(`/forms/${formId}/questions`, { method: 'POST', body: JSON.stringify(questions) });
    return resp.created;
  },

  async updateQuestion(questionId: string, updates: Partial<any>) {
    const resp = await apiFetch(`/questions/${questionId}`, { method: 'PUT', body: JSON.stringify(updates) });
    return resp.question;
  },

  async deleteQuestion(questionId: string) {
    await apiFetch(`/questions/${questionId}`, { method: 'DELETE' });
  },

  async reorderQuestions(_formId: string, questionIds: string[]) {
    // simple approach: update each question's order_index via updateQuestion
    for (let i = 0; i < questionIds.length; i++) {
      const id = questionIds[i];
      await this.updateQuestion(id, { order_index: i });
    }
  },
};
