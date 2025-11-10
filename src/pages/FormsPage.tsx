import { useState, useEffect } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import { FormList } from '../components/forms/FormList';
import { FormBuilder } from '../components/forms/FormBuilder';
import { FormRenderer } from '../components/forms/FormRenderer';
import { FormAnalyticsDashboard } from '../components/analytics/FormAnalytics';
import { useForms } from '../hooks/useForms';
import { useResponses } from '../hooks/useResponses';
import { formService } from '../services/formService';
import type { Form } from '../types/form';

type View = 'list' | 'create' | 'edit' | 'view' | 'fill' | 'analytics';

export function FormsPage({ organizationId, userId, userEmail }: { organizationId: string; userId: string, userEmail: string }) {
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [currentForm, setCurrentForm] = useState<Form | null>(null);

  const { forms, loading, createForm, updateForm, deleteForm, duplicateForm, loadForms } = useForms(organizationId);
  const { submitResponse } = useResponses(selectedFormId || '');

  useEffect(() => {
    if (selectedFormId && (currentView === 'edit' || currentView === 'fill' || currentView === 'view')) {
      loadFormData(selectedFormId);
    }
  }, [selectedFormId, currentView]);

  const loadFormData = async (formId: string) => {
    try {
      const form = await formService.getFormById(formId);
      if (form) {
        setCurrentForm({
          id: form.id,
          organizationId: form.organization_id,
          title: form.title,
          description: form.description || undefined,
          formType: (form.form_type ?? 'custom') as Form['formType'],
          linkedModule: form.linked_module || undefined,
          isTemplate: !!form.is_template,
          isActive: !!form.is_active,
          createdBy: form.created_by || undefined,
          settings: form.settings as Form['settings'],
          questions: form.questions?.map(q => ({
            id: q.id,
            formId: q.form_id,
            questionText: q.question_text,
            questionType: q.question_type,
            options: q.options as NonNullable<Form['questions']>[number]['options'],
            validationRules: q.validation_rules as NonNullable<Form['questions']>[number]['validationRules'],
            conditionalLogic: q.conditional_logic as NonNullable<Form['questions']>[number]['conditionalLogic'],
            isRequired: q.is_required,
            orderIndex: q.order_index,
            section: q.section || undefined,
            helpText: q.help_text || undefined,
          })),
        });
      }
    } catch (err) {
      console.error('Failed to load form:', err);
    }
  };

  const handleCreateNew = () => {
    setCurrentForm({
      organizationId,
      title: 'New Form',
      description: '',
      formType: 'custom',
      isTemplate: false,
      isActive: true,
      createdBy: userId,
      settings: {},
      questions: [],
    });
    setSelectedFormId(null);
    setCurrentView('create');
  };

  const handleSaveForm = async () => {
    if (!currentForm) return;

    try {
      if (currentView === 'create') {
        const { questions, ...formData } = currentForm;
        const newForm = await createForm(formData);

        if (questions && questions.length > 0) {
          const questionsToCreate = questions.map(q => ({
            form_id: newForm.id,
            question_text: q.questionText,
            question_type: q.questionType,
            options: q.options as unknown as Record<string, unknown>,
            validation_rules: q.validationRules as unknown as Record<string, unknown>,
            conditional_logic: q.conditionalLogic as unknown as Record<string, unknown>,
            is_required: q.isRequired,
            order_index: q.orderIndex,
            section: q.section,
            help_text: q.helpText,
          }));
          await formService.createQuestions(newForm.id, questionsToCreate);
        }

        await loadForms();
        setCurrentView('list');
      } else if (currentView === 'edit' && selectedFormId) {
        const { questions, ...formData } = currentForm;
        await updateForm(selectedFormId, formData);

        const existingForm = await formService.getFormById(selectedFormId);
        const existingQuestionIds = existingForm?.questions?.map(q => q.id) || [];

        if (questions) {
          const questionsToUpdate = questions.filter(q => q.id && existingQuestionIds.includes(q.id));
          const questionsToCreate = questions.filter(q => !q.id || !existingQuestionIds.includes(q.id));

          for (const q of questionsToUpdate) {
            await formService.updateQuestion(q.id!, {
              question_text: q.questionText,
              question_type: q.questionType,
              options: q.options as unknown as Record<string, unknown>,
              validation_rules: q.validationRules as unknown as Record<string, unknown>,
              conditional_logic: q.conditionalLogic as unknown as Record<string, unknown>,
              is_required: q.isRequired,
              order_index: q.orderIndex,
              section: q.section,
              help_text: q.helpText,
            });
          }

          if (questionsToCreate.length > 0) {
            const newQuestions = questionsToCreate.map(q => ({
              form_id: selectedFormId,
              question_text: q.questionText,
              question_type: q.questionType,
              options: q.options as unknown as Record<string, unknown>,
              validation_rules: q.validationRules as unknown as Record<string, unknown>,
              conditional_logic: q.conditionalLogic as unknown as Record<string, unknown>,
              is_required: q.isRequired,
              order_index: q.orderIndex,
              section: q.section,
              help_text: q.helpText,
            }));
            await formService.createQuestions(selectedFormId!, newQuestions);
          }
        }

        await loadForms();
        setCurrentView('list');
      }
    } catch (err) {
      console.error('Failed to save form:', err);
      alert('Failed to save form. Please try again.');
    }
  };

  const handleSubmitResponse = async (answers: Record<string, unknown>) => {
    if (!selectedFormId) return;

    try {
      const answersArray = Object.entries(answers).map(([questionId, value]) => {
        const answer: {
          questionId: string;
          answerText?: string | null;
          answerNumber?: number | null;
          answerDate?: string | null;
          answerJson?: unknown;
        } = { questionId };

        if (typeof value === 'string') {
          answer.answerText = value;
        } else if (typeof value === 'number') {
          answer.answerNumber = value;
        } else if (value instanceof Date) {
          answer.answerDate = value.toISOString().split('T')[0];
        } else {
          answer.answerJson = value;
        }

        return answer;
      });

      const resp = await submitResponse({
        formId: selectedFormId,
        respondentId: userId,
        respondentEmail: userEmail,
        answers: answersArray,
      });

      alert('Response submitted successfully!');

      // If backend workflow requested next form navigation, go to that form's fill view
      const nextFormId = resp?.next_form_id || resp?.nextFormId;
      if (nextFormId) {
        setSelectedFormId(nextFormId);
        setCurrentView('fill');
      } else {
        setCurrentView('list');
      }
    } catch (err) {
      console.error('Failed to submit response:', err);
      alert('Failed to submit response. Please try again.');
    }
  };

  const handleDuplicate = async (formId: string) => {
    const original = forms.find(f => f.id === formId);
    if (!original) return;

    const newTitle = prompt('Enter title for duplicated form:', `${original.title} (Copy)`);
    if (!newTitle) return;

    try {
      await duplicateForm(formId, newTitle);
      await loadForms();
    } catch (err) {
      console.error('Failed to duplicate form:', err);
      alert('Failed to duplicate form. Please try again.');
    }
  };

  const handleDelete = async (formId: string) => {
    if (!confirm('Are you sure you want to delete this form?')) return;

    try {
      await deleteForm(formId);
    } catch (err) {
      console.error('Failed to delete form:', err);
      alert('Failed to delete form. Please try again.');
    }
  };

  if (loading && currentView === 'list') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {currentView === 'list' && (
          <>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Forms</h1>
                <p className="text-gray-600 mt-2">Create and manage dynamic forms for your QMS</p>
              </div>
              <button
                onClick={handleCreateNew}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus size={20} />
                Create Form
              </button>
            </div>

            <FormList
              forms={forms}
              onView={formId => {
                setSelectedFormId(formId);
                setCurrentView('analytics');
              }}
              onFill={formId => {
                setSelectedFormId(formId);
                setCurrentView('fill');
              }}
              onEdit={formId => {
                setSelectedFormId(formId);
                setCurrentView('edit');
              }}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
            />
          </>
        )}

        {(currentView === 'create' || currentView === 'edit') && currentForm && (
          <>
            <button
              onClick={() => setCurrentView('list')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
            >
              <ArrowLeft size={20} />
              Back to Forms
            </button>
            <FormBuilder
              form={currentForm}
              onChange={setCurrentForm}
              onSave={handleSaveForm}
            />
          </>
        )}

        {currentView === 'fill' && currentForm && (
          <>
            <button
              onClick={() => setCurrentView('list')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
            >
              <ArrowLeft size={20} />
              Back to Forms
            </button>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{currentForm.title}</h2>
              {currentForm.description && (
                <p className="text-gray-600 mb-6">{currentForm.description}</p>
              )}
              <FormRenderer
                questions={currentForm.questions || []}
                onSubmit={handleSubmitResponse}
              />
            </div>
          </>
        )}

        {currentView === 'analytics' && selectedFormId && currentForm && (
          <>
            <button
              onClick={() => setCurrentView('list')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
            >
              <ArrowLeft size={20} />
              Back to Forms
            </button>
            <FormAnalyticsDashboard formId={selectedFormId} formTitle={currentForm.title} />
          </>
        )}
      </div>
    </div>
  );
}
