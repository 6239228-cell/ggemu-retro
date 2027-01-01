export default {
  async fetch(request: Request) {
    try {
      const mod = await import('@tanstack/react-start/server-entry')
      const handler = mod.default
      return await handler.fetch(request)
    } catch (error) {
      const message = error instanceof Error ? (error.stack || error.message) : String(error)
      return new Response('WORKER_ERROR: ' + message, { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } })
    }
  },
}
