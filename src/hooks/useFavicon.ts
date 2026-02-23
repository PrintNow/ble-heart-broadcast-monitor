import { useEffect } from 'react';

function createFaviconSvg(connected: boolean, heartRate: number | null): string {
  const size = 32;
  const fill = '#ef4444';

  const fontSize = heartRate !== null && heartRate >= 100 ? 18 : 24;
  if (connected && heartRate !== null) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="4" fill="${fill}"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="white" font-family="system-ui,sans-serif" font-size="${fontSize}" font-weight="800">${heartRate}</text>
</svg>`;
  }

  if (connected) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="4" fill="${fill}"/>
  <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" fill="white" font-size="22" font-weight="800">♥</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="4" fill="#9ca3af"/>
  <rect x="10" y="10" width="12" height="14" rx="2" fill="none" stroke="white" stroke-width="1.5"/>
  <line x1="16" y1="6" x2="16" y2="10" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
  <line x1="5" y1="26" x2="27" y2="6" stroke="white" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

export function useFavicon(connected: boolean, heartRate: number | null) {
  useEffect(() => {
    const svg = createFaviconSvg(connected, heartRate);
    const dataUrl = `data:image/svg+xml,${encodeURIComponent(svg)}`;

    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = dataUrl;
  }, [connected, heartRate]);
}
