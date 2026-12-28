// Keep the same loopback hostname for local session cookies during development.
const defaultBase = import.meta.env.DEV ? 'http://' + window.location.hostname + ':8766' : window.location.origin;
export const visionBase = (import.meta.env.VITE_VISION_API_URL || defaultBase).replace(/\/+$/, '');

export async function requestApi(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, credentials: 'include' });
  if (response.status === 401 && url.startsWith(visionBase + '/vision/')) {
    window.dispatchEvent(new Event('session-expired'));
  }
  return response;
}
