import type { GuestPass } from '@src/core/api/communitySchemas'

export async function shareGuestPass(
  pass: GuestPass,
  shareLabel: string,
): Promise<'shared' | 'copied'> {
  const otp = pass.otpCode ?? ''
  const text = `${shareLabel}: ${pass.guestName} — OTP ${otp}`
  if (navigator.share) {
    await navigator.share({ title: shareLabel, text })
    return 'shared'
  }
  await navigator.clipboard.writeText(text)
  return 'copied'
}
