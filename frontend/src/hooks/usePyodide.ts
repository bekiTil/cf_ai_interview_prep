import { useState, useEffect, useRef } from 'react';
import { useInterview } from '../context/InterviewContext';

interface PyodideResult {
  output: string;
  error: string;
  executionTime: number;
}

/**
 * Hook to load and manage Pyodide for Python execution
 */
export function usePyodide() {
  const [isReady, setIsReady] = useState(false);
  const { dispatch } = useInterview();
  const pyodideRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;

    async function loadPyodide() {
      try {
        // Load Pyodide from CDN (script is already in index.html)
        if (!(window as any).loadPyodide) {
          console.error('Pyodide not loaded from CDN');
          return;
        }

        const pyodide = await (window as any).loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/',
        });

        if (!mounted) return;

        pyodideRef.current = pyodide;
        setIsReady(true);
        dispatch({ type: 'SET_PYODIDE_READY', payload: true });
      } catch (error) {
        console.error('Failed to load Pyodide:', error);
      }
    }

    loadPyodide();

    return () => {
      mounted = false;
    };
  }, [dispatch]);

  /**
   * Run Python code and capture output
   */
  const runCode = async (code: string): Promise<PyodideResult> => {
    if (!pyodideRef.current || !isReady) {
      return {
        output: '',
        error: 'Python environment not ready',
        executionTime: 0,
      };
    }

    const startTime = performance.now();

    try {
      // Redirect stdout and stderr
      await pyodideRef.current.runPythonAsync(`
import sys
from io import StringIO

sys.stdout = StringIO()
sys.stderr = StringIO()
      `);

      // Run user code
      await pyodideRef.current.runPythonAsync(code);

      // Get output
      const stdout = await pyodideRef.current.runPythonAsync('sys.stdout.getvalue()');
      const stderr = await pyodideRef.current.runPythonAsync('sys.stderr.getvalue()');

      const executionTime = Math.round(performance.now() - startTime);

      return {
        output: stdout || '',
        error: stderr || '',
        executionTime,
      };
    } catch (error: any) {
      const executionTime = Math.round(performance.now() - startTime);

      return {
        output: '',
        error: error.message || 'An error occurred',
        executionTime,
      };
    }
  };

  return {
    isReady,
    runCode,
  };
}
