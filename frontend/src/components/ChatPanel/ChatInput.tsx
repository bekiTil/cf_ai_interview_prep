import { useState, useRef, KeyboardEvent } from 'react';
import { useInterview } from '../../context/InterviewContext';
import { useWorkerAPI } from '../../hooks/useWorkerAPI';
import { generateId } from '../../utils/helpers';
import styles from './ChatInput.module.css';

/**
 * Chat input with send button
 */
export default function ChatInput() {
  const { state, dispatch } = useInterview();
  const { chat } = useWorkerAPI();
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = async () => {
    if (!input.trim() || state.isAIThinking) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        id: generateId(),
        role: 'user',
        text: userMessage,
        timestamp: new Date(),
      },
    });

    // Get AI response
    dispatch({ type: 'SET_AI_THINKING', payload: true });

    try {
      const { reply, approved } = await chat(userMessage, state.phase);

      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: generateId(),
          role: 'ai',
          text: reply,
          timestamp: new Date(),
        },
      });

      if (approved) {
        dispatch({ type: 'SET_APPROVED', payload: true });
      }
    } catch (error) {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          id: generateId(),
          role: 'ai',
          text: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        },
      });
    } finally {
      dispatch({ type: 'SET_AI_THINKING', payload: false });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  };

  const disabled = state.isAIThinking || state.phase !== 'discussion';

  return (
    <div className={styles.container}>
      <div className={styles.inputWrapper}>
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={
            state.phase === 'discussion'
              ? 'Type your answer here... (Shift+Enter for newline)'
              : 'Discussion phase only'
          }
          className={styles.textarea}
          disabled={disabled}
          rows={1}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className={styles.sendButton}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>

      {state.approved && state.phase === 'discussion' && (
        <button
          onClick={() => dispatch({ type: 'SET_PHASE', payload: 'coding' })}
          className={styles.moveToCodingButton}
        >
          Move to Coding →
        </button>
      )}
    </div>
  );
}
