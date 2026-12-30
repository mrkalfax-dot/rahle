'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg'), WEB = document.documentElement.hasAttribute('data-web');   // WEB: ana ekrana eklenen, internetsiz çalışan hâl
const gun = (o = 0, d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + o); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') };
const gunFark = t => { const [y, m, d] = t.split('-').map(Number), b = new Date(); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5) };
let K, B = {}, Z = {}, S, zam, esit = false;
const YENI = () => ({ v: 2, t: 0, kur: false, bil: [], bilT: {}, sira: [], yer: {}, ders: [], log: {}, zayif: {}, ayar: { satir: 5, gunluk: 1, oku: 3, tekrar: 8, tecvid: true, punto: 34, elif: 700, hiz: 1, payli: false, kayit: false }, sesler: {}, yarim: null });
const oku = k => { try { return localStorage.getItem(k) } catch { return null } }, yazY = (k, v) => { try { localStorage.setItem(k, v); return true } catch { return false } };
const tamla = y => { const v = YENI(); return { ...v, ...(y || {}), v: y ? y.v || 1 : 2, ayar: { ...v.ayar, ...(y?.ayar || {}) } } };
/* ---------- kayıt: önce cihaz, sonra kullanıcının hesabı ---------- */
const kayit = { doc: null, hazir: false, yaziyor: false, tekrar: false, hal: 'bekliyor' };
/* ikinci kopya: tarayıcının ayrı deposu. localStorage dolu, kapalı ya da bozuksa kayıt buradan gelir; son günlerin kopyaları da burada durur. */
let dpP = null; const depo = () => dpP ||= new Promise(ok => { try { const q = indexedDB.open('rahle', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => { const d = q.result; d.onversionchange = () => d.close(); ok(d) }; q.onerror = q.onblocked = () => ok(null) } catch { ok(null) } setTimeout(() => ok(null), 4000) });
const dpIs = async (kip, f) => { const d = await depo(); if (!d) return null; return new Promise(ok => { try { const t = d.transaction('k', kip), q = f(t.objectStore('k')); t.oncomplete = () => ok(kip === 'readonly' ? q.result ?? null : true); t.onerror = t.onabort = () => ok(null) } catch { ok(null) } }) };
const dpOku = k => dpIs('readonly', o => o.get(k)), dpYaz = j => dpIs('readwrite', o => { o.put(j, 'durum'); o.put(j, 'gun-' + new Date().getDay()) });
let ykL = true, ykD = true; const cozum = m => { try { const y = JSON.parse(m); return y && typeof y === 'object' && Array.isArray(y.ders) && Array.isArray(y.bil) ? y : null } catch { return null } };
function kaydet() { S.t = Date.now(); const j = JSON.stringify(S); ykL = yazY('rahle', j); dpYaz(j).then(v => { ykD = !!v; if (!ykL && !ykD && !kayit.doc) kayit.hal = 'yok'; else if (kayit.hal === 'yok') kayit.hal = 'cihaz'; const e = $('#kh'); if (e) e.textContent = kayitYazi() }); if (kayit.hazir) { clearTimeout(zam); zam = setTimeout(gonder, 900) } }
async function gonder() {
  clearTimeout(zam); if (!kayit.hazir) return; if (kayit.yaziyor) { kayit.tekrar = true; return } kayit.yaziyor = true;
  for (let d = 0; d < 3; d++) try { const t = S.t; await kayit.doc.set({ s: JSON.stringify(S), t }); kayit.hal = 'hesap'; break } catch { kayit.hal = 'hata'; const e = $('#kh'); if (e) e.textContent = kayitYazi(); await new Promise(q => setTimeout(q, 1500 * (d + 1))) }
  kayit.yaziyor = false; if (kayit.tekrar) { kayit.tekrar = false; gonder() } const e = $('#kh'); if (e) e.textContent = kayitYazi();
}
const kayitYazi = () => ({ hesap: 'Hesabında kayıtlı, diğer cihazlarında da açılır.', hata: 'Hesabına şu an yazılamadı. Kayıt bu cihazda duruyor, bağlantı gelince yeniden denenecek.', bekliyor: 'Bu cihazda kayıtlı. Hesabına bağlanmaya çalışıyor.', cihaz: WEB ? 'Kaydın yalnız bu telefonda durur. Telefon değişirse ya da Rahle ana ekrandan silinirse gider, bu yüzden arada yedek al.' : 'Yalnız bu cihazda kayıtlı. Aşağıdan yedek alabilirsin.', yok: 'Bu tarayıcı kayıt tutmaya izin vermiyor. Çıkınca kayıt silinir.' })[kayit.hal];
addEventListener('visibilitychange', () => { if (document.hidden) gonder() }); addEventListener('pagehide', gonder); addEventListener('online', gonder);
// iki cihazda ayrı ayrı başlanmışsa hiçbirini silmeden birleştir
function kaynastir(a, b) {
  const y = a.t > b.t ? a : b, o = y === a ? b : a, m = new Map; for (const d of [...o.ders, ...y.ders]) { const k = d.s + ':' + d.b + ':' + d.e, v = m.get(k); if (!v || (d.son || 0) >= (v.son || 0)) m.set(k, d) }
  const g = { ...y, ders: [...m.values()], bil: [...new Set([...o.bil, ...y.bil])], bilT: { ...o.bilT, ...y.bilT }, zayif: { ...o.zayif, ...y.zayif }, log: { ...o.log, ...y.log }, yer: { ...o.yer } };
  for (const k in y.yer) g.yer[k] = Math.max(g.yer[k] || 0, y.yer[k]); return g;
}
// yedek ya da eski dosya bozuksa: okunabilen her ders kalır, anlamsız satır atılır
const GUNM = /^\d{4}-\d\d-\d\d$/, tam = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
function temizle(y) {
  const nes = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, v = YENI(), sr = l => [...new Set((Array.isArray(l) ? l : []).filter(s => tam(s, 1, 114)))];
  y.bil = sr(y.bil); y.sira = sr(y.sira); for (const k of ['bilT', 'yer', 'log', 'zayif', 'sesler', 'ayar']) y[k] = nes(y[k]); if (!Number.isFinite(y.t)) y.t = 0;
  for (const k in v.ayar) { const [a, b] = SINIR[k] || []; if (typeof y.ayar[k] !== typeof v.ayar[k] || (a != null && !(y.ayar[k] >= a && y.ayar[k] <= b))) y.ayar[k] = v.ayar[k] }
  y.ders = y.ders.filter(d => d && tam(d.s, 1, 114) && tam(d.b, 0, 9999) && tam(d.e, d.b + 1, 9999)).map(d => ({ ...d, i: tam(d.i, 0, 5) ? d.i : 0, due: GUNM.test(d.due) ? d.due : gun(), yeni: GUNM.test(d.yeni) ? d.yeni : gun() }));
  if (y.v >= 2) { y.ders = y.ders.filter(d => d.b < parcalar(d.s).length).map(d => ({ ...d, e: Math.min(d.e, parcalar(d.s).length) })); for (const k in y.zayif) { const [s, a, i] = k.split(':').map(Number); if (!tam(s, 1, 114) || !tam(a, 1, K[s - 1].a.length) || !tam(i, 0, kelimeler(s, a).length - 1)) delete y.zayif[k] }
    for (const s in y.sesler) { const k = y.sesler[s]; if (!tam(+s, 1, 114) || !k || !tam(k.b, 0, parcalar(+s).length - 1) || !tam(k.e, k.b + 1, parcalar(+s).length)) delete y.sesler[s] } const q = y.yarim; if (q && !(q.d && tam(q.d.s, 1, 114) && tam(q.d.b, 0, parcalar(q.d.s).length - 1) && tam(q.d.e, q.d.b + 1, parcalar(q.d.s).length) && nes(q.yan) === q.yan)) y.yarim = null }
  for (const s in y.yer) if (!tam(+s, 1, 114) || !tam(y.yer[s], 0, 9999)) delete y.yer[s]; for (const k in y.bilT) if (!GUNM.test(y.bilT[k])) delete y.bilT[k];
  if (y.v >= 2) for (const d of y.ders) if (!y.bil.includes(d.s)) y.yer[d.s] = Math.max(y.yer[d.s] || 0, d.e); return y;
}
// telefonun saati bir ara ileri kalmışsa: hiçbir tekrar kendi aralığından uzağa düşemez
function saatDuzelt() { const b = gun(); let n = 0; for (const d of S.ders) { const u = gun(ARA[d.i] || 0); if (d.yeni > b) { d.yeni = b; n++ } if (d.due > u) { d.due = u; n++ } } const u = gun(37); for (const k in S.bilT) if (S.bilT[k] > u) { S.bilT[k] = b; n++ } return n }
async function al(j) { S = temizle(await goc(tamla(j))); saatDuzelt(); dpYaz(JSON.stringify(S)); yazY('rahle', JSON.stringify(S)); secim = null; ciz() }
let bekUzak = null;
addEventListener('storage', e => { if (e.key !== 'rahle' || !S || !e.newValue) return; const u = cozum(e.newValue); if (u && u.v >= 2 && u.t > S.t) { if (ot || secim) bekUzak = u; else al(u) } });
async function uzak() {
  try {
    const c = window.claude; if (!c?.use) { kayit.hal = 'cihaz'; return } const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = db && user && await user.id(); if (!id) { kayit.hal = 'cihaz'; return }
    const doc = db.doc('data/users/' + id + '/durum');
    await new Promise(tm => {
      setTimeout(tm, 9000);
      doc.onSnapshot(async n => {
        if (n.metadata?.fromCache || n.metadata?.hasPendingWrites) return; const d = n.exists ? n.data() : null; let u = null; try { u = d && JSON.parse(d.s) } catch { }
        if (!kayit.hazir) {
          kayit.doc = doc; kayit.hazir = true; kayit.hal = 'hesap'; const ilk = !oku('rahle-esit');
          if (u && (!S.kur || (d.t > S.t && !ilk))) await al(u); else if (u && ilk && S.kur && u.kur) { await al(kaynastir(await goc(tamla(u)), S)); kaydet() } else if (S.kur && (!d || d.t < S.t)) gonder();
          yazY('rahle-esit', '1'); return tm();
        }
        if (u && d.t > S.t) { if (ot || secim) bekUzak = u; else al(u) }
      }, () => { if (kayit.hal !== 'yok') kayit.hal = kayit.doc ? 'hata' : 'cihaz'; tm() });
    });
  } catch { kayit.hal = 'cihaz' }
}
// 1. sürüm kayıtlarını yeni metnin parça sırasına taşı
async function goc(y) {
  if (y.v >= 2) return y; yazY('rahle-v1', JSON.stringify(y)); let E; try { E = await indir('eski.json') } catch { throw Error('göç') }
  const f = (s, i) => { const e = E[s - 1], P = parcalar(s); if (i * 2 >= e.length) return P.length; const a = e[i * 2], w = e[i * 2 + 1], k = P.findIndex(p => p[0][0] > a || (p[0][0] === a && p[0][1] >= w)); return k < 0 ? P.length : k };
  y = temizle(y); y.ders = y.ders.map(d => ({ ...d, b: f(d.s, d.b), e: f(d.s, d.e) })).filter(d => d.e > d.b); for (const s in y.yer) y.yer[s] = f(+s, y.yer[s]);
  for (const k in y.zayif) { const [s, a, i] = k.split(':').map(Number); if (!kelimeler(s, a)[i]) delete y.zayif[k] }
  const t = {}; for (const s in y.bilT) if (!s.includes('.')) birim(+s).forEach((_, k) => { t[s + '.' + k] = ileri(y.bilT[s], k) }); y.bilT = t; delete y.ses; y.v = 2; return y;
}
const ileri = (t, n) => { const [y, m, d] = t.split('-').map(Number); return gun(n, new Date(y, m - 1, d)) };
/* ---------- metin yardımcıları ---------- */
const kel = {}, ayet = (s, a) => K[s - 1].a[a - 1], kelimeler = (s, a) => kel[s + ':' + a] ||= ayet(s, a)[0].split(' '), AD = Object.keys(KURAL);
const tvc = {}, tecvidOf = (s, a) => tvc[s + ':' + a] ||= (() => { const t = ayet(s, a)[1], o = []; for (let i = 0; i < t.length; i += 4) o.push({ w: t[i], s: t[i + 1], e: t[i + 2], k: TK[t[i + 3]] }); return o })();
const DUR = /[\u0615\u0617\u06d8\u06da\u06db\u08d5\u08d7\u08de]/;   // durulabilen secavendler (لا hariç)
// sureyi ezber parçalarına böl: her parça [ayet, ilk kelime, son kelime] dizisi; uzun ayet durak yerinden bölünür
const prc = {};
function parcalar(s) {
  if (prc[s]) return prc[s]; const out = []; let yig = null;
  K[s - 1].a.forEach((_, ai) => {
    const a = ai + 1, W = kelimeler(s, a), n = W.length; let bas = 0;
    if (n > 15) {
      while (n - bas > 15) { let k = -1; for (let q = bas + 4; q <= bas + 14 && n - q > 3; q++) if (DUR.test(W[q])) k = q; if (k < 0) k = bas + Math.min(10, Math.ceil((n - bas) / 2)) - 1; out.push([[a, bas, k]]); bas = k + 1 }
      out.push([[a, bas, n - 1]]); yig = null;
    } else if (n < 4 && yig && kSay(yig) + n <= 6) yig.push([a, 0, n - 1]);
    else { yig = [[a, 0, n - 1]]; out.push(yig) }
  });
  return prc[s] = out;
}
const kSay = p => p.reduce((t, q) => t + q[2] - q[1] + 1, 0);
function sonrakiDers(s) {
  const P = parcalar(s), b = S.yer[s] || 0; if (b >= P.length) return null;
  const hedef = S.ayar.satir * 8.6; let e = b, w = 0;
  while (e < P.length && (w === 0 || w + kSay(P[e]) * .5 <= hedef)) w += kSay(P[e++]);
  if (P.slice(e).reduce((t, p) => t + kSay(p), 0) < hedef * .35) e = P.length;
  return { s, b, e };
}
const brm = {}, birim = s => brm[s] ||= (() => { const P = parcalar(s), o = []; let b = 0, w = 0; P.forEach((p, i) => { w += kSay(p); if (w >= 230 || i === P.length - 1) { o.push({ s, b, e: i + 1 }); b = i + 1; w = 0 } }); if (o.length > 1 && dersKel(o.at(-1)) < 70) { const x = o.pop(); o.at(-1).e = x.e } return o })();
const dersP = d => parcalar(d.s).slice(d.b, d.e), dersKel = d => dersP(d).reduce((t, p) => t + kSay(p), 0), ad = s => K[s - 1].ad;
const aralik = d => { const p = dersP(d), x = p[0][0], y = p.at(-1).at(-1); return x[0] === y[0] ? `${x[0]}. ayet` : `${x[0]}-${y[0]}. ayetler` };
const bitti = s => (S.yer[s] || 0) >= parcalar(s).length;
const HAL = d => d.i >= 5 ? 'Has' : d.i >= 3 ? 'Pişmekte' : 'Ham', ARA = [0, 1, 6, 7, 16, 35];
// oturmuş komşu dersleri birleştir: bir sayfa, has olunca iki sayfa birlikte okunur
function birlestir() {
  S.ders.sort((a, b) => a.s - b.s || a.b - b.b);
  for (let i = 0; i < S.ders.length - 1; i++) { const x = S.ders[i], y = S.ders[i + 1], m = Math.min(x.i, y.i); if (x.s === y.s && x.e === y.b && m >= 2 && dersKel(x) + dersKel(y) <= (m >= 5 ? 260 : 135)) { S.ders.splice(i--, 2, { ...x, e: y.e, i: m, due: x.due < y.due ? x.due : y.due }) } }
}
/* ---------- plan ---------- */
const bekleyen = () => {
  const b = gun(), r = S.ders.filter(d => d.due <= b && !(d.i === 0 && d.yeni === b)).map(d => ({ tip: 'tekrar', d, o: (1 - gunFark(d.due)) / (ARA[d.i] || 1) }));
  for (const s of S.bil) birim(s).forEach((d, k) => { const t = S.bilT[s + '.' + k] || b; if (t <= b) r.push({ tip: 'bil', d, key: s + '.' + k, o: (1 - gunFark(t)) / 35 }) });
  return r.sort((x, y) => y.o - x.o);   // aralığına göre en çok geciken önce
};
const gece = () => S.ders.filter(d => d.i === 0 && d.yeni === gun() && d.due <= gun());
const bugunT = () => (S.log[gun()] || {}).t || 0;
const bugunYeni = () => (S.log[gun()] || {}).y || 0;
const siradaki = () => { for (const s of S.sira) { if (S.bil.includes(s)) continue; const k = S.sesler[s]; if (k && k.b === (S.yer[s] || 0)) return { s, b: k.b, e: k.e }; const d = sonrakiDers(s); if (d) return d } return null };
const logla = k => { const l = S.log[gun()] ||= {}; l[k] = (l[k] || 0) + 1 };
/* ---------- çizim yardımcıları ---------- */
const rakam = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const ar = t => t.replace(/[\u0600-\u06ff\u08a0-\u08ff](?:[\u0600-\u06ff\u08a0-\u08ff ]*[\u0600-\u06ff\u08a0-\u08ff])?/g, '<span class="ia" lang="ar" dir="rtl">$&</span>');
const V = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, GERI = V('<path d="M14.5 5.5 8 12l6.5 6.5"/>'), OK = V('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'), CAL = V('<path d="M7 4.5v15L19.5 12z"/>'), DURI = V('<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>');
const YK = { 1: 'bir', 2: 'iki', 3: 'üç', 4: 'dört', 5: 'beş', 6: 'altı', 7: 'yedi', 8: 'sekiz', 9: 'dokuz', 10: 'on' }, kez = n => YK[n] + ' kez';
const suresi = s => ad(s) + ' suresi', AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
const birles = p => p.reduce((o, q) => { const l = o.at(-1); if (l && l[0] === q[0] && l[2] + 1 === q[1]) l[2] = q[2]; else o.push([...q]); return o }, []);
const besH = (s, p) => s !== 1 && s !== 9 && p[0][0] === 1 && p[0][1] === 0 ? `<span class="bes">${K[0].a[0][0]}</span>` : '';
const no = a => `<span class="no${a > 99 ? ' uc' : ''}"><b>${rakam(a)}</b></span>`;
// p: [ayet, ilk kelime, son kelime] dizisi
const metin = (s, p, c = () => '', bes = true) => (bes ? besH(s, p) : '') + p.map(([a, x, y]) => { const W = kelimeler(s, a); let h = ''; for (let i = x; i <= y; i++) { const w = `<span class="w ${c(`${s}:${a}:${i}`, i, a)}" data-k="${s}:${a}:${i}">${W[i]}</span>`; h += i === W.length - 1 ? `<span class="bir">${w}${no(a)}</span> ` : w + ' ' } return h }).join('');

/* tecvid: on üç kural dört renkte */
const KUME = { muttasil: 'u', munfasil: 'u', lazim: 'u', ariz: 'u', lin: 'u', gunneli: 't', gunne: 't', ihfa: 't', dudak: 't', iklab: 't', kalkale: 'k', gunnesiz: 'g', semsi: 'g' };
const GRUP = [['u', 'Uzatılır'], ['t', 'Genizden tutulur'], ['k', 'Titretilir'], ['g', 'Sonraki harfe katılır']];
const HV = typeof Highlight !== 'undefined' && CSS.highlights && !/Apple/.test(navigator.vendor), hl = {};   // Safari, seçilemeyen yazıda bu boyamayı göstermiyor; orada harfler ayrı ayrı renklenir
for (const c of 'utkg') if (HV) { hl[c] = new Highlight; hl[c].priority = 'gktu'.indexOf(c); CSS.highlights.set('r' + c, hl[c]) }
document.head.appendChild(document.createElement('style')).textContent = [...'utkg'].map(c => `${HV ? `::highlight(r${c})` : '.r' + c}{color:var(--${c})}`).join('');
function boya() {
  if (HV) for (const c in hl) hl[c].clear(); if (!S?.ayar.tecvid || $('[data-renksiz]')) return;
  for (const w of $$('.w:not(.g)')) {
    const [s, a, i] = w.dataset.k.split(':').map(Number), l = tecvidOf(s, a).filter(o => o.w === i); if (!l.length) continue;
    if (HV) for (const o of l) { const r = new Range; r.setStart(w.firstChild, o.s); r.setEnd(w.firstChild, o.e); hl[KUME[o.k]].add(r) }
    else if (!w.children.length) { const m = w.textContent, c = Array(m.length).fill(''); for (const g of 'gktu') for (const o of l) if (KUME[o.k] === g) c.fill(g, o.s, o.e); let h = ''; for (let q = 0; q < m.length;) { let e = q + 1; while (e < m.length && c[e] === c[q]) e++; h += c[q] ? `<span class="r${c[q]}">${m.slice(q, e)}</span>` : m.slice(q, e); q = e } w.innerHTML = h }
  }
}

/* sarı keçeli kalem: yazının arkasına satır satır çizilir. Ham ders tek geçiş, oturan ders iki geçiş, takıldığın kelime boş kalır. */
let kalemBel = null;
function ezberDurum() {   // kelime -> 0 yok, 1 yeni, 2 oturmuş
  const m = {}; for (const d of S.ders) for (const p of dersP(d)) for (const [a, x, y] of p) (m[d.s + ':' + a] ||= []).push([x, y, d.i >= 3 ? 2 : 1]);
  const bil = new Set(S.bil); return kalemBel = k => { const [s, a, i] = k.split(':').map(Number); if (S.zayif[k]) return 0; if (bil.has(s)) return 2; for (const [x, y, v] of m[s + ':' + a] || []) if (i >= x && i <= y) return v; return 0 };
}
const ras1 = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x) };
function cizgi(x0, x1, y0, y1, t) {   // uçları eğri, kenarı hafif dalgalı bir kalem izi
  const h = y1 - y0, r = i => ras1(t + i) - .5, e = h * .16, n = Math.max(1, Math.round((x1 - x0) / (h * 3.2))), w = (x1 - x0) / n; let d = `M${x0 + r(1) * e} ${y0 + h * .1 + r(2) * h * .1}`;
  for (let i = 1; i <= n; i++) d += `Q${x0 + w * (i - .5)} ${y0 + r(i * 3) * h * .1} ${i === n ? x1 + r(5) * e : x0 + w * i} ${y0 + r(i * 7) * h * .07}`;
  d += `Q${x1 + h * .13 + r(6) * e} ${y0 + h * (.45 + r(8) * .3)} ${x1 - e * .4 + r(9) * e} ${y1 + r(10) * h * .08}`;
  for (let i = n - 1; i >= 0; i--) d += `Q${x0 + w * (i + .5)} ${y1 + r(i * 11 + 2) * h * .1} ${i ? x0 + w * i : x0 + e * .3 + r(11) * e} ${y1 + r(i * 13 + 4) * h * .07}`;
  return d + `Q${x0 - h * .12 + r(12) * e} ${y0 + h * (.5 + r(13) * .3)} ${x0 + r(1) * e} ${y0 + h * .1}Z`;
}
function kalemle(kok, f, canli) {
  kok.querySelector(':scope>.kl')?.remove(); const R = kok.getBoundingClientRect(), L = []; if (!R.width) return 0;
  for (const w of $$('.w', kok)) { const v = f(w.dataset.k); w.classList.toggle('sari', !!v); if (!v) { L.push(null); continue } const r = w.getBoundingClientRect(), u = L.at(-1), y = r.top - R.top; if (u && u.v === v && Math.abs(u.y - y) < r.height * .4) { u.x0 = Math.min(u.x0, r.left - R.left); u.x1 = Math.max(u.x1, r.right - R.left) } else L.push({ v, y, h: r.height, x0: r.left - R.left, x1: r.right - R.left, t: w.dataset.k.length * 7 + L.length * 31 + y }) }
  const Q = L.filter(Boolean); if (!Q.length) return 0; const sure = canli ? Math.min(240, 560 / Q.length) : 0;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'kl' + (canli ? ' canli' : '')); s.setAttribute('width', R.width); s.setAttribute('height', kok.scrollHeight); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = Q.map((q, i) => { const y0 = q.y + q.h * .25, y1 = q.y + q.h * .82, o = `style="animation-duration:${sure}ms;animation-delay:${i * sure}ms"`; return `<path ${o} d="${cizgi(q.x0 - 2, q.x1 + 2, y0, y1, q.t)}"/>` + (q.v > 1 ? `<path ${o} d="${cizgi(q.x0 + 1, q.x1 - 1, y0 + q.h * .05, y1 + q.h * .015, q.t + 50)}"/>` : '') }).join('');
  kok.prepend(s); return sure * Q.length;
}
// Safari motoru, satırın en solundaki harfin harekesine göre kelimeyi aşağı yukarı kaydırabiliyor. Kelime sonuna yalnız ekranda, görünmeyen ve yer tutmayan bir işaret konunca bütün kelimeler aynı çizgide durur; metnin kendisi değişmez.
const SAF = /Apple/.test(navigator.vendor); function duzle(k = app) { if (!SAF) return; const t = document.createTreeWalker(k, 4); for (let n; n = t.nextNode();) if (/[\u0600-\u08ff]/.test(n.data) && !n.data.endsWith('\u200c') && !(n.nextSibling && n.parentNode.matches('.w'))) { if (n.parentNode.matches('.w>span') && n.parentNode.nextSibling) continue; n.data = n.data.replace(/ +|$/g, '\u200c$&') } }
const kalemHepsi = () => { for (const m of $$('[data-kalem]')) kalemle(m, m.dataset.kalem === 'ders' ? dersKalem : kalemBel) };

