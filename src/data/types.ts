export type Game = {
  id: string
  name: string
  slug: string
  image: string
  active: boolean
}

export type ProductType = 'gamepass' | 'item'

export type Product = {
  id: string
  gameId: string
  name: string
  type: ProductType
  image: string
  /** Harga dalam Rupiah, integer. */
  price: number
  /**
   * Jumlah stok. `null` berarti stok tidak dibatasi (dipakai untuk gamepass
   * yang dikirim lewat gift); kuantitas lalu dibatasi oleh
   * storeConfig.maxQtyUnlimited.
   */
  stock: number | null
  /** Hanya relevan untuk gamepass. */
  giftAvailable?: boolean
  /** Hanya relevan untuk item. */
  tradeable?: boolean
  /** Kata kunci tambahan untuk pencarian. */
  keywords?: string[]
  active: boolean
}

export type Catalog = {
  games: Game[]
  products: Product[]
}
