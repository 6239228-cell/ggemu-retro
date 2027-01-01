export default {
  fetch() {
    return new Response('HELLO_WORKER_OK', { headers: { 'content-type': 'text/plain; charset=utf-8' } })
  },
}





