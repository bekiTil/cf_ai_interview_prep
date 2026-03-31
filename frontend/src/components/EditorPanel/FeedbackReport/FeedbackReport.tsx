import { useInterview } from '../../../context/InterviewContext';
import ScoreRing from './ScoreRing';
import styles from './FeedbackReport.module.css';

interface FeedbackCard {
  icon: string;
  label: string;
  content: string;
  rating: number;
}

export default function FeedbackReport() {
  const { state } = useInterview();

  if (!state.feedback) {
    return (
      <div className={styles.container}>
        <p>No feedback available</p>
      </div>
    );
  }

  const { feedback } = state;

  // Determine card ratings based on score
  const getRating = (score: number): 'good' | 'medium' | 'poor' => {
    if (score > 7) return 'good';
    if (score >= 4) return 'medium';
    return 'poor';
  };

  const cards: FeedbackCard[] = [
    {
      icon: '✅',
      label: 'Correctness',
      content: feedback.correctness,
      rating: feedback.score,
    },
    {
      icon: '⏱',
      label: 'Time Complexity',
      content: feedback.timeComplexity,
      rating: feedback.score,
    },
    {
      icon: '💾',
      label: 'Space Complexity',
      content: feedback.spaceComplexity,
      rating: feedback.score,
    },
    {
      icon: '🔲',
      label: 'Edge Cases',
      content: feedback.edgeCases,
      rating: feedback.score,
    },
    {
      icon: '🎨',
      label: 'Code Style',
      content: feedback.style,
      rating: feedback.score,
    },
  ];

  const handleNewInterview = () => {
    window.location.reload();
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Interview Complete!</h1>
        <ScoreRing score={feedback.score} />
        <p className={styles.summary}>{feedback.summary}</p>
      </div>

      <div className={styles.grid}>
        {cards.map((card) => (
          <div
            key={card.label}
            className={`${styles.card} ${styles[getRating(card.rating)]}`}
          >
            <div className={styles.cardHeader}>
              <span className={styles.cardIcon}>{card.icon}</span>
              <span className={styles.cardLabel}>{card.label}</span>
            </div>
            <div className={styles.cardContent}>{card.content}</div>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button className={`${styles.button} ${styles.newButton}`} onClick={handleNewInterview}>
          Start New Interview
        </button>
      </div>
    </div>
  );
}
