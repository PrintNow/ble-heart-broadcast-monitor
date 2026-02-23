import { useEffect, useRef } from 'react';
import type { HeartRateRecord } from '../types/heartRate';
import styles from './AcquisitionLog.module.css';

interface AcquisitionLogProps {
  entries: HeartRateRecord[];
}

export function AcquisitionLog({ entries }: AcquisitionLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length]);

  return (
    <div className={styles.card}>
      <h4 className={styles.title}>Acquisition Log</h4>
      <div ref={containerRef} className={styles.logContainer}>
        {entries.map((record, i) => (
          <div key={`${record.timestamp}-${i}`} className={styles.logEntry}>
            <span className={styles.logTime}>{record.time}</span>
            &nbsp; HR=<span className={styles.logHr}>{record.hr}</span>
            &nbsp; RAW={record.raw}
          </div>
        ))}
      </div>
    </div>
  );
}
