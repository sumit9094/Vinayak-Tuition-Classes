export function isOfflineNow(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function offlineWriteMsg(isGj: boolean): string {
  return isGj
    ? 'તમે ઑફલાઇન છો. ઇન્ટરનેટ જોડીને ફરી પ્રયાસ કરો.'
    : "You're offline. Please connect and try again.";
}
