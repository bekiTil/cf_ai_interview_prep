import { useInterview } from '../../context/InterviewContext';
import styles from './PhaseIndicator.module.css';

const STEPS = [
  { key: 'discussion', icon: '💬', label: 'Discussion' },
  { key: 'coding', icon: '💻', label: 'Coding' },
  { key: 'feedback', icon: '📊', label: 'Feedback' },
];

export default function PhaseIndicator() {
  const { state } = useInterview();

  const getStepStatus = (stepKey: string): 'completed' | 'active' | 'pending' => {
    const currentIndex = STEPS.findIndex(s => s.key === state.phase);
    const stepIndex = STEPS.findIndex(s => s.key === stepKey);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className={styles.container}>
      {STEPS.map((step, index) => {
        const status = getStepStatus(step.key);
        const isCompleted = status === 'completed';

        return (
          <div key={step.key}>
            <div className={`${styles.step} ${styles[status]}`}>
              <div className={styles.stepCircle}>
                {isCompleted ? (
                  <span className={styles.checkmark}>✓</span>
                ) : (
                  <span>{step.icon}</span>
                )}
              </div>
              <span className={styles.stepLabel}>{step.label}</span>
            </div>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div className={`${styles.connector} ${isCompleted ? styles.completed : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
