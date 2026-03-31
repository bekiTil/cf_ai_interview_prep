import { Message as MessageType } from '../../context/InterviewContext';
import styles from './Message.module.css';

interface MessageProps {
  message: MessageType;
}

/**
 * Individual chat message bubble
 */
export default function Message({ message }: MessageProps) {
  const isAI = message.role === 'ai';
  const time = message.timestamp.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className={`${styles.message} ${isAI ? styles.ai : styles.user}`}>
      {isAI && <div className={styles.badge}>AI</div>}
      <div className={styles.bubble}>
        <div className={styles.text}>{message.text}</div>
      </div>
      <div className={styles.time}>{time}</div>
    </div>
  );
}