/* pencere */
const pencere = (bas, h) => { dlg.innerHTML = `<div><div class="pb"><h2>${bas}</h2><button class="kpt" data-kapat>Kapat</button></div>${h}</div>`; duzle(dlg); if (!dlg.open) dlg.showModal() };
const elifH = e => `<div class="elifs"><span>${'<i></i>'.repeat(Math.ceil(e))}</span><button class="d iki" data-olc="${e}">${String(e).replace('.', ',')} elif say</button></div>`;
function kelimeAc(k) {
  const [s, a, i] = k.split(':').map(Number), w = kelimeler(s, a)[i], l = [...new Set(tecvidOf(s, a).filter(o => o.w === i).map(o => o.k))];
  const ek = [...ISARET.filter(q => w.includes(q[0])), ...(/[\u08d1]/.test(w) ? [KISA] : []), ...(/[\u08d2]/.test(w) ? [UZUN] : [])], gec = DUR.test(w) && l.some(k => 'munfasil gunneli gunnesiz ihfa iklab dudak'.includes(k));
  pencere(`${ad(s)} ${a}. ayet`, `<div class="pk ar" lang="ar">${w}</div>` + (S.zayif[k] ? '<p><b>Burada takılmıştın.</b> Temiz okuyunca kalem burayı da çizer.</p>' : '') + l.map(kuralH).join('') + ek.map(q => `<div class="kr"><b>${q[1]}</b><p>${ar(q[2])}</p></div>`).join('') + (gec ? '<p>Bu kelimede durursan sonraki kelimeyle ilgili kural uygulanmaz.</p>' : '') + (l.length || ek.length ? '' : '<p>Bu kelimede özel bir kural yok, harfleri düz okunur.</p>') + (Z[s] ? `<button class="d iki tek" data-tek="${s}:${a}">Bu ayeti dinle</button>` : ''));
}
const kuralH = k => `<div class="kr"><b><i style="background:var(--${KUME[k]})"></i>${KURAL[k].ad}</b><p>${ar(KURAL[k].n)}</p>${KURAL[k].e ? elifH(KURAL[k].e) : ''}</div>`;

