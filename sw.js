/* เล่นได้ตอนไม่มีเน็ต: มีเน็ตใช้ของใหม่เสมอ ไม่มีเน็ตหรือช้าเกิน 4 วินาทีใช้ของที่เก็บไว้ (เซฟเกมอยู่คนละที่ ไม่ถูกลบ) */
const V = 'samkok-e058bacc7b', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('samkok-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  if (r.mode === 'navigate') {
    const old = () => caches.match('./', { ignoreSearch: true })
    const net = fetch(r.url, { cache: 'no-cache' }).then(async x => { if (x.ok) { const c = await caches.open(V); await c.put('./', x.clone()) } return x.ok ? x : (await old()) || x })
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 4000))]).then(x => x || old().then(o => o || net)).catch(old))
    e.waitUntil(net.catch(() => {}))
  } else e.respondWith(caches.match(r, { ignoreSearch: true }).then(x => x || fetch(r)))
})
