import { useState, useEffect } from 'react';
import styles from './LoadingScreen.module.css';

const LOADING_MESSAGES = [
  'Initializing session...',
  'Loading Python environment...',
  'Warming up your interviewer...',
  'Ready!',
];

export default function LoadingScreen() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => {
        if (prev < LOADING_MESSAGES.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.container}>
      {/* Floating particles background */}
      <div className={styles.particles}>
        {[...Array(9)].map((_, i) => (
          <div key={i} className={styles.particle} />
        ))}
      </div>

      {/* Main content */}
      <div className={styles.content}>
        <div className={styles.logo}>
          <svg className={styles.logoIcon} viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z" />
          </svg>
        </div>

        <h1 className={styles.title}>InterviewAI</h1>

        <div className={styles.progress}>
          <div className={styles.spinner} />
          <p className={styles.progressText}>{LOADING_MESSAGES[messageIndex]}</p>
        </div>
      </div>
    </div>
  );
}
