const C='sn-202612241900';
const FONTES='evo-fontes-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==FONTES).map(x=>caches.delete(x)))));self.clients.claim()});
/* rede com prazo: se a internet estiver lenta, abre a cópia salva em vez de ficar esperando */
const comPrazo=(p,ms)=>new Promise((ok,er)=>{const t=setTimeout(()=>er(new Error('prazo')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);er(x)})});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  /* fontes do Google: cache primeiro (não mudam), assim o app abre na hora mesmo sem internet */
  if(u.host.includes('fonts.googleapis.com')||u.host.includes('fonts.gstatic.com')){
    e.respondWith(caches.open(FONTES).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok||n.type==='opaque')c.put(e.request,n.clone());return n}))));
    return;
  }
  if(u.origin!==location.origin)return;
  /* arquivos do app: versão mais nova da rede (só baixa de novo se mudou), com a cópia salva como reserva */
  const rede=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
  e.respondWith(comPrazo(rede,4000).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||rede.catch(()=>caches.match('index.html')))));
});
