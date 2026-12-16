const BASE = 'http://localhost:3100'

;(async () => {
  const html = await (await fetch(BASE + '/validar/CERT-2026-000123')).text()
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1])
  for (const src of scripts) {
    const r = await fetch(BASE + encodeURI(src))
    console.log(r.status, src)
  }

  const links = [...html.matchAll(/<link[^>]+href="(\/[^"]+)"/g)].map((m) => m[1])
  for (const href of links.slice(0, 12)) {
    const r = await fetch(BASE + encodeURI(href))
    console.log(r.status, href)
  }

  const imgs = [...html.matchAll(/<img[^>]+src="(\/[^"]+)"/g)].map((m) => m[1])
  for (const src of imgs) {
    const r = await fetch(BASE + encodeURI(src))
    console.log(r.status, src)
  }
})()
