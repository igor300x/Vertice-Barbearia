// cloudflare-worker.js — Proxy para contornar bug do bodyParser do Vercel
// Deploy em workers.cloudflare.com → cria um Worker → cola este código

const VERCEL_WEBHOOK_URL = 'https://bok-kohl.vercel.app/api/whatsapp'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    
    // GET (verificação do webhook) → passa direto
    if (request.method === 'GET') {
      const targetUrl = `${VERCEL_WEBHOOK_URL}${new URL(request.url).search}`
      return fetch(targetUrl, {
        method: 'GET',
        headers: request.headers,
      })
    }

    // POST → lê o body como texto (evita bug do bodyParser do Vercel)
    if (request.method === 'POST') {
      try {
        const rawBody = await request.text()
        
        const response = await fetch(VERCEL_WEBHOOK_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Hub-Signature-256': request.headers.get('X-Hub-Signature-256') || '',
          },
          body: rawBody,
        })

        const responseBody = await response.text()
        return new Response(responseBody, {
          status: response.status,
          headers: { 'Content-Type': 'application/json' },
        })
      } catch (error) {
        return new Response(JSON.stringify({ error: 'Proxy error' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        })
      }
    }

    return new Response('Method not allowed', { status: 405 })
  },
}