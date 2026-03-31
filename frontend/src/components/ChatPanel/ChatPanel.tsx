import { useInterview } from '../../context/InterviewContext';
import Message from './Message';
import TypingIndicator from './TypingIndicator';
import ChatInput from './ChatInput';
import styles from './ChatPanel.module.css';

/**
 * Left panel - Discussion chat interface
 */
export default function ChatPanel() {
  const { state } = useInterview();

  return (
    <div className={styles.panel}>
      {/* Question Card */}
      {state.question && (
        <div className={styles.questionCard}>
          <div className={styles.questionLabel}>
            <span className={styles.icon}>💡</span>
            Today's Problem
          </div>
          <div className={styles.questionText}>{state.question}</div>
        </div>
      )}

      {/* Messages */}
      <div className={styles.messages}>
        {state.messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        {state.isAIThinking && <TypingIndicator />}
      </div>

      {/* Approval Banner */}
      {state.approved && state.phase === 'discussion' && (
        <div className={styles.approvalBanner}>
          <div className={styles.approvalContent}>
            <span className={styles.checkIcon}>✅</span>
            <span>Great approach! Ready to code?</span>
          </div>
        </div>
      )}

      {/* Input */}
      <ChatInput />
    </div>
  );
}
