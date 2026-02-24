import type { PacketDebugInfo } from '../types/heartRate';
import styles from './PacketDebugPanel.module.css';

interface PacketDebugPanelProps {
  info: PacketDebugInfo | null;
}

export function PacketDebugPanel({ info }: PacketDebugPanelProps) {
  if (!info) return null;

  return (
    <div className={styles.card}>
      <h4 className={styles.title}>📦 Packet Debug</h4>
      <div className={styles.grid}>
        <div className={styles.row}>
          <span className={styles.label}>Length</span>
          <span>{info.length} bytes</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Flags</span>
          <span>0x{info.flags.toString(16).padStart(2, '0')} ({info.flagsBinary})</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>HR Format</span>
          <span>{info.hrFormat}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>Energy Expended</span>
          <span className={info.energyExpended ? styles.yes : styles.no}>{info.energyExpended ? 'Yes' : 'No'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.label}>RR-Interval</span>
          <span className={info.rrInterval ? styles.yes : styles.no}>{info.rrInterval ? 'Yes' : 'No'}</span>
        </div>
      </div>
      <div className={styles.rawSection}>
        <span className={styles.label}>RAW</span>
        <code className={styles.raw}>{info.raw}</code>
      </div>
    </div>
  );
}
