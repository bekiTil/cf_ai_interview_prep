import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useInterview } from '../../../context/InterviewContext';
import { usePyodide } from '../../../hooks/usePyodide';
import { useWorkerAPI } from '../../../hooks/useWorkerAPI';
import OutputConsole from '../OutputConsole/OutputConsole';
import styles from './CodeEditor.module.css';

export default function CodeEditor() {
  const { state, dispatch } = useInterview();
  const { runCode, isReady: pyodideReady } = usePyodide();
  const { evaluate } = useWorkerAPI();
  
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [executionTime, setExecutionTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Handle keyboard shortcut Cmd+Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRunCode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state.code, pyodideReady]);

  const handleCodeChange = (value: string | undefined) => {
    if (value !== undefined) {
      dispatch({ type: 'SET_CODE', payload: value });
    }
  };

  const handleRunCode = async () => {
    if (!pyodideReady || isRunning || !state.code.trim()) return;

    setIsRunning(true);
    setOutput('');
    setError('');

    try {
      const result = await runCode(state.code);
      
      if (result.output) {
        setOutput(result.output);
      }
      if (result.error) {
        setError(result.error);
      }
      setExecutionTime(result.executionTime);

      if (!result.output && !result.error) {
        setOutput('Code executed successfully (no output)');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to execute code');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (isEvaluating) return;

    setIsEvaluating(true);

    try {
      const feedbackData = await evaluate(state.code, state.question);
      dispatch({ type: 'SET_FEEDBACK', payload: feedbackData });
      dispatch({ type: 'SET_PHASE', payload: 'feedback' });
    } catch (err: any) {
      setError(err.message || 'Failed to evaluate code');
      setIsEvaluating(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.fileTab}>
          <svg className={styles.fileIcon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/>
          </svg>
          <span>solution.py</span>
        </div>

        <div className={styles.actions}>
          <button
            className={styles.runButton}
            onClick={handleRunCode}
            disabled={!pyodideReady || isRunning}
          >
            <span>▶ Run</span>
            <span className={styles.shortcut}>⌘↵</span>
          </button>

          <button
            className={styles.submitButton}
            onClick={handleSubmit}
            disabled={isEvaluating || !state.code.trim()}
          >
            {isEvaluating ? 'Evaluating...' : 'Submit for Feedback'}
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className={styles.editorWrapper}>
        <Editor
          height="100%"
          defaultLanguage="python"
          value={state.code}
          onChange={handleCodeChange}
          theme="custom-dark"
          options={{
            fontSize: 14,
            fontFamily: 'JetBrains Mono, monospace',
            minimap: { enabled: false },
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            padding: { top: 16, bottom: 16 },
          }}
          beforeMount={(monaco) => {
            // Define custom dark theme
            monaco.editor.defineTheme('custom-dark', {
              base: 'vs-dark',
              inherit: true,
              rules: [],
              colors: {
                'editor.background': '#010409',
                'editor.foreground': '#e6edf3',
                'editorLineNumber.foreground': '#484f58',
                'editor.selectionBackground': '#1c2333',
                'editor.lineHighlightBackground': '#0d1117',
              },
            });
          }}
        />
      </div>

      {/* Output Console */}
      <div className={styles.consoleWrapper}>
        <OutputConsole
          output={output}
          error={error}
          executionTime={executionTime}
          isRunning={isRunning}
          onClear={() => {
            setOutput('');
            setError('');
            setExecutionTime(0);
          }}
        />
      </div>
    </div>
  );
}
