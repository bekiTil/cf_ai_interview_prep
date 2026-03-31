import { useState } from 'react';
import styles from './OutputConsole.module.css';

interface OutputConsoleProps {
  output: string;
  error: string;
  executionTime: number;
  isRunning: boolean;
  onClear: () => void;
}

export default function OutputConsole({
  output,
  error,
  executionTime,
  isRunning,
  onClear,
}: OutputConsoleProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const hasContent = output || error || isRunning;

  return (
    <div className={styles.container}>
      <div className={styles.header} onClick={() => setIsCollapsed(!isCollapsed)}>
        <div className={styles.left}>
          <svg
            className={`${styles.chevron} ${isCollapsed ? styles.collapsed : ''}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
          </svg>
          
          <span className={styles.title}>
            Output
            {executionTime > 0 && (
              <span className={styles.badge}>{executionTime}ms</span>
            )}
          </span>
        </div>

        {hasContent && !isCollapsed && (
          <button className={styles.clearButton} onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}>
            Clear
          </button>
        )}
      </div>

      <div className={`${styles.content} ${isCollapsed ? styles.collapsed : ''}`}>
        {isRunning && (
          <div className={styles.running}>
            <div className={styles.spinner} />
            Running code...
          </div>
        )}

        {!isRunning && !hasContent && (
          <div className={styles.empty}>
            Run your code to see output
          </div>
        )}

        {!isRunning && output && (
          <pre className={styles.output}>{output}</pre>
        )}

        {!isRunning && error && (
          <pre className={styles.error}>{error}</pre>
        )}
      </div>
    </div>
  );
}
