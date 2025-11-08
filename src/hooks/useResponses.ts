import { useState, useEffect } from 'react';
import { responseService, type ResponseWithAnswers, type SubmitResponseData } from '../services/responseService';

export function useResponses(formId: string) {
  const [responses, setResponses] = useState<ResponseWithAnswers[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (formId) {
      loadResponses();
    }
  }, [formId]);

  const loadResponses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await responseService.getResponses(formId);
      setResponses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load responses');
    } finally {
      setLoading(false);
    }
  };

  const submitResponse = async (responseData: SubmitResponseData) => {
    try {
      const resp = await responseService.submitResponse(responseData);
      const newResponse = resp.response as ResponseWithAnswers;
      setResponses(prev => [newResponse, ...prev]);
      return resp;
    } catch (err) {
      throw err;
    }
  };

  const updateResponse = async (responseId: string, updates: Parameters<typeof responseService.updateResponse>[1]) => {
    try {
      const updated = await responseService.updateResponse(responseId, updates);
      setResponses(prev => prev.map(r => r.id === responseId ? { ...r, ...updated } : r));
      return updated;
    } catch (err) {
      throw err;
    }
  };

  const deleteResponse = async (responseId: string) => {
    try {
      await responseService.deleteResponse(responseId);
      setResponses(prev => prev.filter(r => r.id !== responseId));
    } catch (err) {
      throw err;
    }
  };

  return {
    responses,
    loading,
    error,
    loadResponses,
    submitResponse,
    updateResponse,
    deleteResponse,
  };
}
