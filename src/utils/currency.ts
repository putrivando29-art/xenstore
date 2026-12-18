const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

/** 159000 -> "Rp159.000" */
export function formatRupiah(value: number): string {
  return `Rp${nf.format(Math.round(value))}`
}
