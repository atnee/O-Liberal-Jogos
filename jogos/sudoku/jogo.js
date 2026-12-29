{
const I = Intervalo, $ = I.$, NV = [['facil', 'Fácil', 42], ['medio', 'Médio', 34], ['dificil', 'Difícil', 27]];
let nv = I.le('sudoku-nivel', 'facil'), P, E, s = 40, anota = false, desf = [];
const lin = i => i / 9 | 0, col = i => i % 9, visto = (a, b) => lin(a) === lin(b) || col(a) === col(b) || Sudoku.Q(a) === Sudoku.Q(b);
$('nv').innerHTML = NV.map(n => `<button data-n="${n[0]}">${n[1]}</button>`).join('');
$('nm').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('');
function abre(n) { nv = n; I.grava('sudoku-nivel', n); const k = `sudoku:${n}`; P = Sudoku.gera(I.sorteio(k + I.numero), I.embaralha, NV.find(x => x[0] === n)[2]);
  E = I.le(k, {}); if (E.dia !== I.numero) E = { dia: I.numero, g: [...P.pistas], a: Array(81).fill(0), t: 0, ok: false }; desf = []; s = P.pistas.indexOf(0); pinta(); }
const salva = () => I.grava(`sudoku:${nv}`, E), tempo = t => `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`;
function pinta() {
  const v = E.g[s], conf = i => E.g[i] && !P.pistas[i] && E.g.some((x, j) => j !== i && x === E.g[i] && visto(i, j));
  const foco = document.activeElement?.closest?.('#sd'); let e = 0;
  $('sd').innerHTML = E.g.map((x, i) => { const c = conf(i); e += c ? 1 : 0;
    return `<button data-i="${i}" tabindex="${i === s ? 0 : -1}" aria-label="Linha ${lin(i) + 1}, coluna ${col(i) + 1}, ${x || 'vazia'}" class="${[P.pistas[i] && 'f', col(i) % 3 === 2 && col(i) < 8 && 'd', lin(i) % 3 === 2 && lin(i) < 8 && 'b', col(i) === 8 && 'u', lin(i) === 8 && 'ub', i === s ? 's' : v && x === v ? 'm' : visto(i, s) && 'z', c && 'x'].filter(Boolean).join(' ')}">${x || (E.a[i] ? '<small>' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<span>${E.a[i] >> d & 1 ? d : ''}</span>`).join('') + '</small>' : '')}</button>`; }).join('');
  if (foco) $('sd').children[s].focus();
  document.querySelectorAll('#nv button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === nv));
  document.querySelectorAll('#nm button').forEach(b => b.disabled = E.g.filter(x => x === +b.dataset.d).length >= 9);
  $('an').setAttribute('aria-pressed', anota); $('er').textContent = E.ok ? 'Resolvido!' : e ? I.plural(e, 'número repetido', 'números repetidos') : I.plural(E.g.filter(x => !x).length, 'casa vazia', 'casas vazias'); $('tp').textContent = tempo(E.t);
}
function poe(d) {
  if (E.ok) return resultado(); if (P.pistas[s]) return I.aviso('Esse número já veio na grade');
  desf.push([[...E.g], [...E.a]]);
  if (!d) { E.g[s] = 0; E.a[s] = 0; } else if (anota) { E.g[s] = 0; E.a[s] ^= 1 << d; }
  else { E.g[s] = E.g[s] === d ? 0 : d; E.a[s] = 0; if (E.g[s]) for (let i = 0; i < 81; i++) if (visto(i, s)) E.a[i] &= ~(1 << d); }
  if (E.g.every((x, i) => x === P.solucao[i])) { E.ok = true; I.registra('sudoku'); const era = nv; setTimeout(() => era === nv && resultado(), 400); } else if (E.g.every(Boolean)) I.aviso('Tem algum número fora do lugar');
  salva(); pinta();
}
function resultado() { const n = NV.find(x => x[0] === nv)[1]; I.fim({ jogo: 'sudoku', titulo: 'Resolvido!', texto: `Nível ${n.toLowerCase()} em ${tempo(E.t)}. Os outros níveis de hoje também estão abertos.`, partilha: `Sudoku nº ${I.numero}, nível ${n.toLowerCase()}: resolvi em ${tempo(E.t)}` }); }
$('sd').onclick = e => { const b = e.target.closest('button'); if (b) { s = +b.dataset.i; pinta(); $('sd').children[s].focus({ preventScroll: true }); } };
$('nm').onclick = e => e.target.dataset.d && poe(+e.target.dataset.d);
$('nv').onclick = e => e.target.dataset.n && (salva(), abre(e.target.dataset.n));
$('an').onclick = () => { anota = !anota; pinta(); }; $('ap').onclick = () => poe(0);
$('df').onclick = () => { if (desf.length && !E.ok) { [E.g, E.a] = desf.pop(); salva(); pinta(); } }; $('aj').onclick = () => $('aju').showModal();
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return; const m = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (m) { e.preventDefault(); s = (s + m + 81) % 81; pinta(); } else if (/^[1-9]$/.test(e.key)) poe(+e.key); else if (/^(0|Backspace|Delete)$/.test(e.key)) poe(0); else if (/^n$/i.test(e.key)) $('an').click(); });
setInterval(() => { if (!E.ok && !document.hidden && !document.querySelector('dialog[open]')) { E.t++; $('tp').textContent = tempo(E.t); if (E.t % 5 === 0) salva(); } }, 1000);
abre(NV.some(n => n[0] === nv) ? nv : 'facil');
}
