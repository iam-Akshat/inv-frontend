const hits = new Map<string, number>();
export function checkLimit(ip: string, max = 50) {
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  hits.forEach((t, k) => (t < now - hour ? hits.delete(k) : null));
  const count = (hits.get(ip) ?? 0) + 1;
  hits.set(ip, count);
  return count <= max;
}

