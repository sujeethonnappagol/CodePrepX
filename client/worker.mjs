const CANONICAL_ORIGIN = 'https://codeprepx.dpdns.org';

const UNREGISTER_SW_JS = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => caches.delete(key)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      try {
        const target = new URL(client.url);
        await client.navigate('${CANONICAL_ORIGIN}' + target.pathname + target.search + target.hash);
      } catch {}
    }
  })());
});`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.endsWith('.workers.dev')) {
      if (url.pathname === '/sw.js') {
        return new Response(UNREGISTER_SW_JS, {
          status: 200,
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-store, max-age=0'
          }
        });
      }
      return Response.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
