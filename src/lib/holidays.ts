export function isChristmasSeason(date: Date): boolean {
  const taiwanDate = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  return taiwanDate.getUTCMonth() === 11 && taiwanDate.getUTCDate() >= 20;
}
