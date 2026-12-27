{
const I = Intervalo, $ = I.$, sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Modos: quantas palavras ao mesmo tempo e quantas tentativas. Cada um tem palavras, progresso e placar próprios.
const MODOS = { 1: { t: 6, nome: '1 palavra', placar: 'palavra' }, 2: { t: 7, nome: '2 palavras', placar: 'palavra2' }, 4: { t: 9, nome: '4 palavras', placar: 'palavra4' } };
const aceitas = new Set(ACEITAS.match(/.{5}/g)), TODAS = [...RESPOSTAS, ...EXTRAS]; TODAS.forEach(p => aceitas.add(sem(p)));
// cada ciclo percorre todas as palavras antes de repetir; nenhuma aparece em dois modos no mesmo dia
const dia = I.numero - 1, umaDoDia = RESPOSTAS.length ? I.embaralha(RESPOSTAS, I.sorteio('palavra' + Math.floor(dia / RESPOSTAS.length)))[dia % RESPOSTAS.length] : '';
function sorteia(m, fora) { const dias = Math.floor(TODAS.length / m), v = I.embaralha(TODAS, I.sorteio('palavra' + m + '-' + Math.floor(dia / dias))), i = dia % dias * m, r = [];
  for (const p of [...v.slice(i, i + m), ...v.slice((i + (v.length >> 1)) % v.length), ...v]) if (r.length < m && !fora.includes(p) && !r.includes(p)) r.push(p); return r; }
const DIA = { 1: [umaDoDia] }; DIA[2] = sorteia(2, DIA[1]); DIA[4] = sorteia(4, [...DIA[1], ...DIA[2]]);

let m, certas, alvos, E, atual, pos; // atual: as cinco casas da linha; pos: casa selecionada (5 = linha completa, nenhuma)
const limpa = () => { atual = Array(5).fill(''); pos = 0; };
const chave = n => 'palavra' + (n > 1 ? n : ''), le = n => { const s = I.le(chave(n), {}); return s.dia === I.numero && Array.isArray(s.t) ? s : { dia: I.numero, t: [] }; };
const achou = k => E.t.indexOf(alvos[k]), venceu = () => alvos.every((_, k) => achou(k) >= 0), acabou = () => venceu() || E.t.length >= MODOS[m].t;
const feito = n => { const t = le(n).t; return t.length >= MODOS[n].t || DIA[n].every(p => t.includes(sem(p))); };
const nota = (p, alvo) => { const r = Array(5).fill('n'), sobra = {}; for (let i = 0; i < 5; i++) if (p[i] === alvo[i]) r[i] = 'v'; else sobra[alvo[i]] = (sobra[alvo[i]] || 0) + 1; for (let i = 0; i < 5; i++) if (r[i] !== 'v' && sobra[p[i]]) { r[i] = 'a'; sobra[p[i]]--; } return r; };

$('tc').innerHTML = ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'].map(l => '<div>' + [...l].map(c => c === '>' ? '<button class="g" data-k="Enter">Enviar</button>' : c === '<' ? '<button class="g" data-k="Backspace">Apagar</button>' : `<button data-k="${c}">${c}<s></s></button>`).join('') + '</div>').join('');
$('md').innerHTML = Object.entries(MODOS).map(([n, o]) => `<button data-m="${n}">${o.nome}</button>`).join('');

function pinta() {
  const nomes = { v: 'lugar certo', a: 'outro lugar', n: 'não tem' }, tec = alvos.map(() => ({}));
  $('gr').innerHTML = alvos.map((alvo, k) => { const fim = achou(k); let h = '';
    for (let l = 0; l < MODOS[m].t; l++) { const vale = fim < 0 || l <= fim, viva = vale && l === E.t.length && !acabou(), p = !vale ? '' : E.t[l] ?? (viva ? atual : ''), n = vale && E.t[l] ? nota(p, alvo) : [];
      for (let i = 0; i < 5; i++) { const letra = l === fim ? certas[k][i] : p[i] || ''; h += `<i class="${n[i] || (p[i] ? 'c' : l > E.t.length ? 'fut' : '')}${viva ? ' t' : ''}${viva && i === pos ? ' s' : ''}"${viva ? ` data-i="${i}" role="button" aria-label="Casa ${i + 1}, ${letra || 'vazia'}"` : ''}${n[i] ? ` aria-label="${letra}, ${nomes[n[i]]}"` : ''}>${letra}</i>`; if (n[i] && tec[k][p[i]] !== 'v' && !(tec[k][p[i]] === 'a' && n[i] === 'n')) tec[k][p[i]] = n[i]; } }
    return `<div class="q${fim >= 0 ? ' ok' : ''}" role="group" aria-label="${m > 1 ? `Palavra ${k + 1} de ${m}${fim >= 0 ? ', descoberta' : ''}` : 'Tentativas'}">${h}</div>`; }).join('');
  // Com uma palavra, a tecla toda muda de cor. Com duas ou quatro, a faixa embaixo da letra tem um trecho para cada palavra.
  const cor = { v: '#157a5c', a: '#d9661f', n: '#8b98ad' };
  document.querySelectorAll('#tc [data-k]').forEach(b => { const c = b.dataset.k; if (c.length > 1) return; const st = tec.map(t => t[c]);
    if (m === 1) { b.className = st[0] || ''; return; }
    const vivas = st.filter((_, k) => achou(k) < 0); b.className = vivas.length && vivas.every(x => x === 'n') ? 'fora' : '';
    b.lastChild.style.background = st.some(Boolean) ? `linear-gradient(90deg,${st.map((x, k) => { const q = achou(k) >= 0 || !x ? 'transparent' : cor[x]; return `${q} ${k * 100 / m}%,${q} ${(k + 1) * 100 / m}%`; }).join(',')})` : ''; });
  document.querySelectorAll('#md button').forEach(b => { const n = +b.dataset.m; b.setAttribute('aria-pressed', n === m); b.classList.toggle('ja', feito(n)); });
  const resta = MODOS[m].t - E.t.length; $('sb').textContent = `Desafio nº ${I.numero}. ` + (acabou() ? 'Amanhã tem outro.' : I.plural(resta, 'tentativa restante', 'tentativas restantes'));
  $('ver').hidden = !acabou();
}
function resultado() {
  const q = { v: '🟩', a: '🟧', n: '⬛' }, ok = venceu(), lista = certas.map(p => p.toUpperCase()), junto = lista.slice(0, -1).join(', ') + ' e ' + lista.at(-1), prox = [2, 4].find(n => n > m && !feito(n));
  const texto = m === 1 ? `A palavra era ${lista[0]}${ok ? `, em ${I.plural(E.t.length, 'tentativa', 'tentativas')}.` : '. Amanhã tem outra.'}` : `As palavras eram ${junto}${ok ? `, em ${E.t.length} tentativas.` : `. Você descobriu ${alvos.filter((_, k) => achou(k) >= 0).length} de ${m}.`}`;
  const partilha = `Palavra do dia nº ${I.numero}${m > 1 ? `, ${m} palavras` : ''}: ${ok ? E.t.length : 'X'}/${MODOS[m].t}\n` + (m === 1 ? E.t.map(p => nota(p, alvos[0]).map(x => q[x]).join('')).join('\n') : alvos.map((_, k) => achou(k) < 0 ? '🟥' : achou(k) + 1 + '\uFE0F\u20E3').join(' '));
  I.fim({ jogo: MODOS[m].placar, caminho: 'palavra' + (m > 1 ? '/#' + m : ''), humor: ok ? 'festa' : 'triste', titulo: ok ? m > 1 ? 'Acertou todas!' : 'Acertou!' : 'Não foi hoje', texto, partilha, extra: prox && { texto: `Jogar com ${prox} palavras`, acao: () => entra(prox) } });
}
function tecla(k) {
  if (acabou()) return;
  if (k === 'Backspace') { if (pos > 4 || !atual[pos]) pos = Math.max(0, pos - 1); atual[pos] = ''; }
  else if (k === 'ArrowLeft') pos = Math.max(0, pos - 1);
  else if (k === 'ArrowRight') pos = Math.min(4, pos + 1);
  else if (k === 'Enter') { const p = atual.join(''); if (p.length < 5) return I.aviso('Faltam letras'); if (Improprias.nunca(p)) return I.aviso('Essa palavra não vale aqui'); if (!aceitas.has(p)) return I.aviso('Não conheço essa palavra'); if (m > 1 && E.t.includes(p)) return I.aviso('Você já tentou essa');
    E.t.push(p); limpa(); I.grava(chave(m), E); if (acabou()) { I.registra(MODOS[m].placar, venceu()); const era = m; setTimeout(() => era === m && resultado(), 700); } }
  else if (/^[a-z]$/.test(k) && pos < 5) { atual[pos] = k; pos++; if (pos > 4) { const v = atual.indexOf(''); if (v >= 0) pos = v; } } // no fim da linha, volta para a casa que ficou vazia
  pinta();
}
function entra(n) { m = n; certas = DIA[m]; alvos = certas.map(sem); E = le(m); limpa(); document.body.dataset.m = m; try { history.replaceState(null, '', m > 1 ? '#' + m : location.pathname + location.search); } catch {} pinta(); scrollTo(0, 0); }
const doEndereco = () => { const n = +location.hash.replace(/\D/g, ''); return MODOS[n] ? n : 1; };

$('tc').onclick = e => { const b = e.target.closest('button'); if (b) { tecla(b.dataset.k); b.blur(); } };
$('gr').onclick = e => { const c = e.target.closest('[data-i]'); if (c) { pos = +c.dataset.i; pinta(); } };
$('md').onclick = e => { const b = e.target.closest('button'); if (b) { entra(+b.dataset.m); b.blur(); } };
addEventListener('hashchange', () => entra(doEndereco()));
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return; const k = e.key.length === 1 ? sem(e.key) : e.key; if (/^([a-z]|Enter|Backspace|ArrowLeft|ArrowRight)$/.test(k)) { e.preventDefault(); tecla(k); } });
$('ver').onclick = resultado; $('aj').onclick = () => $('aju').showModal();
entra(doEndereco()); if (!E.t.length && !['palavra', 'palavra2', 'palavra4'].some(p => I.placar(p).vezes)) $('aju').showModal();
}
