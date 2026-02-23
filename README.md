# BLE Heart Rate Broadcast Monitor

基于 Web Bluetooth API 的 BLE 心率采集与展示应用，使用 Vite + TypeScript + React 构建。

## 功能

- 通过 BLE 连接支持心率广播的设备（如心率带、手环）
- 实时显示心率 (BPM)
- 采集日志：每秒采样一次，记录时间、心率、原始数据
- 内存缓冲最多 10000 条记录，界面显示最近 300 条

## 技术栈

- **Vite** - 构建工具
- **React 19** - UI 框架
- **TypeScript** - 类型安全

## 开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

产物输出到 `dist/` 目录。

## 浏览器要求

需要支持 [Web Bluetooth API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API) 的浏览器（如 Chrome、Edge），且需通过 HTTPS 或 localhost 访问。
