import { useState, useEffect } from 'react';
import { Plus, X, Save, ChevronDown, ChevronRight } from 'lucide-react';
import type { Question, QuestionOption } from '../../types/form';

interface QuestionEditorProps {
  question: Question;
  questions?: Question[]; // list of sibling questions to reference in conditional logic
  onChange: (updates: Partial<Question>) => void;
  onClose: () => void;
}

export function QuestionEditor({ question, questions = [], onChange, onClose }: QuestionEditorProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formsList, setFormsList] = useState<Array<{ id: string; title: string }>>([]);

  useEffect(() => {
    // load available forms so we can present them for set_next_form action
    let mounted = true;
    import('../../services/formService').then(mod => {
      try {
        mod.formService.getForms('')
          .then((fs: any[]) => {
            if (!mounted) return;
            setFormsList((fs || []).map(f => ({ id: f.id, title: f.title })));
          })
          .catch(() => {});
      } catch (e) {
        // ignore
      }
    });
    return () => { mounted = false; };
  }, []);

  const addOption = () => {
    const newOption: QuestionOption = {
      id: `opt-${Date.now()}`,
      label: `Option ${question.options.length + 1}`,
      value: `option_${question.options.length + 1}`,
    };
    onChange({ options: [...question.options, newOption] });
  };

  const updateOption = (optionId: string, updates: Partial<QuestionOption>) => {
    onChange({
      options: question.options.map(opt =>
        opt.id === optionId ? { ...opt, ...updates } : opt
      ),
    });
  };

  const deleteOption = (optionId: string) => {
    onChange({
      options: question.options.filter(opt => opt.id !== optionId),
    });
  };

  const needsOptions = [
    'single_choice',
    'multiple_choice',
    'checkbox',
  ].includes(question.questionType);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Question Text
        </label>
        <input
          type="text"
          value={question.questionText}
          onChange={e => onChange({ questionText: e.target.value })}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter your question"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Help Text (Optional)
        </label>
        <input
          type="text"
          value={question.helpText || ''}
          onChange={e => onChange({ helpText: e.target.value })}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Additional guidance for respondents"
        />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={question.isRequired}
            onChange={e => onChange({ isRequired: e.target.checked })}
            className="rounded text-blue-600"
          />
          <span className="text-sm text-gray-700">Required</span>
        </label>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Section
          </label>
          <input
            type="text"
            value={question.section || ''}
            onChange={e => onChange({ section: e.target.value })}
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Contact Info"
          />
        </div>
      </div>

      {needsOptions && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">Options</label>
            <button
              onClick={addOption}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Plus size={16} />
              Add Option
            </button>
          </div>
          <div className="space-y-2">
            {question.options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                <input
                  type="text"
                  value={option.label}
                  onChange={e => updateOption(option.id, { label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                  className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Option label"
                />
                <button
                  onClick={() => deleteOption(option.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {question.questionType === 'number' && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Min Value
            </label>
            <input
              type="number"
              value={question.validationRules.min || ''}
              onChange={e =>
                onChange({
                  validationRules: {
                    ...question.validationRules,
                    min: e.target.value ? Number(e.target.value) : undefined,
                  },
                })
              }
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Value
            </label>
            <input
              type="number"
              value={question.validationRules.max || ''}
              onChange={e =>
                onChange({
                  validationRules: {
                    ...question.validationRules,
                    max: e.target.value ? Number(e.target.value) : undefined,
                  },
                })
              }
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {question.questionType === 'rating' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Rating Scale (1 to Max)
          </label>
          <input
            type="number"
            value={question.validationRules.max || 5}
            onChange={e =>
              onChange({
                validationRules: {
                  ...question.validationRules,
                  min: 1,
                  max: Number(e.target.value),
                },
              })
            }
            className="w-32 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="2"
            max="10"
          />
        </div>
      )}
      {/* Conditional logic & workflow */}
      <div className="mt-4 border-t pt-4">
        <button
          onClick={() => setShowAdvanced(s => !s)}
          className="w-full flex items-center justify-between px-3 py-2 bg-gray-50 border border-gray-200 rounded"
          type="button"
        >
          <span className="text-sm font-medium text-gray-700">Conditional logic & Workflow</span>
          {showAdvanced ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>

        {showAdvanced && (
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={Boolean(question.conditionalLogic?.enabled)}
                onChange={e =>
                  onChange({
                    conditionalLogic: {
                      ...(question.conditionalLogic || {}),
                      enabled: e.target.checked,
                    },
                  })
                }
                className="rounded text-blue-600"
              />
              <span className="text-sm text-gray-700">Enable conditional logic</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
              <select
                value={question.conditionalLogic?.action || 'show'}
                onChange={e =>
                  onChange({
                    conditionalLogic: {
                      ...(question.conditionalLogic || {}),
                      action: e.target.value as 'show' | 'hide',
                    },
                  })
                }
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="show">Show when conditions match</option>
                <option value="hide">Hide when conditions match</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Conditions</label>
                <button
                  onClick={() => {
                    const existing = question.conditionalLogic?.conditions || [];
                    onChange({
                      conditionalLogic: {
                        ...(question.conditionalLogic || {}),
                        // default the condition to this question by default
                        conditions: [...existing, { questionId: question.id || '', operator: 'equals', value: '' }],
                      },
                    });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  type="button"
                >
                  <Plus size={14} />
                  Add Condition
                </button>
              </div>

              <div className="space-y-2">
                {(question.conditionalLogic?.conditions || []).map((cond, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <select
                      value={cond.questionId}
                      onChange={e => {
                        const newConds = (question.conditionalLogic?.conditions || []).map((c, i) => i === idx ? { ...c, questionId: e.target.value } : c);
                        onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), conditions: newConds } });
                      }}
                      className="border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="">-- select question --</option>
                      {questions.map(q => (
                        <option key={q.id} value={q.id}>{q.id === question.id ? `(this question) ${q.questionText}` : q.questionText}</option>
                      ))}
                    </select>

                    <select
                      value={cond.operator}
                      onChange={e => {
                        const op = e.target.value as 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
                        const newConds = (question.conditionalLogic?.conditions || []).map((c, i) => i === idx ? { ...c, operator: op } : c);
                        onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), conditions: newConds } });
                      }}
                      className="border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="equals">equals</option>
                      <option value="not_equals">not equals</option>
                      <option value="contains">contains</option>
                      <option value="greater_than">greater than</option>
                      <option value="less_than">less than</option>
                    </select>

                    <input
                      type="text"
                      value={cond.value as any}
                      onChange={e => {
                        const newConds = (question.conditionalLogic?.conditions || []).map((c, i) => i === idx ? { ...c, value: e.target.value } : c);
                        onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), conditions: newConds } });
                      }}
                      className="border border-gray-300 rounded px-2 py-1 flex-1"
                    />

                    <button
                      onClick={() => {
                        const newConds = (question.conditionalLogic?.conditions || []).filter((_, i) => i !== idx);
                        onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), conditions: newConds } });
                      }}
                      className="text-red-500 hover:text-red-700"
                      type="button"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Workflow Actions</label>
                <button
                  onClick={() => {
                    const existing = question.conditionalLogic?.workflow || [];
                    onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: [...existing, { type: 'set_response_status', status: 'pending_approval' }] } });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  type="button"
                >
                  <Plus size={14} />
                  Add Action
                </button>
              </div>

              <div className="space-y-2">
                {(question.conditionalLogic?.workflow || []).map((act: any, idx: number) => (
                  <div key={idx} className="border p-2 rounded">
                    <div className="flex items-center gap-2 mb-2">
                      <select
                        value={act.type}
                        onChange={e => {
                          const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, type: e.target.value } : a);
                          onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                        }}
                        className="border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="set_response_status">Set response status</option>
                        <option value="create_ticket">Create ticket</option>
                        <option value="send_email">Send email</option>
                        <option value="set_next_form">Set next form</option>
                      </select>

                      <button
                        onClick={() => {
                          const newActions = (question.conditionalLogic?.workflow || []).filter((_, i) => i !== idx);
                          onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                        }}
                        className="text-red-500 hover:text-red-700 ml-auto"
                        type="button"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    {/* action params */}
                    {act.type === 'set_response_status' && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-sm">Status</label>
                        <select
                          value={act.status || 'pending_approval'}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, status: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          className="border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="draft">draft</option>
                          <option value="submitted">submitted</option>
                          <option value="pending_approval">pending_approval</option>
                          <option value="approved">approved</option>
                          <option value="rejected">rejected</option>
                        </select>
                      </div>
                    )}

                    {act.type === 'create_ticket' && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <input
                            type="email"
                            value={act.email || ''}
                            onChange={e => {
                              const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, email: e.target.value } : a);
                              onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                            }}
                            placeholder="notify email (optional)"
                            className="flex-1 border border-gray-300 rounded px-2 py-1"
                          />
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={Boolean(act.notify_email)}
                              onChange={e => {
                                const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, notify_email: e.target.checked } : a);
                                onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                              }}
                              className="rounded text-blue-600"
                            />
                            <span className="text-sm text-gray-700">Notify email</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={act.initial_form_id || ''}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, initial_form_id: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          placeholder="initial form id (optional)"
                          className="w-full border border-gray-300 rounded px-2 py-1"
                        />
                      </div>
                    )}

                    {act.type === 'send_email' && (
                      <div className="space-y-2">
                        <input
                          type="email"
                          value={act.email || ''}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, email: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          placeholder="to email (optional)"
                          className="w-full border border-gray-300 rounded px-2 py-1"
                        />
                        <input
                          type="text"
                          value={act.subject || ''}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, subject: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          placeholder="subject"
                          className="w-full border border-gray-300 rounded px-2 py-1"
                        />
                        <textarea
                          value={act.body || ''}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, body: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          placeholder="body"
                          className="w-full border border-gray-300 rounded px-2 py-1"
                        />
                      </div>
                    )}

                    {act.type === 'set_next_form' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Next form</label>
                        <select
                          value={act.next_form_id || act.nextFormId || ''}
                          onChange={e => {
                            const newActions = (question.conditionalLogic?.workflow || []).map((a: any, i: number) => i === idx ? { ...a, next_form_id: e.target.value } : a);
                            onChange({ conditionalLogic: { ...(question.conditionalLogic || {}), workflow: newActions } });
                          }}
                          className="w-full border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="">-- select form --</option>
                          {formsList.map(f => (
                            <option key={f.id} value={f.id}>{f.title || f.id}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200 flex items-center gap-2"
        >
          <Save size={16} />
          Done
        </button>
      </div>
    </div>
  );
}
