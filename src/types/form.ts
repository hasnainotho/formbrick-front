export type QuestionType =
  | 'short_text'
  | 'long_text'
  | 'number'
  | 'rating'
  | 'single_choice'
  | 'multiple_choice'
  | 'checkbox'
  | 'date'
  | 'datetime'
  | 'file_upload';

export type FormType = 'audit' | 'inspection' | 'feedback' | 'corrective_action' | 'training' | 'custom';

export interface QuestionOption {
  id: string;
  label: string;
  value: string;
}

export interface ValidationRule {
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
}

export interface ConditionalLogic {
  enabled: boolean;
  conditions?: Array<{
    questionId: string;
    operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
    value: string | number;
  }>;
  action: 'show' | 'hide';
}

export interface Question {
  id?: string;
  formId?: string;
  questionText: string;
  questionType: QuestionType;
  options: QuestionOption[];
  validationRules: ValidationRule;
  conditionalLogic: ConditionalLogic & { workflow?: any[] };
  isRequired: boolean;
  orderIndex: number;
  section?: string;
  helpText?: string;
}

export interface Form {
  id?: string;
  organizationId: string;
  title: string;
  description?: string;
  formType: FormType;
  linkedModule?: string;
  isTemplate: boolean;
  isActive: boolean;
  createdBy?: string;
  settings: {
    theme?: string;
    submitMessage?: string;
    allowAnonymous?: boolean;
  };
  questions?: Question[];
}
