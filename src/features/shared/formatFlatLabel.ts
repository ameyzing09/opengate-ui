export function formatFlatLabel(wing?: string, flatNumber?: string): string {
  if (wing && flatNumber) return `${wing}-${flatNumber}`
  return flatNumber ?? wing ?? '—'
}
