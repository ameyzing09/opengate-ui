import QRCode from 'qrcode'
import { useEffect, useState } from 'react'

type GuestPassQrProps = {
  payload: string
  label: string
}

export function GuestPassQr({ payload, label }: GuestPassQrProps) {
  const [svg, setSvg] = useState('')

  useEffect(() => {
    let live = true
    void QRCode.toString(payload, { type: 'svg', margin: 1 }).then((markup) => {
      if (live) setSvg(markup)
    })
    return () => {
      live = false
    }
  }, [payload])

  if (!svg) return null
  return (
    <div
      className="flex justify-center rounded-xl bg-[var(--bg-elevated)] p-3"
      aria-label={label}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
