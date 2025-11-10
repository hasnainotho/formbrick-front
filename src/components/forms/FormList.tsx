import { FileText, Calendar, Users, Eye, Edit, Trash2, Copy } from 'lucide-react';
import type { FormWithQuestions } from '../../services/formService';

interface FormListProps {
  forms: FormWithQuestions[];
  onView: (formId: string) => void;
  onFill?: (formId: string) => void;
  onEdit: (formId: string) => void;
  onDuplicate: (formId: string) => void;
  onDelete: (formId: string) => void;
}

export function FormList({ forms, onView, onFill, onEdit, onDuplicate, onDelete }: FormListProps) {
  const getFormTypeColor = (type: string) => {
    const colors = {
      audit: 'bg-blue-100 text-blue-700',
      inspection: 'bg-green-100 text-green-700',
      feedback: 'bg-purple-100 text-purple-700',
      corrective_action: 'bg-red-100 text-red-700',
      training: 'bg-yellow-100 text-yellow-700',
      custom: 'bg-gray-100 text-gray-700',
    };
    return colors[type as keyof typeof colors] || colors.custom;
  };

  if (forms.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <FileText size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No forms yet</h3>
        <p className="text-gray-500">Create your first form to get started</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {forms.map(form => (
        <div
          key={form.id}
          className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-shadow"
        >
          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg mb-2">{form.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">{form.description}</p>
              </div>
              {form.is_template && (
                <span className="ml-2 px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
                  Template
                </span>
              )}
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getFormTypeColor(form.form_type ?? 'custom')}`}>
                  {(form.form_type ?? 'custom').replace('_', ' ')}
                </span>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <FileText size={16} />
                  <span>{form.questions?.length || 0} questions</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  <span>{form.created_at ? new Date(form.created_at).toLocaleDateString() : '—'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
              <button
                onClick={() => onView(form.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200"
              >
                <Eye size={16} />
                View
              </button>
              <button
                onClick={() => onFill && onFill(form.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 rounded hover:bg-green-100"
              >
                <Users size={16} />
                Fill
              </button>
              <button
                onClick={() => onEdit(form.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded hover:bg-blue-100"
              >
                <Edit size={16} />
                Edit
              </button>
              <button
                onClick={() => onDuplicate(form.id)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                title="Duplicate"
              >
                <Copy size={16} />
              </button>
              <button
                onClick={() => onDelete(form.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
