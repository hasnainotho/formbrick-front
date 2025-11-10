import { useState } from 'react';
import { Star } from 'lucide-react';
import type { Question } from '../../types/form';

interface FormRendererProps {
  questions: Question[];
  onSubmit: (answers: Record<string, unknown>) => void;
  initialAnswers?: Record<string, unknown>;
  readOnly?: boolean;
}

export function FormRenderer({
  questions,
  onSubmit,
  initialAnswers = {},
  readOnly = false,
}: FormRendererProps) {
  const [answers, setAnswers] = useState<Record<string, unknown>>(initialAnswers);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const sortedQuestions = [...questions].sort((a, b) => a.orderIndex - b.orderIndex);

  const shouldShowQuestion = (question: Question): boolean => {
    if (!question.conditionalLogic?.enabled) return true;

    const conditions = question.conditionalLogic.conditions || [];
    if (conditions.length === 0) return true;

    const allConditionsMet = conditions.every(condition => {
      const dependentAnswer = answers[condition.questionId];

      // If the dependent question hasn't been answered yet, allow the
      // dependent question to be shown so the respondent can provide input.
      // This prevents a situation where every question is conditional and
      // nothing is visible on initial render.
      // if (dependentAnswer === undefined || dependentAnswer === null) return true;

      switch (condition.operator) {
        case 'equals':
          return dependentAnswer === condition.value;
        case 'not_equals':
          return dependentAnswer !== condition.value;
        case 'contains':
          return String(dependentAnswer).includes(String(condition.value));
        case 'greater_than':
          return Number(dependentAnswer) > Number(condition.value);
        case 'less_than':
          return Number(dependentAnswer) < Number(condition.value);
        default:
          return true;
      }
    });

    return question.conditionalLogic.action === 'show' ? allConditionsMet : !allConditionsMet;
  };

  const validateQuestion = (question: Question, value: unknown): string | null => {
    if (question.isRequired && (value === undefined || value === '' || value === null)) {
      return 'This field is required';
    }

    if (question.questionType === 'number' && value !== undefined && value !== '') {
      const numValue = Number(value);
      if (question.validationRules.min !== undefined && numValue < question.validationRules.min) {
        return `Value must be at least ${question.validationRules.min}`;
      }
      if (question.validationRules.max !== undefined && numValue > question.validationRules.max) {
        return `Value must be at most ${question.validationRules.max}`;
      }
    }

    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    const visibleQuestions = sortedQuestions.filter(shouldShowQuestion);

    visibleQuestions.forEach(question => {
      const error = validateQuestion(question, answers[question.id!]);
      if (error) {
        newErrors[question.id!] = error;
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      onSubmit(answers);
    }
  };

  const updateAnswer = (questionId: string, value: unknown) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[questionId];
      return newErrors;
    });
  };

  const renderQuestion = (question: Question) => {
    if (!shouldShowQuestion(question)) return null;

    const value = answers[question.id!];
    const error = errors[question.id!];

    return (
      <div key={question.id} className="space-y-2">
        <label className="block text-sm font-medium text-gray-900">
          {question.questionText}
          {question.isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>

        {question.helpText && (
          <p className="text-sm text-gray-500">{question.helpText}</p>
        )}

        {question.questionType === 'short_text' && (
          <input
            type="text"
            value={String(value || '')}
            onChange={e => updateAnswer(question.id!, e.target.value)}
            disabled={readOnly}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        )}

        {question.questionType === 'long_text' && (
          <textarea
            value={String(value || '')}
            onChange={e => updateAnswer(question.id!, e.target.value)}
            disabled={readOnly}
            rows={4}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        )}

        {question.questionType === 'number' && (
          <input
            type="number"
            value={value !== undefined ? String(value) : ''}
            onChange={e => updateAnswer(question.id!, e.target.value ? Number(e.target.value) : undefined)}
            disabled={readOnly}
            min={question.validationRules.min}
            max={question.validationRules.max}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        )}

        {question.questionType === 'rating' && (
          <RatingInput
            value={Number(value) || 0}
            max={question.validationRules.max || 5}
            onChange={v => updateAnswer(question.id!, v)}
            disabled={readOnly}
          />
        )}

        {question.questionType === 'single_choice' && (
          <div className="space-y-2">
            {question.options.map(option => (
              <label key={option.id} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={value === option.value}
                  onChange={e => updateAnswer(question.id!, e.target.value)}
                  disabled={readOnly}
                  className="text-blue-600"
                />
                <span className="text-sm text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
        )}

        {question.questionType === 'multiple_choice' && (
          <div className="space-y-2">
            {question.options.map(option => (
              <label key={option.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={option.value}
                  checked={Array.isArray(value) && value.includes(option.value)}
                  onChange={e => {
                    const currentValues = Array.isArray(value) ? value : [];
                    const newValues = e.target.checked
                      ? [...currentValues, option.value]
                      : currentValues.filter(v => v !== option.value);
                    updateAnswer(question.id!, newValues);
                  }}
                  disabled={readOnly}
                  className="rounded text-blue-600"
                />
                <span className="text-sm text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
        )}

        {question.questionType === 'checkbox' && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={e => updateAnswer(question.id!, e.target.checked)}
              disabled={readOnly}
              className="rounded text-blue-600"
            />
            <span className="text-sm text-gray-700">Yes</span>
          </label>
        )}

        {question.questionType === 'date' && (
          <input
            type="date"
            value={String(value || '')}
            onChange={e => updateAnswer(question.id!, e.target.value)}
            disabled={readOnly}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        )}

        {question.questionType === 'datetime' && (
          <input
            type="datetime-local"
            value={String(value || '')}
            onChange={e => updateAnswer(question.id!, e.target.value)}
            disabled={readOnly}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
        )}

        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    );
  };

  const groupedQuestions = sortedQuestions.reduce((acc, question) => {
    const section = question.section || 'default';
    if (!acc[section]) acc[section] = [];
    acc[section].push(question);
    return acc;
  }, {} as Record<string, Question[]>);

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-8">
      {Object.entries(groupedQuestions).map(([section, sectionQuestions]) => (
        <div key={section} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {section !== 'default' && (
            <h3 className="text-lg font-semibold text-gray-900 mb-6 pb-2 border-b">
              {section}
            </h3>
          )}
          <div className="space-y-6">
            {sectionQuestions.map(renderQuestion)}
          </div>
        </div>
      ))}

      {!readOnly && (
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Submit Response
          </button>
        </div>
      )}
    </form>
  );
}

function RatingInput({
  value,
  max,
  onChange,
  disabled,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map(rating => (
        <button
          key={rating}
          type="button"
          onClick={() => !disabled && onChange(rating)}
          disabled={disabled}
          className={`p-1 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <Star
            size={24}
            className={
              rating <= value
                ? 'fill-yellow-400 text-yellow-400'
                : 'fill-none text-gray-300'
            }
          />
        </button>
      ))}
    </div>
  );
}
