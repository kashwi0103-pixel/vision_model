// The worker serves the built app and accepts local Vite requests during development.
export const visionBase = (import.meta.env.VITE_VISION_API_URL || 'http://127.0.0.1:8766')
  .replace(/\/+$/, '');
