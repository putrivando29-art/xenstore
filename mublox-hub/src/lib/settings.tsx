import { createContext, useContext, type ReactNode } from 'react'
import { useApi } from './useApi'

type PublicSettings = { brand_name: string; discord_url: string }
const fallback: PublicSettings = { brand_name: 'MUBLOX HUB', discord_url: '' }
const Ctx = createContext(fallback)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { data } = useApi<PublicSettings>('/api/settings')
  return <Ctx.Provider value={data ?? fallback}>{children}</Ctx.Provider>
}

export const useSettings = () => useContext(Ctx)
