import { useInterview } from '../../context/InterviewContext';
import LockedEditor from './LockedEditor/LockedEditor';
import CodeEditor from './CodeEditor/CodeEditor';
import FeedbackReport from './FeedbackReport/FeedbackReport';
import styles from './EditorPanel.module.css';

export default function EditorPanel() {
  const { state } = useInterview();

  return (
    <div className={styles.panel}>
      {state.phase === 'discussion' && <LockedEditor />}
      {state.phase === 'coding' && <CodeEditor />}
      {state.phase === 'feedback' && <FeedbackReport />}
    </div>
  );
}
