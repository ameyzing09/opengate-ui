type Props = {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  type?: 'text' | 'date'
}

export function VendorSheetField({
  label,
  value,
  onChange,
  disabled,
  type = 'text',
}: Props) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        type={type}
        className="og-input"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
