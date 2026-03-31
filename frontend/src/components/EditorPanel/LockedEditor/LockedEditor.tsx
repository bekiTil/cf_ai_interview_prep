import Editor from '@monaco-editor/react';
import { DEFAULT_PYTHON_CODE } from '../../../utils/constants';
import styles from './LockedEditor.module.css';

export default function LockedEditor() {
  return (
    <div className={styles.container}>
      {/* Blurred Monaco editor in background */}
      <div className={styles.editor}>
        <Editor
          height="100%"
          defaultLanguage="python"
          defaultValue={DEFAULT_PYTHON_CODE}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            scrollbar: { vertical: 'hidden', horizontal: 'hidden' },
          }}
        />
      </div>

      {/* Lock overlay */}
      <div className={styles.overlay}>
        <div className={styles.content}>
          <svg className={styles.lockIcon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9V6zm9 14H6V10h12v10zm-6-3c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"/>
          </svg>
          
          <h2 className={styles.title}>Explain your approach first</h2>
          
          <p className={styles.description}>
            The coding environment will unlock once your interviewer approves your solution approach.
            Use the voice recording button to discuss your plan.
          </p>
        </div>
      </div>
    </div>
  );
}