/* kâri sesi: Mahmud Halil el-Husarî, muallim okuyuşu */
const au = new Audio, SESSIZ = 'data:audio/wav;base64,' + btoa('RIFF\x84\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x60\x03\0\0' + '\x80'.repeat(864)); au.preload = 'auto';
let cal = null, sesOn = {}, calZ;
const dinleH = (s, a, b) => Z[s] ? `<button class="dinle" data-cal="${s}:${a}:${b}">${CAL}<span>Dinle</span></button>` : `<a class="dinle" href="https://quran.com/tr/${s}/${a}-${b}" target="_blank" rel="noopener">${CAL}<span>quran.com'da dinle</span></a>`;
const calDur = () => { if (!cal) return; clearInterval(calZ); clearTimeout(cal.bek); au.pause(); cal = null; calBoya() };
function calBoya() {
  for (const w of $$('.cl')) w.classList.remove('cl'); const b = $('[data-cal]'); if (b) b.innerHTML = (cal ? DURI : CAL) + `<span>${cal ? (cal.yuk ? 'Ses yükleniyor' : cal.sira ? 'Sıra sende, tekrar et' : 'Durdur') : 'Dinle'}</span>`;
  if (cal && !cal.yuk) { const l = $$(`.w[data-k^="${cal.s}:${cal.a}:"]`); l.forEach(w => w.classList.add('cl')); if (l[0] && cal.gor !== cal.a) { cal.gor = cal.a; const r = l[0].getBoundingClientRect(); if (r.top < 130 || r.bottom > innerHeight - 150) l[0].scrollIntoView({ block: 'center', behavior: 'smooth' }) } }
}
/* WEB: her ayet ayrı dosya, açık arşivden gelir; dinlenen ayet telefonda kalır */
const SESK = document.documentElement.dataset.web || '', basN = []; const ayN = (s, a) => { if (!basN.length) { let n = 0; K.forEach(x => { basN[x.n] = n; n += x.a.length }) } return basN[s] + a }, sesU = (s, a) => SESK + ayN(s, a) + '.mp3';
const sesD = () => caches.open('rahle-ses');
async function sesIndir(u) { let c = null; try { c = await sesD(); const v = await c.match(u); if (v) return v } catch { } const r = await fetch(u, { mode: 'cors', credentials: 'omit' }); if (!r.ok) throw Error('ses ' + r.status); if (c) await c.put(u, r.clone()).catch(() => { }); return r }
async function sureSes(s, is) { const n = K[s - 1].a.length; let v = 0, i = 1; const c = await sesD(); if (!is) { const k = new Set((await c.keys()).map(q => q.url)); for (let a = 1; a <= n; a++) if (k.has(sesU(s, a))) v++; return v } if (is === 'sil') { for (let a = 1; a <= n; a++) await c.delete(sesU(s, a)); return 0 } let h = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i <= n && h < 4) { const a = i++; try { await sesIndir(sesU(s, a)); v++; is(v, n) } catch { h++ } } })); return v }
let insS = 0; async function sesSatir() { const b = $('[data-insur]'); if (!b || insS) return; const s = +b.dataset.insur; let n = 0; try { n = await sureSes(s) } catch { return b.parentNode.remove() } if (!b.isConnected || insS) return; const t = K[s - 1].a.length, m = b.querySelector('.m'); b.dataset.hal = n === t ? 'var' : 'yok'; m.innerHTML = n === t ? 'Sesi telefondan sil<small>Şu an internetsiz de çalar</small>' : `Sesi telefona indir<small>${n ? `${t} ayetin ${n} tanesi telefonda` : 'İnternetsiz dinlemek için'}</small>` }
const bolumOf = (s, a) => { if (WEB) return a - 1; const L = Z[s]; let i = L.length - 1; while (L[i][0] > a) i--; return i };
async function sesAl(s, i) {
  const k = s + '-' + (i + 1); if (sesOn[k]) return sesOn[k]; let c; if (WEB) try { c = await sesIndir(sesU(s, i + 1)) } catch (e) { if (e instanceof TypeError && navigator.onLine !== false) return sesU(s, i + 1); throw e } else c = await fetch(`kari/${String(s).padStart(3, '0')}-${i + 1}.mp3`); if (!c.ok) throw Error('ses');
  const u = URL.createObjectURL(new Blob([await c.arrayBuffer()], { type: 'audio/mpeg' })), e = Object.keys(sesOn); if (e.length > 5) { URL.revokeObjectURL(sesOn[e[0]]); delete sesOn[e[0]] } return sesOn[k] = u;
}
async function calBasla(s, a, b) {
  calDur(); const c = cal = { s, a, b, yuk: true, bl: -1 }; calBoya(); au.src = SESSIZ; au.play().catch(() => { });   // iPhone: sesi dokunma anında aç
  const zt = () => { if (WEB) return [0, au.duration || 1e9]; const [ilk, t] = Z[s][c.bl]; return [t[c.a - ilk], t[c.a - ilk + 1]] };
  const oynat = async () => {
    c.sira = false; const i = bolumOf(s, c.a);
    if (i !== c.bl) { c.yuk = true; const u = await sesAl(s, i); if (cal !== c) return; au.pause(); await new Promise((ok, no) => { au.onloadedmetadata = ok; au.onerror = no; au.src = u; au.load() }); if (cal !== c) return; c.bl = i; if (Z[s][i + 1] && Z[s][i + 1][0] <= b) sesAl(s, i + 1).catch(() => { }) }
    c.yuk = false; au.playbackRate = S.ayar.hiz; const [x] = zt(); if (Math.abs(au.currentTime - x) > .3) au.currentTime = x; calBoya(); await au.play();
  };
  const hata = () => { if (cal !== c) return; calDur(); pencere('Ses açılamadı', `<p>${WEB ? 'Bu ayetin sesi telefonda yok, internet gerekiyor. Bağlantını' : 'Bağlantını'} kontrol edip yeniden dene.</p><a class="d iki tek" href="https://quran.com/tr/${s}/${a}-${b}" target="_blank" rel="noopener">quran.com'da dinle</a>`) };
  try { await oynat() } catch { return hata() }
  if (cal !== c) return; if (navigator.mediaSession && typeof MediaMetadata !== 'undefined') try { navigator.mediaSession.metadata = new MediaMetadata({ title: suresi(s), artist: 'Mahmud Halil el-Husarî' }); navigator.mediaSession.setActionHandler('pause', calDur) } catch { }
  const tik = () => {
    if (cal !== c || c.sira || c.yuk) return; const [x, y] = zt(); if (au.currentTime < y - (WEB ? .03 : .12) && !au.ended) return;
    const sonra = () => { if (cal !== c) return; if (c.a >= c.b) return calDur(); c.a++; oynat().catch(hata) };
    if (S.ayar.payli) { c.sira = true; au.pause(); calBoya(); c.bek = setTimeout(sonra, (y - x) * 1150 / S.ayar.hiz + 600) } else sonra();
  };
  calZ = setInterval(tik, 60); au.onended = tik; au.onpause = () => { if (cal === c && !c.yuk && !c.sira && !au.ended && au.currentTime < zt()[1] - .3) calDur() };   // arama gelirse düğme yeniden Dinle olur
}
// kendi sesini kaydetme (Ayarlar'dan açılır)
let kayitci = null, sesUrl = '';
async function sesKayit() {
  if (kayitci) return kayitci.stop(); const b = $('[data-ses]');
  try {
    const ak = await navigator.mediaDevices.getUserMedia({ audio: true }), par = []; if (typeof MediaRecorder === 'undefined') throw 0; kayitci = new MediaRecorder(ak); kayitci.ondataavailable = e => par.push(e.data);
    kayitci.onstop = () => { ak.getTracks().forEach(t => t.stop()); if (sesUrl) URL.revokeObjectURL(sesUrl); sesUrl = URL.createObjectURL(new Blob(par, { type: kayitci.mimeType })); kayitci = null; const q = $('[data-ses]'); if (q) q.lastChild.textContent = 'Kaydedildi, yeniden kaydet' }; kayitci.start(); if (b) b.lastChild.textContent = 'Kaydı bitir';
  } catch { kayitci = null; pencere('Kayıt açılamadı', '<p>Mikrofona izin verilmedi ya da bu uygulama izin vermiyor. Ezberine kayıtsız devam edebilirsin.</p>') }
}
const sesDur = () => { calDur(); if (kayitci) kayitci.stop() }, sesSil = () => { if (sesUrl) URL.revokeObjectURL(sesUrl); sesUrl = '' };
let kilit = null; async function uyanik() { try { kilit ||= await navigator.wakeLock?.request('screen'); kilit?.addEventListener('release', () => { kilit = null }) } catch { } }
const uyu = () => { try { kilit?.release() } catch { } kilit = null };

