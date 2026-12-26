const Velha = (() => { // regras e computador, separados da tela
  const LIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const ganhou = t => LIN.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c]), livres = t => t.flatMap((x, i) => x ? [] : [i]), outro = j => j === 'x' ? 'o' : 'x';
  function valor(t, j, eu, n) { const g = ganhou(t); if (g) return t[g[0]] === eu ? 10 - n : n - 10; const l = livres(t); if (!l.length) return 0; const v = l.map(i => { t[i] = j; const r = valor(t, outro(j), eu, n + 1); t[i] = ''; return r; }); return j === eu ? Math.max(...v) : Math.min(...v); }
  function jogada(t, eu, erro) { const l = livres(t), sorte = v => v[Math.floor(Math.random() * v.length)]; if (l.length === 9 || Math.random() < erro) return sorte(l); t = [...t]; const v = l.map(i => { t[i] = eu; const r = valor(t, outro(eu), eu, 1); t[i] = ''; return r; }), m = Math.max(...v); return sorte(l.filter((_, k) => v[k] === m)); }
  return { ganhou, livres, jogada, outro };
})();
{
const I = Intervalo, $ = I.$, MD = [['facil', 'Fácil', .55], ['dificil', 'Difícil', 0], ['dois', '2 jogadores']], SV = { x: '<svg class="x" viewBox="0 0 100 100"><path d="M14 14 86 86M86 14 14 86"/></svg>', o: '<svg class="o" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38"/></svg>' };
let md = I.le('velha-modo', 'facil'), P = I.le('velha-placar', {}), comeca = 'x', t, vez, esp;
if (!MD.some(m => m[0] === md)) md = 'facil';
$('md').innerHTML = MD.map(m => `<button data-m="${m[0]}">${m[1]}</button>`).join('');
const pl = () => P[md] ??= { x: 0, o: 0, e: 0 };
function nova() { clearTimeout(esp); t = Array(9).fill(''); vez = comeca; comeca = Velha.outro(comeca); pinta(); pc(); }
const acabou = () => Velha.ganhou(t) || !Velha.livres(t).length;
function pinta() { const g = Velha.ganhou(t), dois = md === 'dois';
  const foco = document.activeElement?.dataset?.i;
  $('vl').innerHTML = t.map((x, i) => `<button data-i="${i}" class="${g?.includes(i) ? 'g' : ''}" aria-label="Casa ${i + 1}, ${x ? x.toUpperCase() : 'livre'}">${SV[x] || ''}</button>`).join(''); if (foco) $('vl').children[foco].focus();
  $('st').textContent = g ? (dois ? `${t[g[0]].toUpperCase()} venceu!` : t[g[0]] === 'x' ? 'Você venceu!' : 'O LibBot venceu') : acabou() ? 'Deu velha!' : dois ? `Vez do ${vez.toUpperCase()}` : vez === 'x' ? 'Sua vez, você é o X' : 'LibBot pensando...';
  // a cara do LibBot acompanha a partida
  const cara = g ? (t[g[0]] === 'o' ? 'festa' : 'triste') : !acabou() && vez === 'o' ? 'pensando' : ''; $('lb').hidden = dois; if ($('lb').className !== cara || !$('lb').src.endsWith(I.rosto(cara))) { $('lb').className = cara; $('lb').src = I.rosto(cara); }
  const p = pl(); $('pl').innerHTML = [[dois ? 'X' : 'Você', p.x], ['Empates', p.e], [dois ? 'O' : '<img src="../../comum/marca/libbot-rosto.webp" alt="">LibBot', p.o]].map(([n, v]) => `<div><b>${v}</b>${n}</div>`).join('');
  document.querySelectorAll('#md button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === md)); }
function joga(i) { if (t[i] || acabou()) return; t[i] = vez; vez = Velha.outro(vez); if (acabou()) { const g = Velha.ganhou(t); pl()[g ? t[g[0]] : 'e']++; I.grava('velha-placar', P); } pinta(); pc(); }
function pc() { if (md !== 'dois' && vez === 'o' && !acabou()) esp = setTimeout(() => joga(Velha.jogada(t, 'o', MD.find(m => m[0] === md)[2])), 480); }
$('vl').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (acabou()) return nova(); if (md === 'dois' || vez === 'x') joga(+b.dataset.i); };
$('md').onclick = e => { if (e.target.dataset.m) { md = e.target.dataset.m; I.grava('velha-modo', md); comeca = 'x'; nova(); } };
$('nv').onclick = nova; $('zr').onclick = () => { P[md] = { x: 0, o: 0, e: 0 }; I.grava('velha-placar', P); pinta(); }; $('aj').onclick = () => $('aju').showModal();
['festa', 'triste', 'pensando'].forEach(h => new Image().src = I.rosto(h)); // já baixa as expressões, para a troca não piscar
nova();
}
