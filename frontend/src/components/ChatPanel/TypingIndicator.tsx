import styles from './TypingIndicator.module.css';

/**
 * Shows when AI is thinking
 */
export default function TypingIndicator() {
  return (
    <div className={styles.indicator}>
      <div className={styles.badge}>AI</div>
      <div className={styles.dots}>
        <span className={styles.dot}></span>
        <span className={styles.dot}></span>
        <span className={styles.dot}></span>
      </div>
    </div>
  );
}
