import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { SESSION_ID, DEFAULT_PYTHON_CODE } from '../utils/constants';

/**
 * Global state types
 */
export type Phase = 'loading' | 'discussion' | 'coding' | 'feedback';

export interface Message {
  id: string;
  role: 'ai' | 'user';
  text: string;
  timestamp: Date;
}

export interface FeedbackData {
  score: number;
  correctness: string;
  timeComplexity: string;
  spaceComplexity: string;
  edgeCases: string;
  style: string;
  summary: string;
}

export interface InterviewState {
  phase: Phase;
  sessionId: string;
  question: string;
  messages: Message[];
  code: string;
  output: string;
  outputError: string;
  feedback: FeedbackData | null;
  isAIThinking: boolean;
  pyodideReady: boolean;
  approved: boolean;
}

/**
 * Action types
 */
type Action =
  | { type: 'SET_PHASE'; payload: Phase }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_CODE'; payload: string }
  | { type: 'SET_OUTPUT'; payload: { output: string; error: string } }
  | { type: 'SET_FEEDBACK'; payload: FeedbackData }
  | { type: 'SET_AI_THINKING'; payload: boolean }
  | { type: 'SET_PYODIDE_READY'; payload: boolean }
  | { type: 'SET_QUESTION'; payload: string }
  | { type: 'SET_APPROVED'; payload: boolean };

/**
 * Initial state
 */
const initialState: InterviewState = {
  phase: 'loading',
  sessionId: SESSION_ID,
  question: '',
  messages: [],
  code: DEFAULT_PYTHON_CODE,
  output: '',
  outputError: '',
  feedback: null,
  isAIThinking: false,
  pyodideReady: false,
  approved: false,
};

/**
 * Reducer
 */
function interviewReducer(state: InterviewState, action: Action): InterviewState {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.payload };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_CODE':
      return { ...state, code: action.payload };
    case 'SET_OUTPUT':
      return { ...state, output: action.payload.output, outputError: action.payload.error };
    case 'SET_FEEDBACK':
      return { ...state, feedback: action.payload };
    case 'SET_AI_THINKING':
      return { ...state, isAIThinking: action.payload };
    case 'SET_PYODIDE_READY':
      return { ...state, pyodideReady: action.payload };
    case 'SET_QUESTION':
      return { ...state, question: action.payload };
    case 'SET_APPROVED':
      return { ...state, approved: action.payload };
    default:
      return state;
  }
}

/**
 * Context
 */
interface InterviewContextType {
  state: InterviewState;
  dispatch: React.Dispatch<Action>;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

/**
 * Provider component
 */
export function InterviewProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(interviewReducer, initialState);

  return (
    <InterviewContext.Provider value={{ state, dispatch }}>
      {children}
    </InterviewContext.Provider>
  );
}

/**
 * Hook to use interview context
 */
export function useInterview() {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within InterviewProvider');
  }
  return context;
}
