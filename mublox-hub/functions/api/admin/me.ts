import { json } from '../../../server/http'

export const onRequestGet: PagesFunction = async () => json({ admin: true })
