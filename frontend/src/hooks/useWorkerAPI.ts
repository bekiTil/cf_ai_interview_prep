import { useCallback } from 'react';
import { WORKER_URL, SESSION_ID } from '../utils/constants';
import { FeedbackData } from '../context/InterviewContext';

/**
 * Hook for all Cloudflare Worker API calls
 */
export function useWorkerAPI() {
  /**
   * Chat with AI
   */
  const chat = useCallback(async (message: string, phase: string): Promise<{ reply: string; approved: boolean }> => {
    try {
      const response = await fetch(`${WORKER_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, sessionId: SESSION_ID, phase }),
      });

      if (!response.ok) {
        throw new Error('Chat request failed');
      }

      const data = await response.json();
      return { reply: data.reply, approved: data.approved || false };
    } catch (error) {
      console.error('Chat error:', error);
      throw new Error('Failed to communicate with AI. Please try again.');
    }
  }, []);

  /**
   * Evaluate code and get feedback
   */
  const evaluate = useCallback(async (code: string, question: string): Promise<FeedbackData> => {
    try {
      const response = await fetch(`${WORKER_URL}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, question, sessionId: SESSION_ID }),
      });

      if (!response.ok) {
        throw new Error('Evaluation failed');
      }

      const data = await response.json();
      return data as FeedbackData;
    } catch (error) {
      console.error('Evaluation error:', error);
      throw new Error('Failed to evaluate code. Please try again.');
    }
  }, []);

  return { chat, evaluate };
}