/* ---------- gezinme ---------- */
let yol = '', secim = null, aranan = '';
const oyol = () => location.hash.replace(/^#/, '');
const git = y => { if (oyol() === y) { yol = y; ciz() } else location.hash = y };
const ustu = (h, { geri = true, cik = true, orta = '', alt = '' } = {}) => `<header class="ust"><div class="nav">${geri ? `<button data-geri>${GERI}Geri</button>` : '<span></span>'}<span class="orta">${orta}</span>${cik ? '<button class="cik" data-git="">Çık</button>' : '<span></span>'}</div><h1>${h}</h1>${alt ? `<p>${alt}</p>` : ''}</header>`;
const satir = (g, m, k = '', sag = '') => `<li><button data-git="${g}"><span class="m">${m}${k ? `<small>${k}</small>` : ''}</span>${sag}${OK}</button></li>`;
const dug = (g, m, c = '') => `<button class="d ${c}" ${g}>${m}${OK}</button>`;
const sayfaH = (u, i, a = '', c = '') => `<div class="e ${c}"><div class="kay">${u}<main class="ic">${i}</main></div>${a ? `<div class="alt">${a}</div>` : ''}</div>`;
const bol = t => t.split('/');

/* ---------- açılış ---------- */
const parcaAra = d => { const a = aralik(d); return bitmis(d) ? `${ad(d.s)} suresini` : `${ad(d.s)} ${a.replace(/ayetler$/, 'ayetleri').replace(/ayet$/, 'ayeti')}` };
const bitmis = d => d.b === 0 && d.e >= parcalar(d.s).length;
const ilkSoz = d => { const [a, x, y] = dersP(d)[0][0], W = kelimeler(d.s, a); let n = 0, i = x; for (; i <= y; i++) { n += W[i].replace(/[\u064b-\u0670\u06d6-\u06ed\u08d0-\u08ff\u0610-\u061a]/g, '').length + 1; if (n > 19 && i > x) break } return [[a, x, i - 1]] };
function gunPlan() {   // bugün sırayla yapılacaklar
  const hep = bekleyen(), hak = Math.max(0, S.ayar.tekrar - bugunT()), t = hep.slice(0, hak), art = hep.length - t.length, y = siradaki(), g = gece(), o = [], yr = S.yarim && S.yarim.g === gun() && S.yarim;
  if (yr) o.push({ d: yr.d, is: 'yarim', h: 'Kaldığın yerden devam et.', k: `${parcaAra(yr.d)} okuyordun.` });
  t.forEach((q, n) => { if (yr && yr.d.s === q.d.s && yr.d.b === q.d.b) return; o.push({ d: q.d, is: 'tekrar-' + n, h: `Şimdi ${parcaAra(q.d)} tekrar et.`, m: `${parcaAra(q.d)} tekrar et` }) });
  if (y && bugunYeni() < S.ayar.gunluk && !art) o.push({ d: y, is: 'yeni', h: S.sesler[y.s] ? `${parcaAra(y)} ezberlemeye devam et.` : `Şimdi ${parcaAra(y)} ezberle.`, m: `${parcaAra(y)} ezberle`, yeni: 1 });
  if (new Date().getHours() >= 18) g.forEach((d, n) => Date.now() - (d.son || 0) > 36e5 && o.push({ d, is: 'gece-' + n, h: `Yatmadan önce ${parcaAra(d)} bir kez oku.`, m: `Yatmadan önce ${parcaAra(d)} oku` }));
  return { o, art, y, g, t: o.filter(q => /^(tekrar|yarim)/.test(q.is)).length };
}
function acilisE() {
  const { o, art, y, g, t } = gunPlan(), q = o[0], r = o[1]; let h, k = '', d, dg, ek = '';
  if (q) { h = q.h; d = q.d; k = q.k || (art ? `Biriken ${art} tekrar önündeki günlere bölündü.` : t > 1 ? `Bugün ${t} tekrar${o.some(x => x.yeni) ? ' ve 1 yeni ders' : ''} var.` : ''); dg = dug(`data-is="${q.is}"`, q.is === 'yarim' ? 'Devam et' : 'Başla'); if (r) ek = `<li><button data-is="${r.is}"><span class="m">Sonra ${r.m}</span>${OK}</button></li>` }
  else {
    h = 'Bugünlük tamam.'; k = g.length ? `Yatmadan önce ${parcaAra(g[0])} bir kez daha oku.` : art ? `${art} tekrar sonraki günlere kaldı. Dinlenebilirsin.` : y ? `Yarın yeni dersin ${ad(y.s)}.` : 'Bütün sureler ezberinde.'; d = g[0] || S.ders.at(-1) || y;
    dg = art ? dug('data-is="tekrar-0"', 'Bir tekrar daha oku') : y ? dug('data-is="yeni"', 'Bir ders daha al') : dug('data-git="sureler"', 'Sureleri aç'); if (g.length) ek = `<li><button data-is="gece-0"><span class="m">Gece okuyuşunu şimdi yap</span>${OK}</button></li>`;
  }
  return `<div class="e ac"><div class="kay"><div class="marka"><i>${V('<path d="M12 6.5C9.6 4.7 6.5 4.2 2.8 5v8.2c3.7-.8 6.8-.3 9.2 1.5 2.4-1.8 5.5-2.3 9.2-1.5V5c-3.7-.8-6.8-.3-9.2 1.5zM12 6.5v8.2M5.5 20.5l6.5-5.8 6.5 5.8"/>')}</i>Rahle</div><main class="buy"><h1>${h}</h1>${d ? `<div class="ar ilk" lang="ar" data-kalem>${metin(d.s, ilkSoz(d), undefined, false).replace(/<span class="no.*?<\/span>/g, '')}</div>` : ''}${k ? `<p>${k}</p>` : ''}</main></div><div class="alt">${dg}</div><ul class="dizi">${ek}${yedekGerek() ? `<li><button data-yedek><span class="m">Yedek al<small>${ytYazi()}</small></span>${OK}</button></li>` : ''}${satir('sureler', 'Sureler')}${satir('diger', 'Diğer')}</ul></div>`;
}

/* ---------- ilk kurulum: her ekranda tek soru ---------- */
const KISALAR = [1, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
const secenek = l => `<ul class="dizi iri">${l.map(([a, m, k]) => `<li><button ${a}><span class="m">${m}${k ? `<small>${k}</small>` : ''}</span>${OK}</button></li>`).join('')}</ul>`;
let taray = false, kurIste = null; try { taray = !!sessionStorage.getItem('rahle-tarayici') } catch { }
const ANA = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true, IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const kurulumE = () => sayfaH(ustu('Önce Rahle\'yi ana ekranına ekle.', { geri: false, cik: false, alt: 'Böylece kendi simgesiyle, internetsiz de açılır. Ezber kaydın orada tutulur.' }), `<ol class="adimlar"><li>Safari'de <b>Paylaş</b> simgesine dokun. Görünmüyorsa önce üç noktaya dokun.</li><li><b>Ana Ekrana Ekle</b> satırını seç.</li><li><b>Ekle</b>'ye dokun, sonra Rahle'yi ana ekranından aç.</li></ol>`, '<button class="d iki" style="justify-content:center" data-tarayici>Şimdilik burada devam et</button>');
const kurE = () => WEB && IOS && !ANA && !taray ? kurulumE() : sayfaH(ustu('Hangi sureleri ezbere biliyorsun?', { geri: false, cik: false, alt: 'Sonradan değiştirebilirsin.' }), secenek([['data-kur="kisa"', 'Fâtiha ve kısa sureler', 'Fîl\'den Nâs\'a kadar'], ['data-kur="amme"', 'Fâtiha ve Amme cüzünün tamamı'], ['data-kur="yok"', 'Henüz hiçbiri'], ['data-git="bildiklerim"', 'Tek tek seçeyim'], ...(WEB ? [['data-yukle', 'Yedeğim var', 'Eski Rahle\'deki ezberini getir']] : [])]));
const kur2E = () => { const s = S.sira.find(x => !S.bil.includes(x)), l = [s, 36, 67, 55].filter((x, i, a) => x && !S.bil.includes(x) && a.indexOf(x) === i); return sayfaH(ustu('Hangi sureden başlayalım?', { cik: false }), secenek([...l.map((x, i) => [`data-ilk="${x}"`, suresi(x), i ? '' : 'Kısa surelerden sırayla']), ['data-git="sureler"', 'Başka sure seç']])) };
const kurBitir = l => { const yeni = l.filter(s => !S.bil.includes(s)).flatMap(s => birim(s).map((_, k) => s + '.' + k)); yeni.forEach((k, i) => { S.bilT[k] = gun(1 + Math.round(i * 34 / Math.max(34, yeni.length))) }); S.ders = S.ders.filter(d => !l.includes(d.s)); S.bil = l; if (!S.sira.length) S.sira = VARSIRA(); secim = null };
const VARSIRA = () => [...Array.from({ length: 37 }, (_, i) => 114 - i), 67, 36, 55, 48, 49, 56, 62, 32, 18, ...Array.from({ length: 10 }, (_, i) => 77 - i), ...Array.from({ length: 66 }, (_, i) => 66 - i)];
function bildikE() { secim ||= new Set(S.kur ? S.bil : KISALAR); const l = [1, ...Array.from({ length: 113 }, (_, i) => 114 - i)]; return sayfaH(ustu('Bildiğin surelerin üstünü çiz.', { cik: S.kur, alt: 'Dokununca çizilir, yeniden dokununca silinir.' }), `<ul class="dizi sure">${l.map(n => `<li><button data-bs="${n}" aria-pressed="${secim.has(n)}"><span class="n">${n}</span><span class="m"><span class="kc">${ad(n)}</span></span><span class="ar" lang="ar">${K[n - 1].ar}</span></button></li>`).join('')}</ul>`, dug('data-secbit', `<span id="sb">${secim.size} sureyi biliyorum</span>`)) }

/* ---------- sureler ---------- */
const sHal = s => S.bil.includes(s) ? 'bil' : bitti(s) ? 'tam' : (S.yer[s] || 0) > 0 ? 'dev' : 'yok';
const sade = t => t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f'’ -]/g, '').replace(/ı/g, 'i');
const oranS = s => { const h = sHal(s); return h === 'bil' || h === 'tam' ? 1 : h === 'dev' ? Math.max(.12, S.yer[s] / parcalar(s).length) : 0 };
const sureS = n => { const x = K[n - 1], o = oranS(n), et = S.ders.some(d => d.s === n && d.i < 3) ? 'ham' : ''; return `<li><button data-git="sure/${n}"><span class="n">${n}</span><span class="m">${x.ad}<small>${x.a.length} ayet${o === 1 ? ', ezberinde' : o ? `, yüzde ${Math.round(S.yer[n] / parcalar(n).length * 100)}` : ''}</small></span><span class="ar ${o ? 'kc ' + et : ''}" lang="ar" style="--o:${o * 100}%" ${o ? 'aria-hidden="true"' : ''}>${x.ar}</span></button></li>` };
function sureListe() { const q = sade(aranan), sn = S.sira.filter(s => !S.bil.includes(s) && !bitti(s)), once = [...new Set([...sn.filter(s => S.yer[s]), ...sn])].slice(0, 3), l = K.filter(x => !q || sade(x.ad).includes(q) || String(x.n) === q || (q.length > 1 && String(x.n).startsWith(q))); return (!q && once.length ? `<h2>Sıradakiler</h2><ul class="dizi sure">${once.map(sureS).join('')}</ul><h2>Hepsi</h2>` : '') + (l.length ? `<ul class="dizi sure">${l.map(x => sureS(x.n)).join('')}</ul>` : '<p class="bos">Bu ada uyan sure yok.</p>') }
const surelerE = () => sayfaH(ustu('Hangi sureyi açayım?') + '<div class="araK"><input class="ara" id="ara" type="search" placeholder="Sure adı ya da numarası" aria-label="Sure ara" autocomplete="off"></div>', `<div id="sl">${sureListe()}</div>`);

let sayfaSure; const sayfaKur = () => { if (!sayfaSure) { sayfaSure = Array.from({ length: 605 }, () => []); K.forEach(s => s.a.forEach((a, i) => sayfaSure[a[2]].push([s.n, i + 1]))) } return sayfaSure };
const sureSayfa = s => [...new Set(K[s - 1].a.map(a => a[2]))];
const mushafH = pg => { const t = sayfaKur()[pg]; return `<div class="mus ar" lang="ar" data-kalem data-pg="${pg}">${[...new Set(t.map(q => q[0]))].map(s => { const p = t.filter(q => q[0] === s).map(q => [q[1], 0, kelimeler(...q).length - 1]), b = besH(s, p); return (p[0][0] === 1 ? `<div class="sb">سُورَةُ ${K[s - 1].ar}</div>` : '') + (b ? `<div class="sb">${b}</div>` : '') + `<p>${metin(s, p, undefined, false)}</p>` }).join('')}</div>` };
const cuz = pg => ayet(...sayfaKur()[pg].at(-1))[3];
const sureAc = s => { const P = sureSayfa(s), n = S.yer[s] || 0; return sHal(s) === 'dev' ? ayet(s, parcalar(s)[n][0][0])[2] : P[0] };
function sureE(n, pg, a) {
  n = +n; const x = K[n - 1]; if (!x) return git('sureler'); const P = sureSayfa(n); pg = +pg || sureAc(n); if (!P.includes(pg)) pg = P[0]; const i = P.indexOf(pg), h = sHal(n), t = x.a.length, benim = sayfaKur()[pg].filter(q => q[0] === n).map(q => q[1]);
  const ez = h === 'bil' || h === 'tam' ? t : h === 'dev' ? parcalar(n)[S.yer[n]][0][0] - 1 : 0, sec = benim.filter(b => ayet(n, b)[4]);
  return sayfaH(ustu(suresi(n), { orta: `${pg}. sayfa, ${cuz(pg)}. cüz`, alt: ez === t ? `${t} ayetin hepsi ezberinde.` : ez ? `${t} ayetin ${ez} tanesi ezberinde.` : `${t} ayet, ${x.mekki ? 'Mekke' : 'Medine'} dönemi.` }), mushafH(pg) + `<div class="yuva">${dinleH(n, benim[0], benim.at(-1))}</div>${sec.length ? `<p class="bos">Bu sayfada secde ayeti var: ${sec.join(', ')}.</p>` : ''}<ul class="dizi">${i < P.length - 1 ? satir(`sure/${n}/${P[i + 1]}`, 'Sonraki sayfa') : ''}${i ? satir(`sure/${n}/${P[i - 1]}`, 'Önceki sayfa') : ''}${satir('oku/' + n + '/' + pg, 'Büyük yazıyla oku')}${satir('secenek/' + n, 'Bu surenin ayarları')}</ul>`, ez === t ? '' : dug(`data-basla="${n}"`, S.sesler[n] || h === 'dev' ? 'Derse devam et' : 'Ezberlemeye başla'), 'sy');
}
const sayfaE = pg => { pg = Math.min(604, Math.max(1, +pg || 1)); const A = sayfaKur()[pg], L = [...new Set(A.map(q => q[0]))]; return sayfaH(ustu(`${pg}. sayfa`, { alt: `${cuz(pg)}. cüz` }), mushafH(pg) + `<ul class="dizi">${L.map(s => { const q = A.filter(z => z[0] === s); return satir(`sure/${s}/${pg}`, suresi(s), `${q[0][1]}-${q.at(-1)[1]}. ayetler`) }).join('')}${pg < 604 ? satir('sayfa/' + (pg + 1), 'Sonraki sayfa') : ''}${pg > 1 ? satir('sayfa/' + (pg - 1), 'Önceki sayfa') : ''}</ul>`, '', 'sy') };
function okuE(n, pg) { n = +n; if (!K[n - 1]) return git('sureler'); const P = sureSayfa(n); pg = P.includes(+pg) ? +pg : P[0]; const i = P.indexOf(pg), p = sayfaKur()[pg].filter(q => q[0] === n).map(q => [q[1], 0, kelimeler(...q).length - 1]); return sayfaH(ustu(suresi(n), { orta: `${pg}. sayfa` }), `<div class="ar tam" lang="ar" data-kalem style="font-size:${S.ayar.punto}px">${metin(n, p)}</div><div class="yuva">${dinleH(n, p[0][0], p.at(-1)[0])}</div>`, i < P.length - 1 ? dug(`data-git="oku/${n}/${P[i + 1]}"`, 'Sonraki sayfa') : '') }
function secenekE(n) { n = +n; if (!K[n - 1]) return git('sureler'); const h = sHal(n); return sayfaH(ustu(suresi(n)), `<ul class="dizi">${WEB ? `<li><button data-insur="${n}"><span class="m">Sesi telefona indir<small>İnternetsiz dinlemek için</small></span>${OK}</button></li>` : ''}${h === 'bil' ? `<li><button data-bilme="${n}"><span class="m">Bilmediklerime al<small>Baştan ezberlersin</small></span>${OK}</button></li>` : h === 'tam' ? '' : `<li><button data-bil="${n}"><span class="m">Zaten biliyorum<small>Ders çıkmaz, yalnız tekrarı gelir</small></span>${OK}</button></li>`}${h === 'dev' || h === 'tam' || S.sesler[n] ? `<li><button data-sil="${n}"><span class="m">Baştan ezberle<small>Bu surenin ders kaydı silinir</small></span>${OK}</button></li>` : ''}<li><a href="https://quran.com/tr/${n}" target="_blank" rel="noopener"><span class="m">Mealini oku<small>quran.com'da açılır</small></span>${OK}</a></li></ul>`) }

/* ---------- ders ---------- */
let ot = null, bekle = false;
const kac = (s, i, j) => parcalar(s).slice(i, j + 1).reduce((t, p) => t + kSay(p), 0);
function obek(d) { const o = []; let b = d.b; while (b < d.e) { let e = b; while (e + 1 < d.e && kac(d.s, b, e + 1) <= 42) e++; if (e + 1 < d.e && kac(d.s, e + 1, d.e - 1) <= 8) e = d.e - 1; o.push([b, e]); b = e + 1 } return o }
function adimlar(d) {
  const n = d.e - d.b, A = [{ t: 'dinle', i: d.b, j: d.e - 1 }], ez = (i, j, x = {}) => A.push({ t: 'ez', i, j, ...x }, { t: 'sor', i, j, ...x }); if (benzerler(d).length) A.push({ t: 'benzer', i: d.b, j: d.b });
  for (let i = d.b; i < d.e; i++) { A.push({ t: 'bak', i, j: i }); ez(i, i, n === 1 && !d.b ? { arz: 1 } : {}); if (i > d.b && i < d.e - 1) kac(d.s, d.b, i) <= 42 ? ez(d.b, i) : ez(i - 1, i) }
  if (n > 1) A.push({ t: 'perde', i: d.b, j: d.e - 1 }); if (d.b) ez(d.b - 1, d.b, { gecis: 1 }); if (n > 1 || d.b) for (const [i, j] of obek(d)) ez(i, j, { arz: 1 }); return A;
}
// 2. sürümün adım sırası: yarım kalmış dersin yerini bulmak ve geri dönüşte onu bozmamak için
function eskiAdim(d) { const P = dersP(d), A = [{}]; P.forEach((_, i) => { A.push({ i }, { i }); if (i) A.push({ i }); if (i > 1) A.push({ i }) }); if (d.b) A.push({ i: P.length }); A.push({ i: 99 }, { i: 99 }, { i: 99 }, { i: 99 }); return A }
const kimlik = q => [q.t, q.i, q.j, q.arz ? 1 : 0].join(':');
function dersBasla(d, tur, key) {   // tur: yeni | tekrar | gece | bil
  const k = tur === 'yeni' && S.sesler[d.s], ky = k && k.b === d.b && k.e === d.e && k, yr = S.yarim && S.yarim.g === gun() && S.yarim.tur === tur && S.yarim.d.s === d.s && S.yarim.d.b === d.b && S.yarim.d.e === d.e && S.yarim;
  const A = tur === 'yeni' ? adimlar(d) : obek(d).flatMap(([i, j]) => [{ t: 'ez', i, j, arz: 1 }, { t: 'sor', i, j, arz: 1 }]); let b = 0;
  ot = { d, tur, key, A, k: 0, yan: {}, ac: {}, ok: new Set, z: new Set };
  if (ky) { if (ky.ad) b = A.findIndex(q => kimlik(q) === ky.ad); else { const e = eskiAdim(d)[ky.k]; b = !e || e.i == null ? 0 : e.i >= d.e - d.b ? A.findIndex(q => q.t === 'perde' || q.arz) : A.findIndex(q => q.t === 'bak' && q.i === d.b + e.i) } b = Math.max(0, b); if (A[b].t === 'sor') b--; for (let i = d.b; i < d.e; i++) if (A.findIndex(q => q.t === 'sor' && q.i === i && q.j === i) < b) ot.ok.add(i) }
  if (yr) { ot.yan = { ...yr.yan }; const E = birles(dersP(d).flat()), pc = yr.pc ?? (() => { let n = 0; const H = parcalar(d.s); for (let i = d.b; i < d.e; i++) { const [a, , y] = H[i].at(-1), e = E.findIndex(z => z[0] === a && y <= z[2]); if (e < yr.ac) n++; else break } return n })(); b = Math.max(0, A.findIndex(q => q.i >= d.b + pc || q.j >= d.b + pc)); for (let i = d.b; i < d.b + pc; i++) ot.ok.add(i) }
  ot.k = b; ot.bas = b; ot.son = null; uyanik(); git('ders/' + b);
  if (WEB && tur === 'yeni') (async () => { for (const a of new Set(dersP(d).flat().map(q => q[0]))) await sesIndir(sesU(d.s, a)) })().catch(() => { });   // dersin sesi baştan insin, yolda internet kesilse de çalsın
}
function otKaydet() {
  const { d, tur, A, k } = ot, q = A[k]; if (ot.gecici || !q) return;
  if (tur === 'yeni') { const e = eskiAdim(d), i = q.arz || q.t === 'perde' ? 99 : q.i - d.b; S.sesler[d.s] = { b: d.b, e: d.e, k: q.t === 'dinle' || q.t === 'benzer' ? 0 : Math.max(0, e.findIndex(x => x.i === Math.max(0, i))), c: 0, ad: kimlik(q.yine ? { ...q, t: 'bak' } : q) }; if (A.findIndex(x => kimlik(x) === S.sesler[d.s].ad) < 0) S.sesler[d.s].ad = kimlik(A.find(x => x.t === 'bak' && x.i === q.i) || A[0]) }
  else if (tur !== 'calis') { const pc = q.i - d.b, E = birles(dersP(d).flat()), l = pc && parcalar(d.s)[q.i - 1].at(-1); S.yarim = k || Object.keys(ot.yan).length ? { d: { ...d }, tur, key: ot.key, g: gun(), pc, ac: l ? E.filter(z => z[0] < l[0] || (z[0] === l[0] && z[2] <= l[2])).length : 0, ip: 0, yan: { ...ot.yan } } : null } kaydet();
}
const dersKalem = k => { if (!ot) return 0; const [s, a, i] = k.split(':').map(Number); if (s !== ot.d.s || ot.z.has(k) || ot.yan[k]) return 0; const H = parcalar(s); for (const n of ot.ok) if (H[n]?.some(([b, x, y]) => b === a && i >= x && i <= y)) return 1; const n = H.findIndex(p => p.some(([b, x, y]) => b === a && i >= x && i <= y)); return n < ot.d.b || n >= ot.d.e ? ezberDurum()(k) ? 1 : 0 : 0 };
const neyi = q => {
  const { d } = ot, H = parcalar(d.s), x = H[q.i], y = H[q.j], a = x[0][0], b = y.at(-1)[0], bolum = (p, i) => { const [c, u, v] = p.length === 1 ? p[0] : [0]; if (!c || (u === 0 && v === kelimeler(d.s, c).length - 1)) return 0; return H.slice(0, i + 1).filter(z => z.length === 1 && z[0][0] === c).length };
  if (q.i === d.b && q.j === d.e - 1 && (q.i !== q.j || ot.tur !== 'yeni')) return bitmis(d) ? 'Surenin tamamını' : ot.tur === 'yeni' ? 'Dersin tamamını' : a === b ? `${a}. ayeti` : `${a}-${b}. ayetleri`;
  if (q.gecis) return 'Önceki dersin sonunu bu dersin başına bağlayıp'; const m = bolum(x, q.i), n = bolum(y, q.j); if (q.i === q.j) return m ? `${a}. ayetin ${m}. bölümünü` : a === b ? `${a}. ayeti` : `${a}-${b}. ayetleri`;
  if (a === b) return m === 1 && !H[q.j + 1]?.some(z => z[0] === a) ? `${a}. ayetin tamamını` : `${a}. ayetin ${m}-${n}. bölümlerini`; return b - a === 1 ? `${a} ve ${b}. ayeti birlikte` : `${a}-${b}. ayetleri birlikte`;
};
const buyuk = t => t[0].toLocaleUpperCase('tr') + t.slice(1), kucuk = t => t[0].toLocaleLowerCase('tr') + t.slice(1);
function benzerler(d) {
  const g = [], gr = new Set; for (const p of dersP(d)) for (const [a] of p) if (!gr.has(a)) { gr.add(a); for (const b of B[d.s + ':' + a] || []) if (!(b[0] === d.s && Math.abs(b[1] - a) < 3)) { g.push([a, b]); break } }
  return g.sort((x, y) => y[1][4] - x[1][4]).slice(0, 2);
}
function benzerH(d) {
  const kes = (s, a, i, l) => { const w = kelimeler(s, a), x = Math.max(0, i - 3), y = Math.min(w.length, i + l + 4); return (x ? '… ' : '') + w.slice(x, i).join(' ') + ' <mark>' + w.slice(i, i + l).join(' ') + '</mark> ' + w.slice(i + l, y).join(' ') + (y < w.length ? ' …' : '') };
  return benzerler(d).map(([a, q]) => `<div class="bnz">${[[d.s, a, q[2]], [q[0], q[1], q[3]]].map(([s, b, i]) => `<p class="k">${ad(s)} ${b}. ayet</p><p class="ar" lang="ar">${kes(s, b, i, q[4])}</p>`).join('')}</div>`).join('');
}
function dersE(k) {
  if (!ot || ot.son) return git(ot?.son ? 'bitti' : ''); const { d, A, tur } = ot, q = A[k = Math.max(0, +k || 0)]; if (!q) return git(''); if (k !== ot.k) { ot.k = k; otKaydet() }
  const s = d.s, H = parcalar(s), p = birles(H.slice(q.i, q.j + 1).flat()), n = S.ayar.oku, yeni = tur === 'yeni' || tur === 'calis', ac = ot.ac[k] ||= new Set, once = q.t === 'sor' || q.t === 'yer' ? ot.ac[A.slice(0, k).findLastIndex(x => x.t === 'ez')] || new Set : ac; let h, alt = '', i = '', b, yuva = '';
  const kn = (x, w) => q.t === 'ez' ? (ac.has(x) ? 'z' : 'g') : q.t === 'perde' ? (w && !ac.has(x) ? 'g' : '') : q.t === 'yer' ? (ot.yer.has(x) ? 'z' : '') : (once.has(x) || (q.t === 'bak' && ot.z.has(x)) ? 'z' : '');
  if (q.t === 'dinle') { const sc = [...new Set(p.filter(z => ayet(s, z[0])[4]).map(z => z[0]))]; h = Z[s] ? 'Önce kâriyi dinle, sonra bakarak oku.' : `${neyi({ ...q })} bakarak oku.`; if (sc.length) alt = `${sc.join(', ')}. ayet secde ayeti.`; yuva = dinleH(s, p[0][0], p.at(-1)[0]); b = dug('data-ileri', 'Okudum') }
  else if (q.t === 'benzer') { h = 'Buna benzeyen bir yer var, karıştırma.'; i = benzerH(d); b = dug('data-ileri', 'Gördüm') }
  else if (q.t === 'bak') { h = q.yine ? `${neyi(q)} bakarak ${n > 1 ? 'iki kez' : 'bir kez'} daha oku.` : `${neyi(q)} ${kez(n)} oku.`; yuva = dinleH(s, p[0][0], p.at(-1)[0]); b = dug('data-ileri', 'Okudum') }
  else if (q.t === 'perde') { h = `${neyi(q)} oku. Yalnız ayet başları açık.`; yuva = '<p>Takılırsan kelimeye dokun, açılır.</p>'; b = dug('data-ileri', 'Okudum') }
  else if (q.t === 'ez') { const c = yeni && !q.arz && q.i === q.j && !q.yine ? kez(n) + ' ' : ''; h = q.gecis ? 'Önceki dersin sonundan bu derse geçerek oku.' : yeni ? `Şimdi ${kucuk(neyi(q))} bakmadan ${c}oku.` : `${neyi(q)} bakmadan oku.`; yuva = S.ayar.kayit && q.arz ? `<button class="dinle" data-ses>${V('<circle cx="12" cy="12" r="6"/>')}<span>Sesimi kaydet</span></button>` : '<p>Takılırsan kelimeye dokun, açılır.</p>'; b = dug('data-ileri', 'Bitirdim, kontrol et') }
  else if (q.t === 'sor') { h = 'Doğru okudun mu?'; yuva = S.ayar.kayit && sesUrl ? `<audio controls src="${sesUrl}"></audio>` : dinleH(s, p[0][0], p.at(-1)[0]); b = '<button class="d iki" data-hayir>Takıldım</button><button class="d" data-evet>Evet</button>' }
  else { h = 'Takıldığın kelimelere dokun.'; b = dug(`data-yertamam ${ot.yer.size ? '' : 'disabled'}`, ot.yer.size ? 'Devam' : 'Önce kelimeyi seç') }
  const top = A.length, il = `<div class="iler" role="img" aria-label="${top} adımın ${k + 1}. adımı"><i style="width:${(k + 1) / top * 100}%"></i></div>`;
  return `<div class="e drs"><header class="ust"><div class="nav"><button data-geri>${GERI}Geri</button><span class="orta">${ad(s)}, ${{ yeni: 'yeni ders', calis: 'pekiştirme', gece: 'gece okuyuşu' }[tur] || 'tekrar'}</span><button class="cik" data-git="">Çık</button></div><h1>${h}</h1>${alt ? `<p>${alt}</p>` : ''}${il}</header><div class="sah">${i || `<div class="met ar" lang="ar" data-kalem="ders">${metin(s, p, kn, !(q.gecis))}</div>`}${yuva ? `<div class="yuva">${yuva}</div>` : ''}</div><div class="alt ${q.t === 'sor' ? 'cift' : ''}">${b}</div></div>`;
}
const say3 = d => Math.max(3, Math.round(dersKel(d) / 130 * 3));
function evet() {
  const { A, k } = ot, q = A[k]; if (bekle || q.t !== 'sor') return; if (q.ek) { A.splice(k + 1, q.ek); q.ek = 0; for (const x of q.kz || []) { ot.z.delete(x); delete ot.yan[x] } }
  const e = A.slice(0, k).findLastIndex(x => x.t === 'ez'); if (q.arz) { for (const x of q.kn || []) delete ot.yan[x]; q.kn = [...ot.ac[e] || []]; for (const x of q.kn) ot.yan[x] = 1 } else for (const x of ot.ac[e] || []) ot.z.add(x);
  if (!q.arz && !(ot.ac[e] || []).size) for (const [a, x, y] of birles(parcalar(ot.d.s).slice(q.i, q.j + 1).flat())) for (let i = x; i <= y; i++) ot.z.delete(`${ot.d.s}:${a}:${i}`);
  for (let i = q.i; i <= q.j; i++) if (i >= ot.d.b) ot.ok.add(i); sesSil(); const m = $('.met'), t = m && !AZ ? kalemle(m, dersKalem, true) : 0; bekle = true; setTimeout(() => { bekle = false; if (ot && ot.k === k && yol.startsWith('ders')) ilerle() }, t ? t + 420 : 0);
}
function ilerle() { sesDur(); if (ot.k + 1 >= ot.A.length) return bitir(); git('ders/' + (ot.k + 1)) }
function hayir() { const { A, k } = ot, q = A[k]; if (bekle) return; if (q.ek) { A.splice(k + 1, q.ek); q.ek = 0 } const e = A.slice(0, k).findLastIndex(x => x.t === 'ez'); ot.yer = new Set(ot.ac[e] || []); A.splice(k + 1, 0, { ...q, t: 'yer', kn: 0, kz: 0 }); q.ek = 1; ilerle() }
function yerTamam() {   // takıldığı kelimeler belli: derste parça yeniden çalışılır, tekrarda yazılıp geçilir
  const { A, k } = ot, q = A[k], o = A[k - 1]; for (const x of o.kz || []) { ot.z.delete(x); if (!ot.yer.has(x)) delete ot.yan[x] } o.kz = [...ot.yer]; for (const x of ot.yer) q.arz ? ot.yan[x] = 1 : ot.z.add(x);
  if (!q.arz) { if (o.ek > 1) A.splice(k + 1, o.ek - 1); A.splice(k + 1, 0, { t: 'bak', i: q.i, j: q.j, yine: 1, gecis: q.gecis }, { t: 'ez', i: q.i, j: q.j, yine: 1, gecis: q.gecis }, { t: 'sor', i: q.i, j: q.j, yine: 1, gecis: q.gecis }); o.ek = 4 } else for (let i = q.i; i <= q.j; i++) if (i >= ot.d.b) ot.ok.add(i); ilerle();
}
const calisma = (d, yan) => { const H = parcalar(d.s), A = []; for (let i = d.b; i < d.e; i++) if (H[i].some(([a, x, y]) => Object.keys(yan).some(k => { const [, b, w] = k.split(':').map(Number); return b === a && w >= x && w <= y }))) { A.push({ t: 'bak', i, j: i }, { t: 'ez', i, j: i }, { t: 'sor', i, j: i }); if (i > d.b) A.push({ t: 'ez', i: i - 1, j: i }, { t: 'sor', i: i - 1, j: i }) } return A };
function bitir() {
  const { d, tur, key } = ot, n = Object.keys(ot.yan).length, sinir = say3(d); let m, a = []; ot.eski = JSON.stringify(S);
  if (tur === 'calis') { ot.son = { n: 0, m: 'Takıldığın yerleri çalıştın.', a: ['Bir sonraki tekrarda yeniden sorulacak.'] }; return git('bitti') }
  const isle = () => { for (const k in ot.yan) S.zayif[k] = Math.min(5, (S.zayif[k] || 0) + 1); for (const [a, x, y] of birles(dersP(d).flat())) for (let i = x; i <= y; i++) { const k = d.s + ':' + a + ':' + i; if (!ot.yan[k] && S.zayif[k] && --S.zayif[k] <= 0) delete S.zayif[k] } };
  S.yarim = null; const yaz = f => f === 1 ? 'Yarın yeniden gelecek.' : `${f} gün sonra yeniden gelecek.`;
  if (tur === 'yeni') {
    if (n >= sinir) { isle(); ot.son = { n, m: 'Bu ders biraz daha pekişsin.', a: [`${n} kelimede takıldın. O parçaları yeniden çalışalım.`], tekrar: 1 }; kaydet(); return git('bitti') }
    isle(); S.ders.push({ s: d.s, b: d.b, e: d.e, i: 0, due: gun(), yeni: gun(), son: Date.now() }); S.yer[d.s] = Math.max(S.yer[d.s] || 0, d.e); delete S.sesler[d.s]; logla('y'); m = bitti(d.s) ? `${suresi(d.s)} ezberinde.` : `${aralik(d).replace(/ayetler$/, 'ayetler').replace(/^./, c => c)} ezberinde.`; a = ['Bugün namazlarında oku.', 'Yatmadan önce bir kez daha oku.', 'Yarın yeniden gelecek.'];
  } else {
    isle(); m = n ? 'Tekrar tamam.' : 'Hiç takılmadın.';
    if (tur === 'bil') { const f = n >= sinir ? 1 : n ? 7 : 35; S.bilT[key] = gun(f); logla('t'); a = [yaz(f)] }
    else { const t = S.ders.find(x => x.s === d.s && x.b === d.b && x.e === d.e); if (t) { if (t.i === 0 && t.yeni < gun()) t.i = 1; if (n >= sinir) { t.i = 1; t.due = gun(1) } else if (n) { t.i = Math.max(1, t.i); t.due = gun(1) } else { t.i = Math.min(5, t.i + 1); t.due = gun(ARA[t.i]) } t.son = Date.now(); a = [yaz(gunFark(t.due))]; birlestir() } if (tur !== 'gece') logla('t') }
    if (n) a.unshift(`${n} kelimede takıldın. Kalem oraları boş bıraktı.`);
  }
  const eski = gun(-400); for (const g in S.log) if (g < eski) delete S.log[g]; kaydet(); ot.son = { n, m, a, geri: 1 }; git('bitti');
}
let canliBitti = false;
function bittiE() {
  if (!ot?.son) return git(''); const { son: r, d } = ot, p = birles(dersP(d).flat()), kisa = kSay(p) <= 45 ? p : ilkSoz(d), q = gunPlan().o[0], bz = r.n && benzerler(d).length; ezberDurum();
  const ilk = r.tekrar ? dug('data-pekis', 'Takıldığım parçaları çalış') : r.n ? dug('data-pekis', 'Takıldığın yerleri çalış') : q ? dug(`data-is="${q.is}"`, q.m ? 'Sonraki: ' + q.m : 'Devam et') : dug('data-git=""', 'Bitir');
  return sayfaH(ustu(r.m, { orta: ad(d.s), geri: !!r.geri }), `<div class="ar tam" lang="ar" id="bt" style="font-size:${Math.min(S.ayar.punto, kSay(kisa) > 25 ? 28 : 34)}px">${metin(d.s, kisa)}</div><ul class="dizi soz">${r.a.map(x => `<li>${x}</li>`).join('')}</ul>${bz || (r.n && q) ? `<ul class="dizi">${bz ? satir('benzer', 'Benzer ayete bak', 'Karıştırmış olabilirsin') : ''}${r.n && !r.tekrar && q ? `<li><button data-is="${q.is}"><span class="m">Çalışmadan devam et<small>${q.m || ''}</small></span>${OK}</button></li>` : ''}</ul>` : ''}`, ilk);
}
const benzerE = () => ot ? sayfaH(ustu('Bu iki yeri karıştırma.'), benzerH(ot.d)) : git('');

/* ---------- diğer ---------- */
const digerE = () => { const z = Object.keys(S.zayif).length; return sayfaH(ustu('Başka ne lazım?'), `<ul class="dizi">${satir('harita', 'Ezber haritası', 'Mushafın ne kadarı çizildi')}${satir('takildiklarim', 'Takıldığın kelimeler', z ? z + ' kelime' : 'Şu an yok')}${satir('gunler', 'Önündeki günler', 'Hangi gün kaç tekrar var')}${satir('sinav', 'Sınav', 'Ezberindeki ayetlerden on soru')}${satir('tecvid', 'Tecvid rehberi')}${satir('ayarlar', 'Ayarlar')}${satir('yedek', 'Kayıt ve yedek')}${satir('usul', 'Çalışma usulü ve kaynaklar')}</ul>`) };
function haritaE() {
  sayfaKur(); const f = ezberDurum(), say = Array(31).fill(0); let h = '', top = 0; const G = 15, Y = 21;
  for (let p = 1; p <= 604; p++) { const c = cuz(p), r = say[c]++; let k = 0, n = 0; for (const [s, a] of sayfaSure[p]) { const w = kelimeler(s, a).length; k += w; for (let i = 0; i < w; i++) if (f(`${s}:${a}:${i}`)) n++ } const o = n / k; top += o; const x = 324 - (r + 1) * G, y = (c - 1) * Y; h += `<g data-git="sayfa/${p}"><rect x="${x}" y="${y}" width="${G}" height="${Y}" fill="transparent"/><rect class="hs" x="${x + 1.2}" y="${y + 2}" width="${G - 2.4}" height="${Y - 4}" rx="1.500"/>${o ? `<rect class="hd" x="${x + 1.2}" y="${y + 2}" width="${G - 2.4}" height="${Math.max(3, (Y - 4) * o)}" rx="1.500"/>` : ''}</g>` }
  for (let c = 1; c <= 30; c++) h += `<text x="350" y="${(c - 1) * Y + 15}" text-anchor="end">${c}</text>`;
  const g = top < 10 ? vrg(+top.toFixed(1)) : Math.round(top); return sayfaH(ustu(`${g} sayfa ezberinde.`, { orta: 'Ezber haritası', alt: 'Her satır bir cüz, her kutu bir sayfa. Dokun, sayfa açılsın.' }), `<svg class="harita" viewBox="-37 0 389 ${30 * Y}" role="img" aria-label="604 sayfanın ${g} sayfası ezberinde">${h}</svg>`);
}
function takilE() { const L = Object.entries(S.zayif).sort((a, b) => b[1] - a[1]); return sayfaH(ustu(L.length ? `${L.length} kelimede takılıyorsun.` : 'Takıldığın kelime yok.', { orta: 'Takıldığın kelimeler', alt: L.length ? 'Tekrarda temiz okudukça buradan silinir.' : 'Tekrarda takıldıkların burada toplanır.' }), `<ul class="dizi sure">${L.slice(0, 60).map(([k]) => { const [s, a, i] = k.split(':').map(Number); return `<li><button data-git="sure/${s}/${ayet(s, a)[2]}/${a}"><span class="m">${ad(s)}<small>${a}. ayet</small></span><span class="ar" lang="ar">${kelimeler(s, a).slice(Math.max(0, i - 1), i + 2).map((w, j) => (i ? j === 1 : j === 0) ? `<u>${w}</u>` : w).join(' ')}</span></button></li>` }).join('')}</ul>`) }
function gunlerE() { const T = [...S.ders.map(d => d.due), ...S.bil.flatMap(s => birim(s).map((_, k) => S.bilT[s + '.' + k] || gun()))]; let art = 0; const L = Array.from({ length: 14 }, (_, i) => { const u = gun(i), v = T.filter(d => i ? d === u : d <= u).length + art, h = Math.max(0, S.ayar.tekrar - (i ? 0 : bugunT())), n = Math.min(v, h); art = v - n; return [i ? i === 1 ? 'Yarın' : new Date(u + 'T12:00').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Bugün', n] }), mx = Math.max(1, ...L.map(x => x[1])); return sayfaH(ustu('Önündeki iki hafta', { alt: `Bir günde en çok ${S.ayar.tekrar} tekrar gelir, fazlası sonraki güne geçer.` }), `<ul class="dizi gunl">${L.map(([g, n]) => `<li><span class="m">${g}</span><i style="width:${n / mx * 84}px"></i><b>${n || ''}</b></li>`).join('')}</ul>`) }

/* sınav */
let sv = null, svTur = 'devam';
function havuz() { const h = []; for (const s of S.bil) K[s - 1].a.forEach((_, i) => h.push([s, i + 1])); for (const d of S.ders) for (const p of dersP(d)) for (const q of p) h.push([d.s, q[0]]); const g = new Set; return h.filter(q => !g.has(q + '') && g.add(q + '')) }
const ras = n => Math.floor(Math.random() * n), karis = a => { for (let i = a.length - 1; i > 0; i--) { const j = ras(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };
const yalin = w => w.replace(/[^\u0621-\u064a\u06cc]/g, '');
const ayYal = {}, ayniAy = (z, s, a) => { ayYal[z] ||= new Set(K[z - 1].a.map(x => yalin(x[0]))); return ayYal[z].has(yalin(ayet(s, a)[0])) };
function soru() {
  const H = havuz(), zayifA = new Set(Object.keys(S.zayif).map(k => k.split(':', 2).join(':'))); let h = H; if (svTur === 'devam') h = H.filter(([s, a]) => H.some(z => z[0] === s && z[1] === a + 1)); if (svTur === 'bosluk') h = H.filter(([s, a]) => kelimeler(s, a).length >= 4);
  if (!h.length) return null; const zy = h.filter(([s, a]) => zayifA.has(s + ':' + a)); let q; for (let i = 0; i < 12; i++) { q = zy.length && Math.random() < .4 ? zy[ras(zy.length)] : h[ras(h.length)]; if (!sv.gor.has(q + '')) break } sv.gor.add(q + ''); const [s, a] = q, w = kelimeler(s, a);
  if (svTur === 'bosluk') { const i = 1 + ras(w.length - 1), d = w[i], c = new Set, g = new Set([yalin(d)]); let n = 0; while (c.size < 3 && n++ < 400) { const z = h[ras(h.length)], y = kelimeler(...z), x = y[ras(y.length)]; if (!g.has(yalin(x)) && Math.abs(x.length - d.length) < 6) { g.add(yalin(x)); c.add(x) } } return { s, a, i, d, c: karis([d, ...c]) } }
  if (svTur === 'kural') { const l = tecvidOf(s, a).filter(o => o.k !== 'semsi'); if (!l.length) return sv.dn > 20 ? null : (sv.dn = (sv.dn || 0) + 1, soru()); sv.dn = 0; const o = l[ras(l.length)], var_ = new Set(l.filter(x => x.w === o.w).map(x => x.k)), d = karis(AD.filter(k => k !== 'semsi' && !var_.has(k))).slice(0, 3); return { s, a, i: o.w, d: o.k, c: karis([o.k, ...d]) } }
  if (svTur === 'sure') { const o = [...new Set(H.map(z => z[0]))].filter(z => z !== s && !(B[s + ':' + a] || []).some(b => b[0] === z) && !ayniAy(z, s, a)); while (o.length < 3) { const z = 78 + ras(37); if (z !== s && !o.includes(z) && !ayniAy(z, s, a)) o.push(z) } return { s, a, c: karis([s, ...karis(o).slice(0, 3)]) } }
  return { s, a };
}

const SVT = { devam: ['Devamını getir', 'Ayeti gör, sıradakini oku'], bosluk: ['Eksik kelime', 'Boş yere gelen kelimeyi seç'], sure: ['Hangi sure', 'Ayetin suresini bul'], kural: ['Hangi tecvid', 'İşaretli kelimedeki kuralı bul'] };
const svSonra = d => { if (d) sv.d++; else if (svTur !== 'kural') { const k = sv.q.s + ':' + (sv.q.a + (svTur === 'devam' ? 1 : 0)) + ':' + (sv.q.i || 0); S.zayif[k] = Math.min(5, (S.zayif[k] || 0) + 1); kaydet() } };
function sinavE(t) {
  if (!t) { sv = null; const H = havuz(); return H.length < 3 ? sayfaH(ustu('Sınav için önce birkaç ayet ezberle.'), '') : sayfaH(ustu('Hangi sınavı yapalım?', { alt: `Sorular ezberindeki ${H.length} ayetten gelir.` }), `<ul class="dizi">${Object.entries(SVT).map(([k, v]) => satir('sinav/' + k, ...v)).join('')}</ul>`) }
  if (!SVT[t]) return git('sinav'); if (!sv || svTur !== t) { svTur = t; sv = { no: 1, d: 0, gor: new Set }; sv.q = soru() }
  if (sv.no > 10 || !sv.q) return sayfaH(ustu(sv.no === 1 ? 'Bu sınav için yeterli ayet yok.' : `${sv.no - 1} sorunun ${sv.d} tanesini bildin.`, { alt: sv.no > 1 ? (sv.d >= sv.no - 2 ? 'Ezberin sağlam.' : svTur === 'kural' ? '' : 'Bilemediklerin takıldığın kelimelere eklendi.') : '' }), '', sv.no > 1 ? dug('data-svbas', 'Bir daha') : dug('data-git="sinav"', 'Başka sınav seç'));
  const q = sv.q, w = kelimeler(q.s, q.a), tum = [[q.a, 0, w.length - 1]], u = { orta: `${sv.no}. soru, 10 soruda` }; let h, g, b = '';
  if (svTur === 'devam') { h = sv.ac ? 'Doğru okudun mu?' : 'Sıradaki ayeti ezberden oku.'; g = `<div class="ar tam sv" lang="ar">${metin(q.s, sv.ac ? [[q.a + 1, 0, kelimeler(q.s, q.a + 1).length - 1]] : tum, undefined, false)}</div>`; b = sv.ac ? '<button class="d iki" data-svy="0">Bilemedim</button><button class="d" data-svy="1">Evet</button>' : dug('data-svac', 'Okudum, kontrol et') }
  else { h = { bosluk: 'Boş yere hangi kelime gelir?', sure: 'Bu ayet hangi surede?', kural: 'Çizili kelimede hangi kural var?' }[svTur]; g = `<div class="ar tam sv" lang="ar" ${svTur === 'kural' && sv.sec == null ? 'data-renksiz' : ''}>${metin(q.s, tum, (_, i) => i !== q.i ? '' : svTur === 'bosluk' && sv.sec == null ? 'g' : svTur === 'kural' ? 'im' : '', false)}</div><ul class="dizi sik">${q.c.map((c, i) => { const dg = svTur === 'sure' ? c === q.s : c === q.d; return `<li class="${sv.sec == null ? '' : dg ? 'dg' : i === sv.sec ? 'yn' : ''}"><button data-sik="${i}" ${sv.sec == null ? '' : 'disabled'}><span class="m ${svTur === 'bosluk' ? 'ar' : ''}">${svTur === 'sure' ? ad(c) : svTur === 'kural' ? KURAL[c].ad : c}${sv.sec != null && dg ? '<small>Doğru cevap</small>' : ''}</span></button></li>` }).join('')}</ul>`; if (sv.sec != null) { b = dug('data-svs', 'Sonraki soru'); u.alt = `${ad(q.s)}, ${q.a}. ayet` } }
  return sayfaH(ustu(h, u), g, b, svTur === 'devam' && sv.ac ? 'cf' : '');
}

/* tecvid */
const orn = {}; function ornek(k) {
  if (orn[k]) return orn[k]; const sr = [...new Set([...S.sira.slice(0, 3), ...S.bil, 78, 67, 36, 2, 7, 20])];
  for (const s of sr) for (let a = 1; a <= K[s - 1].a.length; a++) { const l = tecvidOf(s, a), o = l.find(o => o.k === k); if (o) { const w = kelimeler(s, a), iki = (k === 'munfasil' || k === 'gunneli' || k === 'gunnesiz' || k === 'dudak' || (/ihfa|iklab/.test(k) && o.e === w[o.w].length)) && w[o.w + 1]; if (kelimeler(s, a)[o.w].length < 14) return orn[k] = [s, a, o.w, iki ? o.w + 1 : o.w] } } return [1, 1, 0, 0];
}

const tecvidE = b => {
  if (b === 'duraklar') return sayfaH(ustu('Durak işaretleri', { alt: 'Kelimenin üstündeki küçük harfler nerede durulacağını söyler.' }), `<ul class="dizi isr">${ISARET.slice(0, 11).map(q => `<li><span class="ar" lang="ar">${q[3]}</span><span class="m">${q[1]}<small>${q[2]}</small></span></li>`).join('')}</ul>`);
  if (b === 'ozel') return sayfaH(ustu('Özel okunan yerler', { alt: 'Yazıldığından farklı okunan birkaç kelime.' }), OZEL.map(q => `<div class="kr"><b>${q[0]}</b><p>${ar(q[1])}</p><p class="bagl">${q[2].map(([s, a]) => `<button data-git="sure/${s}/${ayet(s, a)[2]}/${a}">${ad(s)} ${a}</button>`).join('')}</p></div>`).join('') + [KISA, UZUN].map(q => `<div class="kr"><b>${q[1]}</b><p>${ar(q[2])}</p></div>`).join(''));
  if (b === 'renkler') return sayfaH(ustu('Renkler ne anlatıyor?', { alt: 'Dokununca kuralın tamamı açılır.' }), GRUP.map(([c, t]) => `<h2><i style="background:var(--${c})"></i>${t}</h2><ul class="dizi sure">${TK.filter(k => KUME[k] === c).map(k => { const [s, a, x, y] = ornek(k); return `<li><button data-kural="${k}"><span class="m">${KURAL[k].ad}<small>${KURAL[k].e ? String(KURAL[k].e).replace('.', ',') + ' elif' : ''}</small></span><span class="ar" lang="ar">${Array.from({ length: y - x + 1 }, (_, i) => `<span class="w" data-k="${s}:${a}:${x + i}" data-pasif>${kelimeler(s, a)[x + i]}</span>`).join(' ')}</span></button></li>` }).join('')}</ul>`).join('') + `<h2>Renksiz kurallar</h2>${[['Râ harfi', 'Üstün ve ötreliyken kalın, esreliyken ince okunur. Sakin râ önceki harekeye bakar.'], ['Lafzatullah', 'Öncesi üstün veya ötreyse kalın, esreyse ince okunur.'], ['Medd-i tabii', 'Sebebi olmayan med harfi 1 elif uzar.'], ['İzhar', 'Sakin nun veya tenvinden sonra ء ه ع ح غ خ gelirse nun açık okunur, tutulmaz.']].map(([x, y]) => `<div class="kr"><b>${x}</b><p>${ar(y)}</p></div>`).join('')}`);
  return sayfaH(ustu('Tecvidde neye bakalım?', { alt: 'Okurken bir kelimeye dokununca kuralı orada da açılır.' }), `<ul class="dizi">${satir('tecvid/renkler', 'Renkler', 'Uzatma, tutma ve titretme')}${satir('tecvid/duraklar', 'Durak işaretleri', 'Nerede durulur, nerede geçilir')}${satir('tecvid/ozel', 'Özel okunan yerler', 'Sekte, imale, işmam ve diğerleri')}</ul>`);
};
const usulE = () => sayfaH(ustu('Çalışma usulü ve kaynaklar'), USUL.map(u => `<div class="kr"><b>${u[0]}</b><p>${u[1]}</p><p><a href="${u[2][1]}" target="_blank" rel="noopener">${u[2][0]}</a></p></div>`).join('') + `<div class="kr"><b>Metin, sayfa ve hat</b><p>Kur'an metni, imlası, durak işaretleri, sayfa ve cüz yerleri Diyanet İşleri Başkanlığı'nın bilgisayar hatlı mushafındandır ve değiştirilmeden kullanılır. Yazı, SIL'in Scheherazade New hattıdır.</p><p><a href="https://github.com/alperenugus/Kuran" target="_blank" rel="noopener">Diyanet mushaf metni, alperenugus/Kuran, CC BY 4.0</a></p></div><div class="kr"><b>Tecvid renkleri</b><p>Kurallar harf harf hesaplandı. Uzatma yerleri baskıdaki 5.095 med işaretinin hepsiyle aynı çıktı. Hesap için Tanzil metni kullanıldı.</p><p><a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Quran Text (Simple, Version 1.1), Copyright © 2007-2024 Tanzil Project, CC BY 3.0</a></p></div><div class="kr"><b>Kâri</b><p>Mahmud Halil el-Husarî'nin muallim okuyuşudur, Hafs rivayetidir. 58 surenin sesi uygulamanın içindedir, diğerleri quran.com'da açılır.</p></div>`.replace(/<p>Mahmud Halil.*?<\/p>/, m => WEB ? '<p>Mahmud Halil el-Husarî\'nin tertil okuyuşudur, Hafs rivayetidir. 114 surenin sesi Islamic Network arşivinden gelir. Dinlediğin ayet telefonunda kalır ve internetsiz de çalar.</p><p><a href="https://alquran.cloud/cdn" target="_blank" rel="noopener">Al Quran Cloud, Islamic Network ses arşivi</a></p>' : m));

/* ayarlar ve kayıt */
const sw = (k, t, a) => `<li><span class="m">${t}<small>${a}</small></span><button class="sw" role="switch" aria-label="${t}" aria-checked="${!!S.ayar[k]}" data-sw="${k}"></button></li>`;
const sy = (k, t, a, v = S.ayar[k]) => `<li><span class="m">${t}<small>${a}</small></span><span class="say"><button data-say="${k}:-1" aria-label="${t} azalt">−</button><b>${v}</b><button data-say="${k}:1" aria-label="${t} artır">+</button></span></li>`;
const vrg = x => String(x).replace('.', ',');
const ayarE = () => sayfaH(ustu('Ayarlar'), `<ul class="dizi ay">${sy('satir', 'Ders uzunluğu', 'Mushaf satırı')}${sy('gunluk', 'Günlük yeni ders', 'Bir günde')}${sy('tekrar', 'Günlük tekrar', 'Bir günde en çok')}${sy('oku', 'Okuma sayısı', 'Her parçada')}${sy('punto', 'Yazı boyu', 'Ders ve büyük yazı')}${sw('tecvid', 'Tecvid renkleri', 'Kuralları renkle göster')}${sy('hiz', 'Kâri hızı', 'Bir normal hız', vrg(S.ayar.hiz))}${sw('payli', 'Kâriden sonra sıra bende', 'Her ayetten sonra tekrar payı bırakır')}${sw('kayit', 'Sesimi kaydet', 'Ezberden okurken kayıt düğmesi çıkar')}${sy('elif', 'Bir elif', 'Elif sayacı, saniye', vrg(S.ayar.elif / 1000))}</ul><ul class="dizi">${satir('bildiklerim', 'Bildiğim sureler', S.bil.length + ' sure')}</ul>`);
const SINIR = { satir: [3, 15, 1], gunluk: [1, 5, 1], tekrar: [2, 30, 1], oku: [1, 10, 1], punto: [26, 54, 2], elif: [400, 1200, 100], hiz: [.75, 1.5, .25] };
const gunOnce = t => Math.max(0, -gunFark(t)), ytYazi = () => S.yt ? `Son yedek ${gunOnce(S.yt) ? gunOnce(S.yt) + ' gün önce' : 'bugün'}` : 'Henüz yedek almadın';
const yedekGerek = () => { if (!WEB || !S.ders.length) return false; const t = S.yt || S.ders.reduce((x, d) => d.yeni < x ? d.yeni : x, gun()); return gunOnce(t) >= (S.yt ? 7 : 2) };
const yedekMetni = () => JSON.stringify(S), yedekAlindi = () => { S.yt = gun(); kaydet() };
async function yedekPaylas() {
  const ad = `Rahle-yedek-${gun()}.txt`; let f = null; try { f = new File([yedekMetni()], ad, { type: 'text/plain' }) } catch { }
  if (f && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); yedekAlindi(); ciz() } catch (e) { if (e?.name !== 'AbortError') yedekPencere() } return } yedekPencere();
}
const yedekPencere = () => pencere('Yedek al', `<p>${WEB ? 'Dosyayı indir ya da metni kopyalayıp notlarına yapıştır.' : 'Bu metni kopyalayıp notlarına yapıştır.'}</p><textarea id="yd" readonly rows="5">${yedekMetni().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea><button class="d tek" data-kopya>Kopyala</button>${WEB ? '<button class="d iki tek" data-indiry>Dosya olarak indir</button>' : ''}`);
const yuklePencere = () => pencere('Yedekten geri yükle', `<p>${WEB ? 'Yedeğini kopyaladıysan yapıştır, dosyaysa seç.' : 'Aldığın yedek metnini yapıştır.'}</p>${WEB ? '<button class="d tek" data-panodan>Panodan yapıştır</button><button class="d iki tek" data-dosya>Dosyadan seç</button><input id="yf" type="file" accept=".txt,.json,text/plain,application/json" hidden>' : ''}<textarea id="yd" rows="${WEB ? 2 : 5}" aria-label="Yedek metni" ${WEB ? 'placeholder="Ya da metni buraya yapıştır"' : ''}></textarea><p id="yh" class="hata" role="alert"></p><button class="d ${WEB ? 'iki ' : ''}tek" data-yuklet>Geri yükle</button>`);
async function yedekYukle(m) {
  const h = t => { const e = $('#yh'); if (e) e.textContent = t }; let j = cozum(String(m).trim().replace(/^\uFEFF/, '')); if (!j) return h(String(m).trim() ? 'Bu metin bir Rahle yedeği değil ya da yarım kopyalanmış.' : 'Yedek metni boş.');
  const once = S.kur && (S.ders.length || S.bil.length) ? JSON.stringify(S) : null; try { await al(j) } catch { return h('Yedek okunamadı.') } if (once) await dpIs('readwrite', o => o.put(once, 'onceki')); if (S.ders.length || S.bil.length) S.kur = true; if (!S.sira.length) S.sira = VARSIRA(); kaydet(); dlg.close(); git(''); bilgi(`Ezberin geri geldi: ${S.ders.length ? S.ders.length + ' ders, ' : ''}${S.bil.length} bilinen sure.`);
}
let bilZ; const bilgi = t => { let e = $('#bilgi'); if (!e) { e = document.createElement('div'); e.id = 'bilgi'; e.setAttribute('role', 'status'); document.body.append(e) } e.textContent = t; e.className = 'ac1'; clearTimeout(bilZ); bilZ = setTimeout(() => { e.className = '' }, 4200) };
const yedekE = () => sayfaH(ustu('Kayıt ve yedek'), `<p class="buyuk" id="kh">${kayitYazi()}</p><ul class="dizi"><li><button data-yedek><span class="m">Yedek al<small>${WEB ? ytYazi() : 'Kaydını metin olarak kopyalarsın'}</small></span>${OK}</button></li>${WEB ? `<li><button data-kopyala><span class="m">Yedeği kopyala<small>Metin olarak, notlarına yapıştırmak için</small></span>${OK}</button></li>` : ''}<li><button data-yukle><span class="m">Yedekten geri yükle<small>Şimdiki kaydın yerine geçer</small></span>${OK}</button></li><li hidden id="onc"><button data-onceki><span class="m">Son geri yüklemeyi geri al<small>Önceki kaydın geri gelir</small></span>${OK}</button></li></ul>`);

/* ---------- döngü ---------- */
const EK = { '': acilisE, bildiklerim: bildikE, basla: kur2E, sureler: surelerE, sure: sureE, sayfa: sayfaE, oku: okuE, secenek: secenekE, ders: dersE, bitti: bittiE, benzer: benzerE, diger: digerE, harita: haritaE, takildiklarim: takilE, gunler: gunlerE, sinav: sinavE, tecvid: tecvidE, usul: usulE, ayarlar: ayarE, yedek: yedekE };
let sonYol = null, kayY = {};
function ciz() {
  if (!S || !K) return; const [y, ...a] = bol(yol); let h; ezberDurum();
  try { h = !S.kur && y !== 'bildiklerim' ? kurE() : (EK[y] || acilisE)(...a) } catch (e) { console.error(e); ot = null; h = sayfaH(ustu('Bu sayfa açılamadı.', { geri: false, alt: 'Ezber kaydın duruyor.' }), '', dug('data-git=""', 'Açılışa dön')) }
  if (typeof h !== 'string') return; const ayni = sonYol === yol, eskiY = $('.kay')?.scrollTop || 0; if (!ayni) { if (sonYol != null) kayY[sonYol] = eskiY } app.innerHTML = h; const k = $('.kay'); if (k) k.scrollTop = ayni ? eskiY : geriMi ? kayY[yol] || 0 : 0; geriMi = false; sonYol = yol;
  const r = $('#ara'); if (r) r.value = aranan; boya(); duzle(); sigdir(); kalemHepsi(); calBoya(); if (WEB) webEk(y); const bt = $('#bt'); if (bt) kalemle(bt, ot.son.tekrar ? dersKalem : kalemBel, !AZ && !ayni);
  if (y === 'sure' && a[2] && !ayni) { const w = $$(`.w[data-k^="${a[0]}:${a[2]}:"]`); w.forEach(x => x.classList.add('hdf')); w[0]?.scrollIntoView({ block: 'center' }) }
}
// ders: ekrana sığan en büyük yazı. Mushaf: 15 satıra sığan en büyük yazı.
const olcM = {};
function sigdir() {
  const m = $('.met'), k = $('.sah'); if (m) { const o = S.ayar.punto / 34, f = p => { m.style.fontSize = p + 'px'; return k.scrollHeight <= k.clientHeight + 1 && m.scrollWidth <= m.clientWidth + 1 }; let a = Math.min(28 * Math.max(.9, o), 40), b = Math.max(a + 1, 60 * o); if (!f(b)) { while (b - a > 1) { const c = (a + b) / 2; f(c) ? a = c : b = c } f(a) } }
  const s = $('.mus'); if (s) { const W = s.clientWidth, q = s.dataset.pg + ':' + W; if (olcM[q]) return void (s.style.fontSize = olcM[q] + 'px'); const sb = $$('.sb', s).length, hd = 15; let a = W / 30, b = W / 11; for (let i = 0; i < 9; i++) { const f = (a + b) / 2; s.style.fontSize = f + 'px'; const n = $$('p', s).reduce((t, p) => t + Math.round(p.getBoundingClientRect().height / (f * 2)), 0); n + sb <= hd && s.scrollWidth <= W + 1 ? a = f : b = f } olcM[q] = a; s.style.fontSize = a + 'px' }
}
let bekB, geriMi = false; addEventListener('resize', () => { clearTimeout(bekB); bekB = setTimeout(() => { if (!S || !K) return; sigdir(); kalemHepsi(); const bt = $('#bt'); if (bt && ot?.son) kalemle(bt, kalemBel) }, 120) });
function gec(y) { if (y === yol) return; const o = bol(yol)[0], n = bol(y)[0]; if (dlg.open) dlg.close(); sesDur(); if ((o === 'ders' || o === 'bitti') && !['ders', 'bitti', 'benzer'].includes(n)) { uyu(); sesSil(); ot = null; if (bekUzak) { const u = bekUzak; bekUzak = null; if (u.t > S.t) { yol = y; return al(u) } } } if (n === 'sinav' && o !== 'sinav') sv = null; if (n === 'ders' && !['ders', 'bitti', 'benzer'].includes(o)) dersten = yol; if (n === 'sure' && !['sure', 'oku', 'secenek', 'ders', 'bitti'].includes(o)) nerden = yol; if (n !== 'bildiklerim') secim = null; if (n !== 'sureler' && n !== 'sure') aranan = ''; yol = y; ciz() }
addEventListener('hashchange', () => gec(oyol()));
const ustYol = () => { const [y, a, b] = bol(yol); return { ders: 'ders/' + Math.max(0, +a - 1), sure: 'sureler', sayfa: 'harita', oku: `sure/${a}/${b || ''}`, secenek: 'sure/' + a, sinav: a ? 'sinav' : 'diger', tecvid: a ? 'tecvid' : 'diger', bildiklerim: S.kur ? 'ayarlar' : '', basla: 'bildiklerim', benzer: 'bitti', harita: 'diger', takildiklarim: 'diger', gunler: 'diger', usul: 'diger', ayarlar: 'diger', yedek: 'diger' }[y] ?? '' };
let nerden = null, dersten = '';
let acGun = gun(); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (ot && !ot.son) uyanik(); else if (S && K && !dlg.open) { if (acGun !== gun()) { acGun = gun(); if (saatDuzelt()) kaydet() } if (!yol) ciz() } });
app.addEventListener('input', e => { if (e.target.id === 'ara') { aranan = e.target.value; $('#sl').innerHTML = sureListe(); duzle($('#sl')) } });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-kapat]')) return dlg.close(); const b = e.target.closest('[data-olc]'); if (b) { const i = $$('i', b.parentNode); i.forEach(x => x.className = ''); i.forEach((x, n) => setTimeout(() => x.className = 'd1', n * S.ayar.elif)) } });
const isYap = v => { const [k, n] = v.split('-'); if (k === 'yeni') { const d = siradaki(); return d ? dersBasla(d, 'yeni') : git('sureler') } if (k === 'tekrar') { const q = bekleyen()[+n]; return q ? dersBasla({ ...q.d }, q.tip, q.key) : git('') } if (k === 'yarim') return S.yarim ? dersBasla(S.yarim.d, S.yarim.tur, S.yarim.key) : git(''); if (k === 'gece') { const d = gece()[+n]; return d ? dersBasla({ ...d }, 'gece') : git('') } };
document.addEventListener('click', e => {
  const t = e.target.closest('button,a,.w,g[data-git]'); if (!t || !S || t.disabled) return; const D = t.dataset;
  if (bekle) return;
  if (t.matches('.w')) {
    if ('pasif' in D) return; const [y] = bol(yol);
    if (y === 'ders' && ot) { const q = ot.A[ot.k]; if (q.t === 'yer') { ot.yer.has(D.k) ? ot.yer.delete(D.k) : ot.yer.add(D.k); t.classList.toggle('z'); const b = $('[data-yertamam]'); b.disabled = !ot.yer.size; b.firstChild.textContent = ot.yer.size ? 'Devam' : 'Önce kelimeyi seç'; return } if (t.classList.contains('g')) { ot.ac[ot.k].add(D.k); t.classList.remove('g'); if (q.t === 'ez') t.classList.add('z'); return boya() } }
    if (t.classList.contains('g') || (y === 'sinav' && sv && sv.sec == null)) return; return kelimeAc(D.k);
  }
  if ('git' in D) { if (dlg.open) dlg.close(); return git(D.git) }
  if ('geri' in D) {
    if (yol === 'bitti' && ot?.son?.geri) { S = JSON.parse(ot.eski); S.t = Date.now(); kaydet(); ot.son = null; return git('ders/' + ot.k) }
    if (yol.startsWith('ders') && ot?.A[ot.k]?.t === 'yer') { const k = ot.k; ot.A.splice(k, 1); ot.A[k - 1].ek = 0; return git('ders/' + (k - 1)) }
    if (yol.startsWith('ders') && ot && ot.k <= ot.bas) return git(dersten);
    geriMi = true; return git(yol.startsWith('sure/') && nerden != null ? nerden : ustYol());
  }
  if (D.kural) return pencere(KURAL[D.kural].ad, kuralH(D.kural)); if (D.is) return isYap(D.is);
  if ('ileri' in D) return ilerle(); if ('evet' in D) return evet(); if ('hayir' in D) return hayir(); if ('yertamam' in D) return yerTamam();
  if (D.cal) { if (cal) return calDur(); return calBasla(...D.cal.split(':').map(Number)) } if (D.tek) { if (cal) { calDur(); t.textContent = 'Bu ayeti dinle'; return } const [s, a] = D.tek.split(':').map(Number); dlg.close(); return calBasla(s, a, a) } if ('ses' in D) return sesKayit();
  if ('pekis' in D) { if (!ot?.son) return; const A = calisma(ot.d, ot.yan), tk = ot.son.tekrar, ok = new Set(ot.ok); for (const q of A) if (q.t === 'bak') ok.delete(q.i); if (tk) { const Y = adimlar(ot.d); ot = { ...ot, A: [...A, ...Y.filter(q => q.t === 'perde' || q.arz)], gecici: 1 } } else ot = { d: ot.d, tur: 'calis', A }; Object.assign(ot, { k: 0, bas: 0, z: new Set(Object.keys(ot.yan || {})), yan: {}, ac: {}, ok, son: null }); uyanik(); return git('ders/0') }
  if (D.kur) { kurBitir(D.kur === 'kisa' ? KISALAR : D.kur === 'amme' ? [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)] : []); S.kur = true; kaydet(); return git('basla') }
  if (D.ilk) { const s = +D.ilk; S.sira = [s, ...S.sira.filter(x => x !== s)]; kaydet(); return git('') }
  if (D.bs) { const n = +D.bs; secim.has(n) ? secim.delete(n) : secim.add(n); t.setAttribute('aria-pressed', secim.has(n)); $('#sb').textContent = secim.size ? secim.size + ' sureyi biliyorum' : 'Hiçbirini bilmiyorum'; return }
  if ('secbit' in D) { const ilk = !S.kur; kurBitir([...secim]); S.kur = true; kaydet(); return git(ilk ? 'basla' : 'ayarlar') }
  if ('yedek' in D) return WEB ? void yedekPaylas() : yedekPencere(); if ('kopyala' in D) { const m = yedekMetni(); (navigator.clipboard?.writeText(m) || Promise.reject()).then(() => { yedekAlindi(); ciz(); bilgi('Yedek kopyalandı. Notlarına yapıştır.') }, yedekPencere); return }
  if ('indiry' in D) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([yedekMetni()], { type: 'text/plain' })); a.download = `Rahle-yedek-${gun()}.txt`; a.click(); yedekAlindi(); return }
  if ('panodan' in D) { (navigator.clipboard?.readText ? navigator.clipboard.readText() : Promise.reject()).then(m => { $('#yd').value = m; yedekYukle(m) }, () => { $('#yh').textContent = 'Pano okunamadı. Metni aşağıya yapıştır.' }); return } if ('dosya' in D) { const f = $('#yf'); f.onchange = () => f.files[0]?.text().then(yedekYukle); f.click(); return }
  if ('onceki' in D) { dpOku('onceki').then(async m => { if (m && cozum(m)) { await yedekYukle(m) } }); return }
  if (D.insur) { if (insS) return; const n = +D.insur, m = t.querySelector('.m'); if (D.hal === 'var') { sureSes(n, 'sil').then(sesSatir); return } insS = 1; const sm = x => { m.innerHTML = 'Ses iniyor<small>' + x + '</small>' }; sm('Başlıyor'); sureSes(n, (v, u) => sm(`${u} ayetin ${v} tanesi indi`)).catch(() => 0).then(v => { insS = 0; const u = K[n - 1].a.length; if (v < u) bilgi('Sesin tamamı inmedi. Bağlantını kontrol edip yeniden dene.'); else bilgi(`${suresi(n)} artık internetsiz de çalar.`); sesSatir() }); return }
  if ('tarayici' in D) { try { sessionStorage.setItem('rahle-tarayici', '1') } catch { } taray = true; return ciz() } if ('kurulum' in D) { kurIste?.prompt(); kurIste = null; return }
  if ('kopya' in D) { const y = $('#yd'); y.select(); (navigator.clipboard?.writeText(y.value) || Promise.reject()).then(() => { t.textContent = 'Kopyalandı'; if (WEB) yedekAlindi() }, () => { t.textContent = 'Metni elle kopyala' }); return }
  if ('yukle' in D) return yuklePencere(); if ('yuklet' in D) return void yedekYukle($('#yd').value);
  if (D.sil) return pencere(`${suresi(+D.sil)} baştan ezberlensin mi?`, `<p>Bu surenin ders ve tekrar kaydı silinir, ilk dersten başlanır.</p><button class="d tek kir" data-silt="${D.sil}">Sil ve baştan başla</button>`);
  if (D.silt) { const s = +D.silt; S.ders = S.ders.filter(d => d.s !== s); delete S.yer[s]; delete S.sesler[s]; if (S.yarim?.d.s === s) S.yarim = null; for (const k in S.zayif) if (k.startsWith(s + ':')) delete S.zayif[k]; S.sira = [s, ...S.sira.filter(x => x !== s)]; kaydet(); dlg.close(); return git('sure/' + s) }
  if (D.basla) { const s = +D.basla, k = S.sesler[s], d = k && k.b === (S.yer[s] || 0) ? { s, b: k.b, e: k.e } : sonrakiDers(s); S.sira = [s, ...S.sira.filter(x => x !== s)]; kaydet(); return d ? dersBasla(d, 'yeni') : ciz() }
  if (D.bil) { S.bil.push(+D.bil); birim(+D.bil).forEach((_, k) => { S.bilT[D.bil + '.' + k] = gun(3 + k) }); S.ders = S.ders.filter(d => d.s !== +D.bil); delete S.sesler[D.bil]; if (S.yarim?.d.s === +D.bil) S.yarim = null; kaydet(); return git('sure/' + D.bil) }
  if (D.bilme) { const s = +D.bilme; S.bil = S.bil.filter(x => x !== s); if (bitti(s) && !S.ders.some(d => d.s === s)) delete S.yer[s]; if (S.yarim?.d.s === s) S.yarim = null; S.sira = [s, ...S.sira.filter(x => x !== s)]; kaydet(); return git('sure/' + s) }
  if ('svbas' in D) { sv = null; return ciz() } if ('svac' in D) { sv.ac = 1; return ciz() } if (D.svy) { svSonra(+D.svy); sv.no++; sv.ac = 0; sv.q = soru(); return ciz() }
  if (D.sik) { sv.sec = +D.sik; const c = sv.q.c[sv.sec]; svSonra(svTur === 'sure' ? c === sv.q.s : c === sv.q.d); return ciz() } if ('svs' in D) { sv.no++; sv.sec = null; sv.q = soru(); return ciz() }
  if (D.sw) { S.ayar[D.sw] = !S.ayar[D.sw]; kaydet(); return ciz() } if (D.say) { const [k, y] = D.say.split(':'), [a, b, c] = SINIR[k]; S.ayar[k] = Math.min(b, Math.max(a, S.ayar[k] + y * c)); kaydet(); return ciz() }
});
/* ---------- ana ekran hâli ---------- */
function webEk(y) { if (y === 'secenek') sesSatir(); if (y === 'yedek') dpOku('onceki').then(m => { const e = $('#onc'); if (e && m) e.hidden = false }); if (!y) guncelle() }
let yeniSw = null; const bosta = () => !yol && !ot && !dlg.open && S?.kur !== undefined;
function guncelle() { if (yeniSw && bosta()) { const w = yeniSw; yeniSw = null; w.postMessage('gec') } }   // yeni sürüm yalnız açılış ekranındayken devreye girer, ders bölünmez
if (WEB && 'serviceWorker' in navigator) {
  let eskiSw = !!navigator.serviceWorker.controller, yen = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!eskiSw) { eskiSw = true; return } if (!yen) { yen = true; location.reload() } });
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(k => {
    const bak = w => w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) { yeniSw = w; guncelle() } }); if (k.waiting && navigator.serviceWorker.controller) { yeniSw = k.waiting; guncelle() } k.addEventListener('updatefound', () => bak(k.installing));
    let son = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - son > 36e5) { son = Date.now(); k.update().catch(() => { }) } });
  }).catch(() => { }));
  addEventListener('load', () => setTimeout(() => navigator.serviceWorker.controller?.postMessage('tamam'), 3000));
  navigator.storage?.persist?.().catch?.(() => { });
}
if (WEB) for (const o of ['gesturestart', 'dblclick']) document.addEventListener(o, e => e.preventDefault(), { passive: false });
/* ---------- yükleme ---------- */
async function indir(u, ilerleme) {
  const r = await fetch(u); if (!r.ok) throw Error(u); if (!r.body || !ilerleme) return r.json();
  const o = r.body.getReader(), p = []; let n = 0; for (; ;) { const { done, value } = await o.read(); if (done) break; p.push(value); n += value.length; const e = $('#yuk'); if (e) e.textContent = `${(n / 1048576).toFixed(1).replace('.', ',')} MB indi` } return JSON.parse(await new Blob(p).text());
}
const yukluyor = (h, p) => { app.innerHTML = `<div class="e ac"><div class="kay"><main class="buy"><h1>${h}</h1><p id="yuk">${p}</p></main></div></div>` };
async function ac() {
  yukluyor('Mushaf açılıyor.', '&nbsp;');
  try {
    const [k, b, z] = await Promise.all([indir('kuran.json', true), indir('benzer.json').catch(() => []), WEB ? 0 : indir('kari/zaman.json').catch(() => ({}))]); K = k; Z = WEB ? Object.fromEntries(k.map(x => [x.n, x.a.map((_, i) => [i + 1, []])])) : z; for (const [q, ...r] of b) B[q] = r;
    const hm = oku('rahle'), y1 = cozum(hm); if (hm && !y1) yazY('rahle-bozuk', hm); const ad2 = ['durum', ...Array.from({ length: 7 }, (_, i) => 'gun-' + (new Date().getDay() + 7 - i) % 7)]; let y2 = null; for (const n of ad2) { y2 = cozum(await dpOku(n)); if (y2 || y1) break }
    const y = y1 && y2 ? ((y2.t || 0) > (y1.t || 0) ? y2 : y1) : y1 || y2, e = y && !(y.v >= 2); S = temizle(await goc(tamla(y))); if ((y && saatDuzelt()) || e || (y && y !== y1)) yazY('rahle', JSON.stringify(S)); if (y && y !== y2) dpYaz(JSON.stringify(S));
  } catch (e) { console.error(e); yukluyor('Mushaf açılamadı.', 'Bağlantını kontrol et. Ezber kaydın duruyor.'); app.firstChild.insertAdjacentHTML('beforeend', '<div class="alt"><button class="d" id="yeniden">Yeniden dene</button></div>'); $('#yeniden').onclick = ac; return }
  yol = oyol(); if (/^(ders|bitti|benzer|basla|bugun)/.test(yol)) { yol = ''; history.replaceState(null, '', '#') } try { await document.fonts.load('500 34px Hat', 'بسم'); await document.fonts.load('800 34px Figtree', 'ş') } catch { }
  if (WEB) { kayit.hal = 'cihaz'; ciz() } else if (S.kur) { ciz(); uzak() } else { yukluyor('Kaydın aranıyor.', 'Daha önce kullandıysan ezberin geri gelecek.'); await uzak(); ciz() }
}
ac();
}
