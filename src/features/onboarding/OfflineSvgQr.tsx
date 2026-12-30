import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

type Props = {
  payload: string
  label?: string
  sizeClass?: string
}

export function OfflineSvgQr({
  payload,
  label,
  sizeClass = 'h-40 w-40',
}: Props) {
  const [svg, setSvg] = useState('')

  useEffect(() => {
    let alive = true
    void QRCode.toString(payload, { type: 'svg', margin: 1 }).then((markup) => {
      if (alive) setSvg(markup)
    })
    return () => {
      alive = false
    }
  }, [payload])

  return (
    <div className="flex flex-col items-center gap-2">
      {label ? (
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          {label}
        </p>
      ) : null}
      <div
        className={`${sizeClass} [&_svg]:h-full [&_svg]:w-full`}
        dangerouslySetInnerHTML={{ __html: svg }}
        aria-hidden={!label}
      />
    </div>
  )
}
