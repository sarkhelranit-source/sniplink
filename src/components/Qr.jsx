import { lazy, Suspense, useDeferredValue } from 'react'

const QRCodeSVG = lazy(() => import('qrcode.react').then((m) => ({ default: m.QRCodeSVG })))

/**
 * A QR code that loads its generator on first use, holding its space meanwhile.
 * Drawn in a later, interruptible render so it never stalls the cut animation.
 */
export function Qr({ value, size }) {
  const ready = useDeferredValue(value, '')
  return (
    <span className="qr" style={{ width: size, height: size }}>
      <Suspense fallback={null}>{ready && <QRCodeSVG value={ready} size={size} marginSize={2} />}</Suspense>
    </span>
  )
}
