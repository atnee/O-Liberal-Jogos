{
const I = Intervalo, $ = I.$, N = 11, sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), r = I.sorteio('caca' + I.numero);
const [tema, lista] = TEMAS[(I.numero - 1) % TEMAS.length], PAL = lista.split(' '), DIR = [[1, 0], [0, 1], [1, 1], [1, -1]];
// Palavras impróprias formadas por acaso, em qualquer direção. Passando q, olha só os trechos que cruzam essa casa.
// Trechos dentro de uma única palavra escondida não contam (há sílabas inocentes, como em tucupi).
function feia(g, pos, q = -1) { for (let a = 0; a < N * N; a++) { if (!g[a]) continue; const X = a % N, Y = a / N | 0; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue;
  if (q >= 0) { const u = q % N - X, v = (q / N | 0) - Y, n = Math.max(Math.abs(u), Math.abs(v)); if (u !== dx * n || v !== dy * n) continue; }
  let t = '', c = []; for (let x = X, y = Y; x >= 0 && x < N && y >= 0 && y < N && g[y * N + x]; x += dx, y += dy) { t += g[y * N + x]; c.push(y * N + x); if (t.length > 1 && (q < 0 || c.includes(q)) && Improprias.nunca(t) && !pos.some(w => c.every(z => w.includes(z)))) return true; } } } return false; }
function monta() { for (;;) { const g = Array(N * N).fill(''), pos = []; const ok = PAL.map((p, i) => [sem(p), i]).sort((a, b) => b[0].length - a[0].length).every(([p, i]) => {
  for (let t = 0; t < 300; t++) { const [dx, dy] = DIR[Math.floor(r() * 4)], x = Math.floor(r() * N), y = Math.floor(r() * N), fx = x + dx * (p.length - 1), fy = y + dy * (p.length - 1); if (fx >= N || fy < 0 || fy >= N) continue; const c = [...p].map((_, k) => (y + dy * k) * N + x + dx * k); if (c.every((q, k) => !g[q] || g[q] === p[k])) { c.forEach((q, k) => g[q] = p[k]); pos[i] = c; return true; } } return false; });
  if (!ok || feia(g, pos)) continue; const l = [...'AAAEEEIOOUBCDFGLMNPRSTV'];
  // cada letra de enchimento é trocada até não formar nada impróprio com as vizinhas
  if (g.every((c, q) => c || I.embaralha(l, r).some(x => { g[q] = x; if (!feia(g, pos, q)) return true; g[q] = ''; }))) return { g, pos }; } }
const { g, pos } = monta(); let E = I.le('caca', {}); if (E.dia !== I.numero) E = { dia: I.numero, k: [], ini: 0, t: 0 }; E.onde ??= {}; // onde: casas marcadas, quando não são as da palavra escondida
$('tm').textContent = tema; $('lt').innerHTML = g.map(c => `<i>${c}</i>`).join('');
const xy = i => [i % N, i / N | 0], linha = (a, b, c = '') => { const [x, y] = xy(a), [u, v] = xy(b); return `<line class="${c}" x1="${x + .5}" y1="${y + .5}" x2="${u + .5}" y2="${v + .501}"/>`; };
let de = null, ate = null; const fim = () => E.k.length === PAL.length, tempo = t => `${t / 60 | 0} min ${t % 60} s`;
function pinta() { $('tr').innerHTML = E.k.map(i => linha(...(E.onde[i] ?? [pos[i][0], pos[i].at(-1)]))).join('') + (de != null ? linha(de, ate, 's') : ''); }
function listaPal() { $('ls').innerHTML = PAL.map((p, i) => `<li class="${E.k.includes(i) ? 'k' : ''}">${p}</li>`).join(''); $('ver').hidden = !fim(); }
const casa = e => { const b = $('lt').getBoundingClientRect(), f = (v, a, t) => Math.max(0, Math.min(N - 1, Math.floor((v - a) / t * N))); return f(e.clientY, b.top, b.height) * N + f(e.clientX, b.left, b.width); };
// prende o traço à direção reta mais próxima
function reta(a, b) { const [x, y] = xy(a), [u, v] = xy(b), dx = u - x, dy = v - y, ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, sx = Math.round(Math.cos(ang)), sy = Math.round(Math.sin(ang)); let n = Math.max(Math.abs(dx), Math.abs(dy)); while (n && (x + sx * n < 0 || x + sx * n >= N || y + sy * n < 0 || y + sy * n >= N)) n--; return (y + sy * n) * N + x + sx * n; }
function resultado() { I.fim({ jogo: 'caca-palavras', titulo: 'Achou todas!', texto: `Tema ${tema}, em ${tempo(E.t)}. Amanhã tem tema novo.`, partilha: `Caça-palavras nº ${I.numero}, tema ${tema}: achei as ${PAL.length} em ${tempo(E.t)}` }); }
$('lt').onpointerdown = e => { if (fim()) return; try { $('lt').setPointerCapture(e.pointerId); } catch {} de = ate = casa(e); pinta(); };
$('lt').onpointermove = e => { if (de != null) { ate = reta(de, casa(e)); pinta(); } };
$('lt').onpointerup = () => { if (de == null) return; const [x, y] = xy(de), [u, v] = xy(ate), n = Math.max(Math.abs(u - x), Math.abs(v - y)), t = Array.from({ length: n + 1 }, (_, k) => g[(y + Math.sign(v - y) * k) * N + x + Math.sign(u - x) * k]), ida = t.join(''), volta = t.reverse().join('');
  const i = PAL.findIndex((p, k) => !E.k.includes(k) && (sem(p) === ida || sem(p) === volta)); if (i >= 0) E.onde[i] = [de, ate]; de = null;
  if (i >= 0) { E.k.push(i); if (fim()) { I.registra('caca-palavras'); setTimeout(resultado, 500); } I.grava('caca', E); listaPal(); } pinta(); };
$('lt').onpointercancel = () => { de = null; pinta(); };
setInterval(() => { if (!fim() && !document.hidden && !document.querySelector('dialog[open]')) { E.t++; if (E.t % 5 === 0) I.grava('caca', E); } }, 1000);
$('ver').onclick = resultado; $('aj').onclick = () => $('aju').showModal(); pinta(); listaPal();
}
