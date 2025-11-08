import { useState } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import type { Form, Question, QuestionType } from '../../types/form';
import { QuestionEditor } from './QuestionEditor';

interface FormBuilderProps {
  form: Form;
  onChange: (form: Form) => void;
  onSave: () => void;
}

export function FormBuilder({ form, onChange, onSave }: FormBuilderProps) {
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);

  const addQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: `temp-${Date.now()}`,
      questionText: 'New Question',
      questionType: type,
      options: [],
      validationRules: {},
      conditionalLogic: { enabled: false, action: 'show' },
      isRequired: false,
      orderIndex: form.questions?.length || 0,
    };

    onChange({
      ...form,
      questions: [...(form.questions || []), newQuestion],
    });
    setActiveQuestionId(newQuestion.id!);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    onChange({
      ...form,
      questions: form.questions?.map(q =>
        q.id === questionId ? { ...q, ...updates } : q
      ),
    });
  };

  const deleteQuestion = (questionId: string) => {
    onChange({
      ...form,
      questions: form.questions?.filter(q => q.id !== questionId),
    });
    setActiveQuestionId(null);
  };

  const moveQuestion = (questionId: string, direction: 'up' | 'down') => {
    const questions = [...(form.questions || [])];
    const index = questions.findIndex(q => q.id === questionId);

    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < questions.length - 1)
    ) {
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [questions[index], questions[newIndex]] = [questions[newIndex], questions[index]];

      questions.forEach((q, i) => {
        q.orderIndex = i;
      });

      onChange({ ...form, questions });
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <input
            type="text"
            value={form.title}
            onChange={e => onChange({ ...form, title: e.target.value })}
            className="text-2xl font-bold w-full border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
            placeholder="Form Title"
          />
          <textarea
            value={form.description || ''}
            onChange={e => onChange({ ...form, description: e.target.value })}
            className="mt-2 w-full text-gray-600 border-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-2 py-1"
            placeholder="Form description (optional)"
            rows={2}
          />

          <div className="mt-4 flex gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Form Type
              </label>
              <select
                value={form.formType}
                onChange={e => onChange({ ...form, formType: e.target.value as Form['formType'] })}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="audit">Audit</option>
                <option value="inspection">Inspection</option>
                <option value="feedback">Feedback</option>
                <option value="corrective_action">Corrective Action</option>
                <option value="training">Training</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isTemplate}
                  onChange={e => onChange({ ...form, isTemplate: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span className="text-sm text-gray-700">Save as template</span>
              </label>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {form.questions?.map((question, index) => (
              <div
                key={question.id}
                className={`border rounded-lg p-4 ${activeQuestionId === question.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
                  }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex flex-col gap-1 mt-2">
                    <button
                      onClick={() => moveQuestion(question.id!, 'up')}
                      disabled={index === 0}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      <GripVertical size={16} />
                    </button>
                  </div>

                  <div className="flex-1">
                    {activeQuestionId === question.id ? (
                      <QuestionEditor
                        question={question}
                        questions={form.questions || []}
                        onChange={updates => updateQuestion(question.id!, updates)}
                        onClose={() => setActiveQuestionId(null)}
                      />
                    ) : (
                      <div
                        onClick={() => setActiveQuestionId(question.id!)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-gray-900">
                              {question.questionText}
                              {question.isRequired && (
                                <span className="text-red-500 ml-1">*</span>
                              )}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              Type: {question.questionType.replace('_', ' ')}
                            </p>
                          </div>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              deleteQuestion(question.id!);
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <p className="text-sm font-medium text-gray-700 mb-3">Add Question</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
              <QuestionTypeButton
                label="Short Text"
                onClick={() => addQuestion('short_text')}
              />
              <QuestionTypeButton
                label="Long Text"
                onClick={() => addQuestion('long_text')}
              />
              <QuestionTypeButton
                label="Number"
                onClick={() => addQuestion('number')}
              />
              <QuestionTypeButton
                label="Rating"
                onClick={() => addQuestion('rating')}
              />
              <QuestionTypeButton
                label="Single Choice"
                onClick={() => addQuestion('single_choice')}
              />
              <QuestionTypeButton
                label="Multiple Choice"
                onClick={() => addQuestion('multiple_choice')}
              />
              <QuestionTypeButton
                label="Checkbox"
                onClick={() => addQuestion('checkbox')}
              />
              <QuestionTypeButton
                label="Date"
                onClick={() => addQuestion('date')}
              />
              <QuestionTypeButton
                label="Date & Time"
                onClick={() => addQuestion('datetime')}
              />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onSave}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Save Form
          </button>
        </div>
      </div>
    </div>
  );
}

function QuestionTypeButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 text-sm font-medium text-gray-700 hover:text-blue-700 transition-colors"
    >
      <Plus size={16} />
      {label}
    </button>
  );
}
