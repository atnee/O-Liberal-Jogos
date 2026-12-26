{
const I = Intervalo, $ = I.$, J = Cruzadas.gera(BANCO, I.numero, I.sorteio, I.embaralha), { L, C, itens } = J, certo = Array(L * C).fill(''), num = {};
const casas = i => [...i.p].map((_, k) => (i.y + (i.v ? k : 0)) * C + i.x + (i.v ? 0 : k));
itens.forEach(i => { i.c = casas(i); i.c.forEach((q, k) => certo[q] = i.p[k]); num[i.c[0]] = i.n; });
const ordem = [...itens.filter(i => !i.v), ...itens.filter(i => i.v)];
let E = I.le('cruzadas', {}); const qual = certo.join('.'); if (E.dia !== I.numero || E.qual !== qual) E = { dia: I.numero, qual, g: Array(L * C).fill(''), t: 0, aj: 0, ok: false };
let w = ordem[0], s = w.c[0], err = new Set();
const cheia = i => i.c.every(q => E.g[q]), tempo = t => `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`, salva = () => I.grava('cruzadas', E);
$('gd').style.gridTemplateColumns = `repeat(${C},minmax(0,1fr))`;
$('tc').innerHTML = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm<'].map(l => '<div>' + [...l].map(c => c === '<' ? '<button class="g" data-k="Backspace">Apagar</button>' : `<button data-k="${c}">${c}</button>`).join('') + '</div>').join('');
function pinta() {
  $('gd').innerHTML = certo.map((c, q) => c ? `<button data-q="${q}" tabindex="${q === s ? 0 : -1}" aria-label="Linha ${(q / C | 0) + 1}, coluna ${q % C + 1}, ${E.g[q] || 'vazia'}" class="${E.ok ? 'ok' : q === s ? 's' : w.c.includes(q) ? 'p' : ''} ${err.has(q) ? 'r' : ''}">${num[q] ? `<small>${num[q]}</small>` : ''}${E.g[q]}</button>` : '<span></span>').join('');
  $('dt').textContent = `${w.n}. ${w.dica} (${w.p.length})`;
  $('ls').innerHTML = [0, 1].map(v => `<h2>${v ? 'Vertical' : 'Horizontal'}</h2>` + ordem.map((i, k) => i.v !== v ? '' : `<button data-w="${k}" class="${i === w ? 'k' : cheia(i) ? 't' : ''}">${i.n}. ${i.dica} (${i.p.length})</button>`).join('')).join('');
  $('ver').hidden = !E.ok;
}
function vai(i) { w = i; s = i.c.find(q => !E.g[q]) ?? i.c[0]; pinta(); }
const passa = d => vai(ordem[(ordem.indexOf(w) + d + ordem.length) % ordem.length]);
function confere() { if (E.g.every((x, q) => x === certo[q])) { E.ok = true; err.clear(); I.registra('cruzadas'); salva(); setTimeout(resultado, 400); } else if (E.g.every((x, q) => x || !certo[q])) I.aviso('Tem letra fora do lugar. Use Conferir'); }
function tecla(k) {
  if (E.ok) return; const p = w.c.indexOf(s);
  if (k === 'Backspace') { if (!E.g[s] && p > 0) s = w.c[p - 1]; E.g[s] = ''; err.delete(s); }
  else { E.g[s] = k; err.delete(s); if (p < w.c.length - 1) s = w.c[p + 1]; else if (cheia(w)) { const n = ordem.slice(ordem.indexOf(w) + 1).concat(ordem).find(i => !cheia(i)); if (n) { w = n; s = n.c.find(q => !E.g[q]); } } confere(); }
  salva(); pinta();
}
function resultado() { const a = E.aj ? `, com ${I.plural(E.aj, 'letra revelada', 'letras reveladas')}` : ', sem ajuda'; I.fim({ jogo: 'cruzadas', titulo: 'Completou!', texto: `Cruzada nº ${I.numero} em ${tempo(E.t)}${a}. Amanhã tem outra.`, partilha: `Palavras cruzadas nº ${I.numero}: completei em ${tempo(E.t)}${a}` }); }
$('gd').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = +b.dataset.q, op = itens.filter(i => i.c.includes(q)); w = q === s && op.length > 1 ? op.find(i => i !== w) : op.includes(w) ? w : op[0]; s = q; pinta(); };
$('ls').onclick = e => { const b = e.target.closest('button'); if (b) { vai(ordem[+b.dataset.w]); $('gd').scrollIntoView({ block: 'nearest' }); } };
$('tc').onclick = e => { const b = e.target.closest('button'); if (b) { tecla(b.dataset.k); b.blur(); } };
$('an').onclick = () => passa(-1); $('px').onclick = () => passa(1); $('ver').onclick = resultado; $('aj').onclick = () => $('aju').showModal();
$('cf').onclick = () => { err = new Set(E.g.flatMap((x, q) => x && x !== certo[q] ? [q] : [])); I.aviso(err.size ? I.plural(err.size, 'letra errada', 'letras erradas') : 'Tudo certo até aqui'); pinta(); };
$('rv').onclick = () => { if (E.ok) return; if (E.g[s] === certo[s]) return I.aviso('Essa letra já está certa'); E.aj++; tecla(certo[s]); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (m) { e.preventDefault(); const x = s % C + m[0], y = (s / C | 0) + m[1], q = y * C + x; if (x < 0 || x >= C || y < 0 || y >= L || !certo[q]) return; s = q; w = itens.find(i => i.c.includes(q) && i.v === (m[1] ? 1 : 0)) || itens.find(i => i.c.includes(q)); return pinta(); }
  if (e.key === 'Tab' && e.target.closest?.('#gd')) { e.preventDefault(); passa(e.shiftKey ? -1 : 1); return $('gd').querySelector('.s').focus(); }
  const k = e.key.length === 1 ? Cruzadas.sem(e.key) : e.key; if (/^([a-z]|Backspace)$/.test(k)) { e.preventDefault(); tecla(k); } });
setInterval(() => { if (!E.ok && !document.hidden && !document.querySelector('dialog[open]')) { E.t++; if (E.t % 5 === 0) salva(); } }, 1000);
pinta();
}
