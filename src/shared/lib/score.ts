/**
 * Returns a NativeWind background-color class based on a match score (0–100).
 * Used by BusinessCard and MatchCard.
 */
export function getScoreClass(score: number): string {
  if (score >= 70) return 'bg-green-500';
  if (score >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
}
