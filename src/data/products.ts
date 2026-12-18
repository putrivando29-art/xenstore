import type { Product } from './types'

/**
 * Katalog produk. Harga dan stok sesuai daftar dari seller.
 * Gambar adalah screenshot in-game yang dipotong (baris harga Robux dibuang).
 * Tambah produk baru cukup dengan menambah objek di array ini.
 */

const APL = 'anime-pixel-legends'

export const products: Product[] = [
  // Gamepass
  { id: 'apl-gp-2x-drops', gameId: APL, type: 'gamepass', name: '2x Drops', image: '/products/gp-2x-drops.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['double drop', '2x drop'], active: true },
  { id: 'apl-gp-instant-crest-roll', gameId: APL, type: 'gamepass', name: 'Instant Crest Roll', image: '/products/gp-instant-crest-roll.webp', price: 7000, stock: null, giftAvailable: true, keywords: ['crest'], active: true },
  { id: 'apl-gp-vip', gameId: APL, type: 'gamepass', name: 'VIP', image: '/products/gp-vip.webp', price: 12000, stock: null, giftAvailable: true, active: true },
  { id: 'apl-gp-3x-speed', gameId: APL, type: 'gamepass', name: '3x Speed', image: '/products/gp-3x-speed.webp', price: 10000, stock: null, giftAvailable: true, keywords: ['speed'], active: true },
  { id: 'apl-gp-bigger-bag', gameId: APL, type: 'gamepass', name: 'Bigger Bag', image: '/products/gp-bigger-bag.webp', price: 10000, stock: null, giftAvailable: true, keywords: ['bag', 'gear'], active: true },
  { id: 'apl-gp-more-pets', gameId: APL, type: 'gamepass', name: '+Pets', image: '/products/gp-more-pets.webp', price: 10000, stock: null, giftAvailable: true, keywords: ['pet storage', 'more pet'], active: true },
  { id: 'apl-gp-skip', gameId: APL, type: 'gamepass', name: 'Skip Summon', image: '/products/gp-skip.webp', price: 8000, stock: null, giftAvailable: true, keywords: ['skip', 'animation'], active: true },
  { id: 'apl-gp-frost-lioness', gameId: APL, type: 'gamepass', name: 'Frost Lioness', image: '/products/gp-hero-frost-lioness.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['hero', 'skin', 'crimson lioness'], active: true },
  { id: 'apl-gp-frost-overlord', gameId: APL, type: 'gamepass', name: 'Frost Overlord', image: '/products/gp-hero-frost-overlord.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['hero', 'skin', 'sorcerer king'], active: true },
  { id: 'apl-gp-frost-union', gameId: APL, type: 'gamepass', name: 'Frost Union', image: '/products/gp-hero-frost-union.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['hero', 'skin', 'anti-magic swordsman'], active: true },
  { id: 'apl-gp-frost-devil', gameId: APL, type: 'gamepass', name: 'Frost Devil', image: '/products/gp-hero-frost-devil.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['hero', 'skin', "devil's footprints"], active: true },
  { id: 'apl-gp-frost-despair', gameId: APL, type: 'gamepass', name: 'Frost Despair', image: '/products/gp-hero-frost-despair.webp', price: 20000, stock: null, giftAvailable: true, keywords: ['hero', 'skin', 'absolute despair'], active: true },

  // Item
  { id: 'apl-item-number-one-hero', gameId: APL, type: 'item', name: 'Number One Hero', image: '/products/item-number-one-hero.webp', price: 2000, stock: 1, tradeable: true, active: true },
  { id: 'apl-item-contract-queen', gameId: APL, type: 'item', name: 'Contract Queen', image: '/products/item-contract-queen.webp', price: 25000, stock: 1, tradeable: true, active: true },
]
