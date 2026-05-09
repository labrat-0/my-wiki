export interface QuotaStatus {
  usage: number;
  quota: number;
  ratio: number;
  warning: boolean;
}

export async function quotaStatus(): Promise<QuotaStatus> {
  if (!('storage' in navigator) || !navigator.storage.estimate) {
    return { usage: 0, quota: 0, ratio: 0, warning: false };
  }
  const est = await navigator.storage.estimate();
  const usage = est.usage ?? 0;
  const quota = est.quota ?? 0;
  const ratio = quota > 0 ? usage / quota : 0;
  return { usage, quota, ratio, warning: ratio >= 0.8 };
}

export async function requestPersistence(): Promise<boolean> {
  if (!('storage' in navigator) || !navigator.storage.persist) return false;
  return navigator.storage.persist();
}
