import { useEffect, useRef } from 'react';
import type { LogEntry } from '../types/heartRate';
import { isHeartRateRecord } from '../types/heartRate';
import styles from './AcquisitionLog.module.css';

interface AcquisitionLogProps {
  entries: LogEntry[];
  onClear?: () => void;
}

export function AcquisitionLog({ entries, onClear }: AcquisitionLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h4 className={styles.title}>Acquisition Log</h4>
        {onClear && (
          <button type="button" onClick={onClear} className={styles.clearBtn}>
            Clear
          </button>
        )}
      </div>
      <div ref={containerRef} className={styles.logContainer}>
        {entries.map((record, i) =>
          isHeartRateRecord(record) ? (
            <div key={`hr-${record.timestamp}-${i}`} className={styles.logEntry}>
              <span className={styles.logTime}>{record.time}</span>
              &nbsp; HR=<span className={styles.logHr}>{record.hr}</span>
              {record.rrIntervals && record.rrIntervals.length > 0 && (
                <> &nbsp; RR=[{record.rrIntervals.map((rr) => `${Math.round(rr)}ms`).join(', ')}]</>
              )}
              &nbsp; RAW={record.raw}
            </div>
          ) : (
            <div key={`conn-${record.timestamp}-${i}`} className={`${styles.logEntry} ${styles.logConnection}`}>
              <span className={styles.logTime}>{record.time}</span>
              &nbsp; <span className={record.type === 'connected' ? styles.logConnected : styles.logDisconnected}>
                {record.type === 'connected' ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
