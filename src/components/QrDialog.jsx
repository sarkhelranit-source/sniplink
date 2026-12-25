import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Icon } from './Icons'
import { Modal } from './Modal'
import { shortUrlFor, withoutProtocol } from '../lib/links'

export default function QrDialog({ shortcode, onClose }) {
  const canvasRef = useRef(null)
  const url = shortUrlFor(shortcode)

  const download = () => {
    const link = document.createElement('a')
    link.download = `qr-${shortcode}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  return (
    <Modal title="QR code" onClose={onClose}>
      <div className="qr-dialog">
        <QRCodeCanvas ref={canvasRef} value={url} size={512} marginSize={3} style={{ width: 240, height: 240 }} />
        <p className="mono">{withoutProtocol(url)}</p>
        <button type="button" className="btn btn--primary" onClick={download}>
          <Icon name="download" /> Download PNG
        </button>
      </div>
    </Modal>
  )
}
