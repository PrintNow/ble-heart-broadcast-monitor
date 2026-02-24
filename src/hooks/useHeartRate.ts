import { useCallback, useRef, useState } from 'react';
import type { ConnectionLogEntry, HeartRateRecord, LogEntry } from '../types/heartRate';
import { HEART_RATE_MEASUREMENT_CHAR, HEART_RATE_SERVICE } from '../types/heartRate';
import { bufferToHex } from '../utils/buffer';

const MAX_LOG = 300;
const MAX_MEMORY = 10000;
const SAMPLE_INTERVAL_MS = 1000;

function createConnectionEntry(type: 'connected' | 'disconnected'): ConnectionLogEntry {
  const now = Date.now();
  return { timestamp: now, time: new Date(now).toLocaleTimeString(), type };
}

export function useHeartRate() {
  const [connected, setConnected] = useState(false);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const memoryBufferRef = useRef<HeartRateRecord[]>([]);
  const lastSampleTimeRef = useRef(0);
  const deviceRef = useRef<BluetoothDevice | null>(null);
  const characteristicRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);

  const handleHeartRate = useCallback((event: Event) => {
    const target = event.target as BluetoothRemoteGATTCharacteristic;
    const value = target.value;
    if (!value) return;

    const buffer = value.buffer;
    const flags = value.getUint8(0);
    const is16Bit = (flags & 0x1) !== 0;

    const hr = is16Bit ? value.getUint16(1, true) : value.getUint8(1);
    setHeartRate(hr);

    const now = Date.now();
    if (now - lastSampleTimeRef.current < SAMPLE_INTERVAL_MS) return;

    lastSampleTimeRef.current = now;

    const record: HeartRateRecord = {
      timestamp: now,
      time: new Date(now).toLocaleTimeString(),
      hr,
      raw: bufferToHex(buffer),
    };

    memoryBufferRef.current.push(record);
    if (memoryBufferRef.current.length > MAX_MEMORY) {
      memoryBufferRef.current.shift();
    }

    setLogEntries((prev) => {
      const next: LogEntry[] = [...prev, record];
      return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
    });
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    if (!navigator.bluetooth) {
      setError('当前浏览器不支持 Web Bluetooth API');
      return;
    }

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [HEART_RATE_SERVICE] }],
      });

      deviceRef.current = device;

      device.addEventListener('gattserverdisconnected', () => {
        setConnected(false);
        setHeartRate(null);
        setLogEntries((prev) => {
          const next: LogEntry[] = [...prev, createConnectionEntry('disconnected')];
          return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
        });
      });

      const server = await device.gatt!.connect();
      const service = await server.getPrimaryService(HEART_RATE_SERVICE);
      const characteristic = await service.getCharacteristic(HEART_RATE_MEASUREMENT_CHAR);

      characteristicRef.current = characteristic;

      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleHeartRate);

      setConnected(true);
      setLogEntries((prev) => {
        const next: LogEntry[] = [...prev, createConnectionEntry('connected')];
        return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '连接失败';
      setError(message);
      console.error(err);
    }
  }, [handleHeartRate]);

  const disconnect = useCallback(() => {
    const device = deviceRef.current;
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
      // gattserverdisconnected will fire and add the log
    }
    deviceRef.current = null;
    characteristicRef.current = null;
    setConnected(false);
    setHeartRate(null);
  }, []);

  const clearLog = useCallback(() => {
    setLogEntries([]);
    memoryBufferRef.current = [];
  }, []);

  return {
    connected,
    heartRate,
    logEntries,
    error,
    connect,
    disconnect,
    clearLog,
  };
}
