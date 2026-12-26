{
const I = Intervalo, $ = I.$, sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// cada ciclo percorre todas as respostas antes de repetir
const ciclo = Math.floor((I.numero - 1) / RESPOSTAS.length), certa = I.embaralha(RESPOSTAS, I.sorteio('palavra' + ciclo))[(I.numero - 1) % RESPOSTAS.length], alvo = sem(certa);
const aceitas = new Set(ACEITAS.match(/.{5}/g)); RESPOSTAS.forEach(p => aceitas.add(sem(p)));
let E = I.le('palavra', {}); if (E.dia !== I.numero) E = { dia: I.numero, t: [] };
let atual = '';
const nota = p => { const r = Array(5).fill('n'), sobra = {}; for (let i = 0; i < 5; i++) if (p[i] === alvo[i]) r[i] = 'v'; else sobra[alvo[i]] = (sobra[alvo[i]] || 0) + 1; for (let i = 0; i < 5; i++) if (r[i] !== 'v' && sobra[p[i]]) { r[i] = 'a'; sobra[p[i]]--; } return r; };
const venceu = () => E.t.at(-1) === alvo, acabou = () => venceu() || E.t.length === 6;
$('tc').innerHTML = ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].map(l => '<div>' + [...l].map(c => c === '>' ? '<button class="g" data-k="Enter">Enviar</button>' : c === '<' ? '<button class="g" data-k="Backspace">Apagar</button>' : `<button data-k="${c}">${c}</button>`).join('') + '</div>').join('');
function pinta() {
  const nomes = { v: 'lugar certo', a: 'outro lugar', n: 'não tem' }; let h = ''; const tec = {};
  for (let l = 0; l < 6; l++) { const p = E.t[l] ?? (l === E.t.length ? atual : ''), n = E.t[l] ? nota(p) : [];
    for (let i = 0; i < 5; i++) { const letra = E.t[l] === alvo ? certa[i] : p[i] || ''; h += `<i class="${n[i] || (p[i] ? 'c' : '')}"${n[i] ? ` aria-label="${letra}, ${nomes[n[i]]}"` : ''}>${letra}</i>`; if (n[i] && tec[p[i]] !== 'v' && !(tec[p[i]] === 'a' && n[i] === 'n')) tec[p[i]] = n[i]; } }
  $('gr').innerHTML = h; document.querySelectorAll('#tc [data-k]').forEach(b => { if (b.dataset.k.length === 1) b.className = tec[b.dataset.k] || ''; }); $('ver').hidden = !acabou();
}
function resultado() { const q = { v: '🟩', a: '🟧', n: '⬛' }; I.fim({ jogo: 'palavra', humor: venceu() ? 'festa' : 'triste', titulo: venceu() ? 'Acertou!' : 'Não foi hoje', texto: venceu() ? `A palavra era ${certa.toUpperCase()}, em ${I.plural(E.t.length, 'tentativa', 'tentativas')}.` : `A palavra era ${certa.toUpperCase()}. Amanhã tem outra.`, partilha: `Palavra do dia nº ${I.numero}: ${venceu() ? E.t.length : 'X'}/6\n` + E.t.map(p => nota(p).map(x => q[x]).join('')).join('\n') }); }
function tecla(k) {
  if (acabou()) return;
  if (k === 'Backspace') atual = atual.slice(0, -1);
  else if (k === 'Enter') { if (atual.length < 5) return I.aviso('Faltam letras'); if (!aceitas.has(atual)) return I.aviso('Não conheço essa palavra'); E.t.push(atual); atual = ''; I.grava('palavra', E); if (acabou()) { I.registra('palavra', venceu()); setTimeout(resultado, 700); } }
  else if (/^[a-z]$/.test(k) && atual.length < 5) atual += k;
  pinta();
}
$('tc').onclick = e => { const b = e.target.closest('button'); if (b) { tecla(b.dataset.k); b.blur(); } };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return; const k = e.key.length === 1 ? sem(e.key) : e.key; if (/^([a-z]|Enter|Backspace)$/.test(k)) { e.preventDefault(); tecla(k); } });
$('ver').onclick = resultado; $('aj').onclick = () => $('aju').showModal();
pinta(); if (!E.t.length && !I.placar('palavra').vezes) $('aju').showModal();
}
