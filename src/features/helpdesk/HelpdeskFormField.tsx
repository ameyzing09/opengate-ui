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
  const shared = 'og-input w-full text-sm'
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
