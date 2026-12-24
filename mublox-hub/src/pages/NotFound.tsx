import { Link } from 'react-router-dom'
import { Notice } from '../components/ui'

export default function NotFound() {
  return (
    <Notice title="Halaman tidak ditemukan" body="Alamat ini tidak tersedia.">
      <Link to="/" className="btn btn-ghost">Kembali ke Katalog</Link>
    </Notice>
  )
}
