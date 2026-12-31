import { expect, spyOn, test } from 'bun:test'
import { apiService } from '../src/services/api'

test('supplier imports only acknowledge an explicit saved draft', async () => {
  const token = spyOn(apiService, 'getAdminToken').mockReturnValue('test')
  const request = spyOn(globalThis, 'fetch')
  const submit = () => apiService.importBotProduct({ slug: 'bolt-pro-1-year' })
  try {
    request.mockResolvedValueOnce(
      new Response('<!DOCTYPE html>', { status: 500 }),
    )
    await expect(submit()).rejects.toThrow('خطای 500')
    request.mockResolvedValueOnce(
      new Response('<!DOCTYPE html>', { status: 409 }),
    )
    await expect(submit()).rejects.toThrow('اسلاگ')
    for (const data of [{ id: 'a', is_active: true }, { id: 'a' }, null]) {
      request.mockResolvedValueOnce(Response.json({ code: 200, data }))
      await expect(submit()).rejects.toThrow('پیش‌نویس')
    }
    const draft = { id: 'a', is_active: false }
    request.mockResolvedValueOnce(Response.json({ code: 200, data: draft }))
    expect(await submit()).toEqual(draft)
  } finally {
    request.mockRestore()
    token.mockRestore()
  }
})
