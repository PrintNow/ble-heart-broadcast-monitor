import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import styles from './HeartRateCard.module.css';

interface HeartRateCardProps {
  title: string;
  statusText: string;
  connected: boolean;
  heartRate: number | null;
  rrIntervalsSupport?: boolean | null;
  actions: ReactNode;
}

export function HeartRateCard({ title, statusText, connected, heartRate, rrIntervalsSupport, actions }: HeartRateCardProps) {
  const [showShadow, setShowShadow] = useState(false);

  useEffect(() => {
    if (heartRate === null) return;

    setShowShadow(true);
    const id = setTimeout(() => setShowShadow(false), 500);
    return () => clearTimeout(id);
  }, [heartRate]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        <div className={`${styles.status} ${connected ? styles.connected : ''}`}>{statusText}</div>
      </div>

      <div className={styles.heartValueWrapper}>
        <span
          key={heartRate ?? 'idle'}
          className={`${styles.heartValue} ${showShadow ? styles.heartValueWithShadow : ''}`}
        >
          {heartRate ?? '--'}
        </span>
      </div>
      <div className={styles.bpmLabel}>BPM</div>

      {connected && rrIntervalsSupport !== null && (
        <div className={styles.rrStatus}>
          RR-Interval (HRV): <span className={rrIntervalsSupport ? styles.rrSupported : styles.rrUnsupported}>
            {rrIntervalsSupport ? '✓ Supported' : '✗ Not supported'}
          </span>
        </div>
      )}

      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
