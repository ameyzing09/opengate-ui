type Props = {
  label: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
}

export function HelpdeskFormField({
  label,
  value,
  onChange,
  multiline,
}: Props) {
  const shared =
    'min-h-[var(--touch-target)] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm'
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-[var(--text-muted)]">{label}</span>
      {multiline ? (
        <textarea
          className={`${shared} min-h-24`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className={shared}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  )
}
