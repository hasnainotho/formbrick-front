export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      departments: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          organization_id: string
          department_id: string | null
          full_name: string
          role: 'quality_manager' | 'auditor' | 'department_head' | 'staff_member' | 'admin'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          organization_id: string
          department_id?: string | null
          full_name: string
          role: 'quality_manager' | 'auditor' | 'department_head' | 'staff_member' | 'admin'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          department_id?: string | null
          full_name?: string
          role?: 'quality_manager' | 'auditor' | 'department_head' | 'staff_member' | 'admin'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      forms: {
        Row: {
          id: string
          organization_id: string
          title: string
          description: string | null
          form_type: 'audit' | 'inspection' | 'feedback' | 'corrective_action' | 'training' | 'custom'
          linked_module: string | null
          is_template: boolean
          is_active: boolean
          created_by: string | null
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          title: string
          description?: string | null
          form_type: 'audit' | 'inspection' | 'feedback' | 'corrective_action' | 'training' | 'custom'
          linked_module?: string | null
          is_template?: boolean
          is_active?: boolean
          created_by?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          title?: string
          description?: string | null
          form_type?: 'audit' | 'inspection' | 'feedback' | 'corrective_action' | 'training' | 'custom'
          linked_module?: string | null
          is_template?: boolean
          is_active?: boolean
          created_by?: string | null
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          form_id: string
          question_text: string
          question_type: 'short_text' | 'long_text' | 'number' | 'rating' | 'single_choice' | 'multiple_choice' | 'checkbox' | 'date' | 'datetime' | 'file_upload'
          options: Json
          validation_rules: Json
          conditional_logic: Json
          is_required: boolean
          order_index: number
          section: string | null
          help_text: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          form_id: string
          question_text: string
          question_type: 'short_text' | 'long_text' | 'number' | 'rating' | 'single_choice' | 'multiple_choice' | 'checkbox' | 'date' | 'datetime' | 'file_upload'
          options?: Json
          validation_rules?: Json
          conditional_logic?: Json
          is_required?: boolean
          order_index: number
          section?: string | null
          help_text?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          form_id?: string
          question_text?: string
          question_type?: 'short_text' | 'long_text' | 'number' | 'rating' | 'single_choice' | 'multiple_choice' | 'checkbox' | 'date' | 'datetime' | 'file_upload'
          options?: Json
          validation_rules?: Json
          conditional_logic?: Json
          is_required?: boolean
          order_index?: number
          section?: string | null
          help_text?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      form_responses: {
        Row: {
          id: string
          form_id: string
          respondent_id: string | null
          respondent_email: string | null
          reference_id: string | null
          reference_type: string | null
          status: 'draft' | 'submitted' | 'reviewed' | 'approved'
          submitted_at: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          form_id: string
          respondent_id?: string | null
          respondent_email?: string | null
          reference_id?: string | null
          reference_type?: string | null
          status?: 'draft' | 'submitted' | 'reviewed' | 'approved'
          submitted_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          form_id?: string
          respondent_id?: string | null
          respondent_email?: string | null
          reference_id?: string | null
          reference_type?: string | null
          status?: 'draft' | 'submitted' | 'reviewed' | 'approved'
          submitted_at?: string
          created_at?: string
          updated_at?: string
        }
      }
      answers: {
        Row: {
          id: string
          response_id: string
          question_id: string
          answer_text: string | null
          answer_number: number | null
          answer_date: string | null
          answer_json: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          response_id: string
          question_id: string
          answer_text?: string | null
          answer_number?: number | null
          answer_date?: string | null
          answer_json?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          response_id?: string
          question_id?: string
          answer_text?: string | null
          answer_number?: number | null
          answer_date?: string | null
          answer_json?: Json | null
          created_at?: string
          updated_at?: string
        }
      }
      form_assignments: {
        Row: {
          id: string
          form_id: string
          assigned_to_user: string | null
          assigned_to_department: string | null
          assigned_by: string
          due_date: string | null
          status: 'pending' | 'in_progress' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          form_id: string
          assigned_to_user?: string | null
          assigned_to_department?: string | null
          assigned_by: string
          due_date?: string | null
          status?: 'pending' | 'in_progress' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          form_id?: string
          assigned_to_user?: string | null
          assigned_to_department?: string | null
          assigned_by?: string
          due_date?: string | null
          status?: 'pending' | 'in_progress' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
