/** 心率采集记录 */
export interface HeartRateRecord {
  timestamp: number;
  time: string;
  hr: number;
  raw: string;
}

/** BLE 心率服务 UUID */
export const HEART_RATE_SERVICE = 'heart_rate';

/** BLE 心率测量特征 UUID */
export const HEART_RATE_MEASUREMENT_CHAR = 'heart_rate_measurement';
