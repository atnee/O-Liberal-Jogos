// Funções usadas por todos os jogos: data do desafio, sorteio do dia, sequência, avisos e compartilhamento.
(() => {
  const MARCA = new URL('marca/', document.currentScript.src).href, C = window.CONFIG, $ = i => document.getElementById(i);
  const dataLocal = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
  const agora = new Date(), hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const numero = Math.max(1, Math.round((hoje - dataLocal(C.inicio)) / 864e5) + 1);
  // sorteio com semente: todos os leitores recebem o mesmo desafio no mesmo dia
  const sorteio = txt => { let h = 2166136261; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const embaralha = (v, r) => { v = [...v]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };
  const le = (k, p) => { try { return JSON.parse(localStorage.getItem('intervalo:' + k)) ?? p; } catch { return p; } };
  const grava = (k, v) => { try { localStorage.setItem('intervalo:' + k, JSON.stringify(v)); } catch {} };
  // a data de início mudou: apaga o progresso e as sequências da contagem antiga, que se misturariam com a nova. Recordes ficam
  if (le('inicio') !== C.inicio) { try { Object.keys(localStorage).filter(k => /^intervalo:(placar:|sudoku:|palavra|cruzadas$|caca$)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch {} grava('inicio', C.inicio); }
  const placar = j => { const p = le('placar:' + j, { dia: 0, seq: 0, melhor: 0, vezes: 0 }); return { ...p, seq: p.dia >= numero - 1 ? p.seq : 0, hoje: p.dia === numero }; };
  // conta uma vez por dia; perder o desafio zera a sequência
  const registra = (j, venceu = true) => { const p = placar(j); if (p.hoje) return p; p.vezes++; p.seq = venceu ? p.seq + 1 : 0; p.melhor = Math.max(p.melhor, p.seq); p.dia = numero; grava('placar:' + j, { dia: p.dia, seq: p.seq, melhor: p.melhor, vezes: p.vezes }); return placar(j); };
  let t; const aviso = (txt, ms = 1800) => { let a = $('aviso'); if (!a) { a = document.createElement('div'); a.id = 'aviso'; a.setAttribute('role', 'status'); document.body.append(a); } a.textContent = txt; a.style.opacity = 1; clearTimeout(t); t = setTimeout(() => a.style.opacity = 0, ms); };
  const compartilha = async (txt, caminho) => {
    const base = C.url || (window.top === window && location.protocol !== 'file:' ? new URL('../../', location.href).href : '');
    const full = txt + '\nJogos O Liberal' + (base ? '\n' + new URL('jogos/' + caminho + (caminho.includes('#') ? '' : '/'), base).href : '');
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches && window.top === window) return await navigator.share({ text: full }); await navigator.clipboard.writeText(full); aviso('Resultado copiado'); }
    catch (e) { if (e.name !== 'AbortError') aviso('Não deu para copiar'); } };
  const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
  // expressões do LibBot: '' (normal), 'festa', 'triste' ou 'pensando'
  const rosto = h => MARCA + 'libbot-rosto' + (h ? '-' + h : '') + '.webp';
  const fim = ({ titulo, texto, jogo, partilha, humor = 'festa', caminho = jogo, extra }) => { const p = placar(jogo); let d = $('fim'); if (!d) { d = document.createElement('dialog'); d.id = 'fim'; document.body.append(d); }
    d.innerHTML = '<img class="rosto ' + humor + '" src="' + rosto(humor) + '" alt="LibBot"><h2></h2><p></p><div class="nums"><span><b>' + p.seq + '</b>sequência</span><span><b>' + p.melhor + '</b>melhor</span><span><b>' + p.vezes + '</b>jogados</span></div><div class="acoes">' + (extra ? '<button class="btn" id="ex"></button>' : '') + '<button class="btn' + (extra ? ' claro' : '') + '" id="cp">Compartilhar</button><button class="btn claro" id="fc">Fechar</button></div>';
    d.querySelector('h2').textContent = titulo; d.querySelector('p').textContent = texto; $('cp').onclick = () => { d.close(); compartilha(partilha, caminho); }; if (extra) { $('ex').textContent = extra.texto; $('ex').onclick = () => { d.close(); extra.acao(); }; } $('fc').onclick = () => d.close(); if (!d.open) d.showModal(); };
  document.querySelectorAll('[data-plataforma]').forEach(e => e.textContent = C.plataforma);
  document.querySelectorAll('[data-jornal]').forEach(e => e.textContent = C.jornal);
  document.querySelectorAll('[data-numero]').forEach(e => e.textContent = numero);
  // o LibBot apresenta as regras de cada jogo
  document.querySelectorAll('#aju').forEach(d => d.insertAdjacentHTML('afterbegin', '<img class="rosto" src="' + MARCA + 'libbot-rosto.webp" alt="LibBot">'));
  // dentro de outra página (prévia), voltar fecha o jogo em vez de navegar
  if (window.parent !== window) document.querySelectorAll('[data-volta]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); parent.postMessage('intervalo:voltar', '*'); }));
  // virou o dia com a página aberta: recarrega ao voltar para ela. Nos jogos livres não, para não perder a partida em andamento
  const livre = /\/(rota-do-acai|voo-do-guara|jogo-da-velha)\//.test(location.pathname);
  document.addEventListener('visibilitychange', () => { if (!livre && !document.hidden && new Date().toDateString() !== agora.toDateString()) location.reload(); });
  window.Intervalo = { numero, hoje, sorteio, embaralha, le, grava, placar, registra, aviso, compartilha, fim, rosto, plural, $ };
})();
