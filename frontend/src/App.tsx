import { useEffect } from 'react';
import { InterviewProvider, useInterview } from './context/InterviewContext';
import { useWorkerAPI } from './hooks/useWorkerAPI';
import { usePyodide } from './hooks/usePyodide';
import LoadingScreen from './components/LoadingScreen/LoadingScreen';
import Header from './components/Header/Header';
import ChatPanel from './components/ChatPanel/ChatPanel';
import EditorPanel from './components/EditorPanel/EditorPanel';
import { generateId } from './utils/helpers';

/**
 * Main app content
 */
function AppContent() {
  const { state, dispatch } = useInterview();
  const { chat } = useWorkerAPI();
  const { isReady } = usePyodide();

  // Initialize session on mount
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        // Wait for Pyodide to be ready
        const checkPyodide = setInterval(() => {
          if (isReady && mounted) {
            clearInterval(checkPyodide);
            
            // Transition to discussion phase
            dispatch({ type: 'SET_PHASE', payload: 'discussion' });
            
            // Get initial question from AI
            dispatch({ type: 'SET_AI_THINKING', payload: true });
            
            chat(
              'Hello! I am ready for a technical interview. Please give me a coding problem to solve.',
              'discussion'
            )
              .then(({ reply }) => {
                if (!mounted) return;
                
                // Extract question from reply
                dispatch({ type: 'SET_QUESTION', payload: reply });
                
                // Add AI's first message
                dispatch({
                  type: 'ADD_MESSAGE',
                  payload: {
                    id: generateId(),
                    role: 'ai',
                    text: reply,
                    timestamp: new Date(),
                  },
                });
                
                dispatch({ type: 'SET_AI_THINKING', payload: false });
              })
              .catch((error) => {
                console.error('Failed to get initial question:', error);
                if (mounted) {
                  const defaultMessage = 'Welcome! Let\'s start with a coding problem. Can you implement a function that finds the two numbers in an array that add up to a target sum? Explain your approach first.';
                  dispatch({ type: 'SET_QUESTION', payload: defaultMessage });
                  dispatch({
                    type: 'ADD_MESSAGE',
                    payload: {
                      id: generateId(),
                      role: 'ai',
                      text: defaultMessage,
                      timestamp: new Date(),
                    },
                  });
                  dispatch({ type: 'SET_AI_THINKING', payload: false });
                }
              });
          }
        }, 100);

        // Timeout after 10 seconds if Pyodide doesn't load
        setTimeout(() => {
          if (mounted && !isReady) {
            clearInterval(checkPyodide);
            dispatch({ type: 'SET_PHASE', payload: 'discussion' });
            const message = 'Welcome! Note: Python execution may not be available. Let\'s discuss the problem first.';
            dispatch({ type: 'SET_QUESTION', payload: message });
            dispatch({
              type: 'ADD_MESSAGE',
              payload: {
                id: generateId(),
                role: 'ai',
                text: message,
                timestamp: new Date(),
              },
            });
          }
        }, 10000);

        return () => clearInterval(checkPyodide);
      } catch (error) {
        console.error('Initialization error:', error);
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [isReady]);

  if (state.phase === 'loading') {
    return <LoadingScreen />;
  }

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <Header />
      <main style={{ 
        flex: 1, 
        display: 'flex', 
        gap: '1px',
        background: 'var(--border)',
        overflow: 'hidden',
      }}>
        <ChatPanel />
        <EditorPanel />
      </main>
    </div>
  );
}

/**
 * Root App component with provider
 */
function App() {
  return (
    <InterviewProvider>
      <AppContent />
    </InterviewProvider>
  );
}

export default App;
