type Props = {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}

export function LogExpenseTextField({
  label,
  value,
  onChange,
  disabled,
}: Props) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        className="og-input"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
