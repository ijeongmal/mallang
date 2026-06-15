/**
 * Triggers haptic feedback (vibration) using the standard Web Vibration API.
 * Works on supported mobile devices (Chrome, Android, etc.) and falls back gracefully.
 */
export const triggerHaptic = (pattern: number | number[] = 15) => {
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch (error) {
      // Ignore security restriction errors or lack of hardware support
    }
  }
};

/**
 * Standard tactile sensations for different interactions.
 */
export const HAPTIC_PATTERNS = {
  // Light, crisp tap for simple toggles, tab switches, and small buttons
  TICK: 12,
  
  // A nice juicy, squidgy response for interactive squishing/pressing on Mallangi
  SQUISH: [15, 30, 20],
  
  // Moderate feedback for intermediate action responses (e.g. food/cleaning/decorating)
  ACTION: 30,
  
  // Heavy pulse vibration for major achievements, store items unlocked, or completed care
  SUCCESS: [45, 50, 45, 100],
  
  // Warning or limit reached
  WARNING: [50, 80, 50],
};
