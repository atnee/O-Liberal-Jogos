// Ranking de fliperama: os 20 melhores de cada jogo, com nome. Fica guardado neste aparelho.
const Ranking = (() => {
  const I = Intervalo, MAX = 20, NOME = 10, lista = j => { const l = I.le('ranking:' + j, []); return Array.isArray(l) ? l : []; };
  // posição que a pontuação alcança (1 a 20) ou 0. No empate, quem chegou primeiro fica na frente
  const posicao = (j, p) => { if (!(p > 0)) return 0; const n = lista(j).filter(x => x.p >= p).length + 1; return n <= MAX ? n : 0; };
  const limpa = s => s.normalize('NFC').toUpperCase().replace(/[^\p{Script=Latin}0-9 ]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, NOME);
  // nome impróprio, mesmo com números no lugar de letras, espaços no meio ou letras repetidas
  const TROCA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g' };
  // nomes e sobrenomes de verdade que contêm um trecho bloqueado
  const PODE = new Set(['rolando', 'rolanda', 'picanco', 'picasso', 'picarelli', 'pintora']), semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const feio = s => { const base = semAcento(s.toLowerCase()).split(' ').filter(p => !PODE.has(p)).join(' ').replace(/[0-9]/g, d => TROCA[d] ?? ''), partes = base.split(' '), junto = partes.join(''), unico = junto.replace(/(.)\1+/g, '$1');
    if ([...partes, junto, unico].some(p => p && Improprias.nunca(p))) return true;
    for (const t of new Set([junto, unico])) for (let a = 0; a < t.length; a++) for (let b = a + 4; b <= t.length; b++) if (Improprias.nunca(t.slice(a, b))) return true; return false; };
  const grava = (j, nome, p) => { const l = lista(j), i = posicao(j, p) - 1; if (i < 0) return -1; l.splice(i, 0, { n: nome, p }); I.grava('ranking:' + j, l.slice(0, MAX)); I.grava('ranking-nome', nome); return i; };

  document.head.insertAdjacentHTML('beforeend', `<style>
#rkg{border:0;border-radius:22px;padding:18px 18px 16px;width:min(400px,calc(100vw - 28px));max-height:calc(100dvh - 24px);background:#0a2c6b;color:#fff6dc;text-align:center;box-shadow:0 0 0 4px #ffd23f;font:800 17px/1.35 Nunito,system-ui,sans-serif}
#rkg:not([open]){display:none}#rkg[open]{display:flex;flex-direction:column;align-items:center;gap:10px}#rkg::backdrop{background:#071633c4}
#rkg img{width:74px;height:auto;flex:none}#rkg h2{margin:0;font:400 30px/1.05 "Lilita One",Impact,sans-serif;color:#ffd23f}#rkg p{margin:0}
#rkg form{display:flex;flex-direction:column;gap:10px;width:100%;align-items:center}
#rkg input{width:100%;max-width:300px;height:58px;border:3px solid #ffd23f;border-radius:14px;background:#071633;color:#fff;text-align:center;font:400 30px/1 "Lilita One",Impact,sans-serif;text-transform:uppercase;letter-spacing:2px;-webkit-user-select:text;user-select:text}
#rkg .er{min-height:23px;color:#ffb8a8;font-size:15px}#rkg .bs{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;flex:none}
#rkg button{font:400 19px/1 "Lilita One",Impact,sans-serif;min-height:48px;padding:0 22px;border:0;border-radius:14px;background:#ffd23f;color:#0a2c6b;cursor:pointer;box-shadow:0 4px 0 #b87d12}#rkg .cl{background:#fff6dc;box-shadow:0 4px 0 #b9a779}
#rkg ol{list-style:none;margin:0;padding:0 4px 0 0;width:100%;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;flex:1 1 auto;min-height:90px}
#rkg li{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:8px;padding:6px 12px;border-radius:10px;text-align:left;font:400 20px/1.2 "Lilita One",Impact,sans-serif}
#rkg li:nth-child(odd){background:#ffffff12}#rkg li i{font-style:normal;color:#93d4ef}#rkg li:nth-child(-n+3) i{color:#ffd23f}#rkg li.eu{background:#ffd23f;color:#0a2c6b}#rkg li.eu i{color:#0a2c6b}#rkg li.vz{opacity:.45}
#rkg small{font-size:14px;color:#d5e3f8}
.rk{background:none!important;box-shadow:none!important;color:inherit!important;font:inherit!important;text-decoration:underline;min-height:44px!important;padding:0 14px!important;margin:0!important;border:0;cursor:pointer}
@media(max-height:480px){#rkg img{display:none}#rkg{padding:12px 16px}#rkg h2{font-size:24px}#rkg input{height:48px}}</style>`);
  let d; const abre = () => { if (!d) { d = document.createElement('dialog'); d.id = 'rkg'; document.body.append(d);
    d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('keyup', e => e.stopPropagation()); } // o que se digita aqui não chega ao jogo
    if (!d.open) d.showModal(); return d; };
  const pts = n => n.toLocaleString('pt-BR');
  function mostra(j, eu = -1) { abre(); const l = lista(j); d.innerHTML = `<h2>Os ${MAX} melhores</h2><ol tabindex="0" aria-label="Ranking"></ol><small>Ranking deste aparelho</small><div class="bs"><button type="button">Fechar</button></div>`;
    const ol = d.querySelector('ol'); for (let i = 0; i < MAX; i++) { const x = l[i], li = document.createElement('li'); li.className = (i === eu ? 'eu' : '') + (x ? '' : ' vz'); for (const [tag, t] of [['i', i + 1 + 'º'], ['span', x ? x.n : '. . .'], ['b', x ? pts(x.p) : '']]) { const e = document.createElement(tag); e.textContent = t; li.append(e); } ol.append(li); }
    const b = d.querySelector('button'); b.onclick = () => d.close(); b.focus({ preventScroll: true }); const m = ol.children[eu]; if (m) ol.scrollTop = m.offsetTop - ol.offsetTop - ol.clientHeight / 2 + 20; }
  // fim de partida: se a pontuação entrou nos 20 melhores, pede o nome e mostra a lista
  function fim(j, p) { const pos = posicao(j, p); if (!pos) return; abre(); const nasceu = performance.now(), cedo = () => performance.now() - nasceu < 450;
    d.innerHTML = `<img src="${I.rosto('festa')}" alt="LibBot"><h2>${pos === 1 ? 'Primeiro lugar!' : `Você ficou em ${pos}º!`}</h2><p>${I.plural(p, 'ponto', 'pontos').replace(/^\d+/, pts(p))}. Coloque seu nome no ranking.</p><form><input maxlength="${NOME}" aria-label="Seu nome no ranking" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" placeholder="SEU NOME"><span class="er" role="alert"></span><div class="bs"><button>Gravar</button><button type="button" class="cl">Agora não</button></div></form>`;
    const c = d.querySelector('input'), er = d.querySelector('.er'); c.value = limpa(I.le('ranking-nome', '') + ''); c.oninput = () => { er.textContent = ''; const v = limpa(c.value); if (v !== c.value.toUpperCase()) c.value = v; }; if (!matchMedia('(pointer:coarse)').matches) { c.focus(); c.select(); }
    d.querySelector('.cl').onclick = () => { if (!cedo()) d.close(); };
    d.querySelector('form').onsubmit = e => { e.preventDefault(); if (cedo()) return; const n = limpa(c.value).trim(); if (!/\p{L}/u.test(n)) { er.textContent = 'Digite um nome com letras.'; return c.focus(); } if (feio(n)) { er.textContent = 'Escolha outro nome, por favor.'; c.select(); return; } c.blur(); mostra(j, grava(j, n, p)); }; }
  return { fim, mostra, posicao, feio, limpa, lista };
})();
