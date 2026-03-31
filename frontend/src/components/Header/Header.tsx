import { useState, useEffect } from 'react';
import { useInterview } from '../../context/InterviewContext';
import { formatTime } from '../../utils/helpers';
import PhaseIndicator from '../PhaseIndicator/PhaseIndicator';
import styles from './Header.module.css';

export default function Header() {
  const { state } = useInterview();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className={styles.header}>
      {/* Left: Logo */}
      <div className={styles.left}>
        <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="currentColor">
          <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
        </svg>
        <span className={styles.logoText}>InterviewAI</span>
      </div>

      {/* Center: Phase Indicator */}
      <div className={styles.center}>
        <PhaseIndicator />
      </div>

      {/* Right: Session Info + Timer */}
      <div className={styles.right}>
        <div className={styles.sessionInfo}>
          <span className={styles.sessionLabel}>Session</span>
          <span className={styles.sessionId}>{state.sessionId.slice(0, 8)}</span>
        </div>
        <div className={styles.timer}>{formatTime(elapsedSeconds)}</div>
      </div>
    </header>
  );
}
