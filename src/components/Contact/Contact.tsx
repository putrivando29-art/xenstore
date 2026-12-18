import { motion } from 'motion/react'
import { storeConfig } from '../../config/storeConfig'
import { useUIStore } from '../../store/uiStore'
import { buildWhatsappUrl, formatPhone, getWhatsappNumber, openWhatsapp } from '../../utils/whatsapp'
import { WhatsappIcon } from '../Icons/WhatsappIcon'

export function Contact() {
  const toast = useUIStore((s) => s.toast)
  const number = getWhatsappNumber()

  const contact = () => {
    if (!number) {
      toast({ tone: 'error', title: 'Kontak belum tersedia', body: 'Nomor WhatsApp seller belum diatur.' })
      return
    }
    openWhatsapp(buildWhatsappUrl(number, `Halo ${storeConfig.storeName}, saya mau tanya soal produk.`))
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-line bg-charcoal">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr] md:items-center lg:px-8 lg:py-20" data-reveal>
        <div>
          <span className="font-display text-sm font-semibold tabular-nums text-lime">03</span>
          <h2 id="contact-title" className="mt-2 font-display text-3xl font-bold uppercase leading-none text-ink sm:text-4xl">
            Tanya dulu, baru beli
          </h2>
          <p className="mt-4 max-w-[52ch] leading-relaxed text-muted">
            Customer service {storeConfig.storeName} melayani lewat WhatsApp: cek stok, cara kirim gift gamepass, proses trade item, dan
            konfirmasi pembayaran. Semua pesanan diproses setelah seller membalas chat kamu.
          </p>
        </div>

        <div className="rounded-card border border-line bg-carbon p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-ctl bg-hover text-lime">
              <WhatsappIcon />
            </span>
            <div>
              <p className="text-sm text-muted">WhatsApp seller</p>
              <p className="font-display text-lg font-semibold tabular-nums text-ink">
                {number ? formatPhone(number) : 'Belum diatur'}
              </p>
            </div>
          </div>
          <motion.button
            type="button"
            onClick={contact}
            whileTap={{ scale: 0.97 }}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-ctl bg-lime font-display text-[15px] font-bold uppercase tracking-[0.03em] text-carbon transition-colors hover:bg-[#b4ef4f] active:bg-lime-press"
          >
            <WhatsappIcon className="size-5" />
            Contact Seller
          </motion.button>
        </div>
      </div>
    </section>
  )
}
