import { error } from '../../server/http'

// Path /api yang tidak dikenal tidak boleh jatuh ke index.html.
export const onRequest: PagesFunction = async () => error(404, 'Endpoint tidak ditemukan.')
