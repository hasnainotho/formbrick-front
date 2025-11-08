import { useState, useEffect } from 'react';
import { formService, type FormWithQuestions } from '../services/formService';

export function useForms(organizationId: string) {
  const [forms, setForms] = useState<FormWithQuestions[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (organizationId) {
      loadForms();
    }
  }, [organizationId]);

  const loadForms = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await formService.getForms(organizationId);
      setForms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load forms');
    } finally {
      setLoading(false);
    }
  };

  const createForm = async (form: Parameters<typeof formService.createForm>[0]) => {
    try {
      const newForm = await formService.createForm(form);
      setForms(prev => [newForm, ...prev]);
      return newForm;
    } catch (err) {
      throw err;
    }
  };

  const updateForm = async (formId: string, updates: Parameters<typeof formService.updateForm>[1]) => {
    try {
      const updated = await formService.updateForm(formId, updates);
      setForms(prev => prev.map(f => f.id === formId ? { ...f, ...updated } : f));
      return updated;
    } catch (err) {
      throw err;
    }
  };

  const deleteForm = async (formId: string) => {
    try {
      await formService.deleteForm(formId);
      setForms(prev => prev.filter(f => f.id !== formId));
    } catch (err) {
      throw err;
    }
  };

  const duplicateForm = async (formId: string, newTitle: string) => {
    try {
      const duplicated = await formService.duplicateForm(formId, newTitle);
      setForms(prev => [duplicated, ...prev]);
      return duplicated;
    } catch (err) {
      throw err;
    }
  };

  return {
    forms,
    loading,
    error,
    loadForms,
    createForm,
    updateForm,
    deleteForm,
    duplicateForm,
  };
}
