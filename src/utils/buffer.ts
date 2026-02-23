/**
 * 将 ArrayBuffer 转为十六进制字符串
 */
export function bufferToHex(buffer: ArrayBufferLike): string {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ');
}
