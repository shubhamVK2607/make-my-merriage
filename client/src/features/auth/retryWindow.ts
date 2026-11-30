// After a RATE_LIMITED answer: when the wait ends, and the wait in whole minutes for the banner.
export interface RetryWindow {
  until: number;
  minutes: number;
}

export function retryWindow(seconds: number): RetryWindow {
  return { until: Date.now() + seconds * 1000, minutes: Math.ceil(seconds / 60) };
}
