/**
 * Convert ArrayBuffer to hex string
 */
export function bufferToHex(buffer: ArrayBufferLike): string {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ');
}
