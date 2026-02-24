/** RR-interval in ms, for HRV calculation */
export type RRIntervalMs = number;

/** Heart rate record */
export interface HeartRateRecord {
  timestamp: number;
  time: string;
  hr: number;
  raw: string;
  /** RR-intervals (ms), present if device supports */
  rrIntervals?: RRIntervalMs[];
}

/** Connection log entry */
export interface ConnectionLogEntry {
  timestamp: number;
  time: string;
  type: 'connected' | 'disconnected';
}

export type LogEntry = HeartRateRecord | ConnectionLogEntry;

export function isHeartRateRecord(entry: LogEntry): entry is HeartRateRecord {
  return 'hr' in entry;
}

/** Packet debug info */
export interface PacketDebugInfo {
  raw: string;
  length: number;
  flags: number;
  flagsBinary: string;
  hrFormat: 'UINT8' | 'UINT16';
  energyExpended: boolean;
  rrInterval: boolean;
}

/** BLE Heart Rate Service UUID */
export const HEART_RATE_SERVICE = 'heart_rate';

/** BLE Heart Rate Measurement characteristic UUID */
export const HEART_RATE_MEASUREMENT_CHAR = 'heart_rate_measurement';
