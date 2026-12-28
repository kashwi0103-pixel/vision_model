// The built app shares the API origin. Only the Vite dev server needs a different port.
const defaultBase = import.meta.env.DEV ? 'http://127.0.0.1:8766' : window.location.origin;
export const visionBase = (import.meta.env.VITE_VISION_API_URL || defaultBase)
  .replace(/\/+$/, '');
