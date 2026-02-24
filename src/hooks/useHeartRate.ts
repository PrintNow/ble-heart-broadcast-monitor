import { useCallback, useRef, useState } from 'react';
import type { ConnectionLogEntry, HeartRateRecord, LogEntry, RRIntervalMs } from '../types/heartRate';
import { HEART_RATE_MEASUREMENT_CHAR, HEART_RATE_SERVICE } from '../types/heartRate';
import { bufferToHex } from '../utils/buffer';
import type { PacketDebugInfo } from '../types/heartRate';

const MAX_LOG = 300;
const MAX_MEMORY = 10000;
const SAMPLE_INTERVAL_MS = 1000;

/** BLE HRM Flag: bit 4 = RR-Interval present */
const FLAG_RR_INTERVAL = 0x10;
/** BLE HRM Flag: bit 3 = Energy Expended present */
const FLAG_ENERGY_EXPENDED = 0x08;
/** RR-Interval resolution: 1/1024 sec */
const RR_RESOLUTION = 1024;

/**
 * Parse RR-intervals (ms) from BLE Heart Rate Measurement characteristic.
 * Spec: RR is UINT16, resolution 1/1024 sec.
 */
function parseRRIntervals(value: DataView): RRIntervalMs[] | undefined {
  const flags = value.getUint8(0);
  if ((flags & FLAG_RR_INTERVAL) === 0) return undefined;

  const is16Bit = (flags & 0x1) !== 0;
  const hasEE = (flags & FLAG_ENERGY_EXPENDED) !== 0;
  let offset = 1 + (is16Bit ? 2 : 1) + (hasEE ? 2 : 0);

  const result: RRIntervalMs[] = [];
  while (offset + 2 <= value.byteLength) {
    const raw = value.getUint16(offset, true);
    result.push((raw * 1000) / RR_RESOLUTION);
    offset += 2;
  }
  return result.length > 0 ? result : undefined;
}

function createConnectionEntry(type: 'connected' | 'disconnected'): ConnectionLogEntry {
  const now = Date.now();
  return { timestamp: now, time: new Date(now).toLocaleTimeString(), type };
}

export function useHeartRate() {
  const [connected, setConnected] = useState(false);
  const [heartRate, setHeartRate] = useState<number | null>(null);
  const [rrIntervalsSupport, setRrIntervalsSupport] = useState<boolean | null>(null);
  const [packetDebug, setPacketDebug] = useState<PacketDebugInfo | null>(null);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [acquisitionLogClearBefore, setAcquisitionLogClearBefore] = useState<number | null>(null);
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

    const rrIntervals = parseRRIntervals(value);
    setRrIntervalsSupport((prev) => (rrIntervals ? true : prev === null ? false : prev));

    setPacketDebug({
      raw: bufferToHex(buffer),
      length: value.byteLength,
      flags,
      flagsBinary: flags.toString(2).padStart(8, '0'),
      hrFormat: (flags & 0x1) !== 0 ? 'UINT16' : 'UINT8',
      energyExpended: (flags & FLAG_ENERGY_EXPENDED) !== 0,
      rrInterval: (flags & FLAG_RR_INTERVAL) !== 0,
    });

    const now = Date.now();
    if (now - lastSampleTimeRef.current < SAMPLE_INTERVAL_MS) return;

    lastSampleTimeRef.current = now;

    const record: HeartRateRecord = {
      timestamp: now,
      time: new Date(now).toLocaleTimeString(),
      hr,
      raw: bufferToHex(buffer),
      ...(rrIntervals && { rrIntervals }),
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
      setError('Web Bluetooth API is not supported in this browser');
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
        setRrIntervalsSupport(null);
        setPacketDebug(null);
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
      const message = err instanceof Error ? err.message : 'Connection failed';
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
    setRrIntervalsSupport(null);
    setPacketDebug(null);
  }, []);

  const clearLog = useCallback(() => {
    setLogEntries([]);
    setAcquisitionLogClearBefore(null);
    memoryBufferRef.current = [];
  }, []);

  const clearAcquisitionLog = useCallback(() => {
    setAcquisitionLogClearBefore(Date.now());
  }, []);

  return {
    connected,
    heartRate,
    rrIntervalsSupport,
    packetDebug,
    logEntries,
    acquisitionLogEntries: acquisitionLogClearBefore == null
      ? logEntries
      : logEntries.filter((e) => e.timestamp > acquisitionLogClearBefore),
    clearAcquisitionLog,
    error,
    connect,
    disconnect,
    clearLog,
  };
}
