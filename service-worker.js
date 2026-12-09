// Retire old cache-first service workers without navigating open client forms.
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  try {
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>String(k).includes("solncanet")).map(k=>caches.delete(k)));
  } catch (_) {}
  try { await self.clients.claim(); await self.registration.unregister(); } catch (_) {}
})()));
