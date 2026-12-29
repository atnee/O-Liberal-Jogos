// ===== Ajustes de dificuldade (a altura da cena vale 600)
const CFG = { gravidade: 1450, impulso: 415, vel: 160, velMax: 235, vao: 190, vaoMin: 142, espaco: 245, larg: 64 };
const I = Intervalo, $ = I.$, cv = $('c'), g = cv.getContext('2d'), CH = 540, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
let LW = 400, esc = 1, modo = 'menu', S, best = I.le('guara-recorde', 0), aberta = 0;
function novo() { S = { y: 270, vy: 0, x: 0, pts: 0, obs: [], asa: 0, t: 0 }; }
const bx = () => Math.min(LW * .3, 230);
const vao = n => Math.max(CFG.vaoMin, CFG.vao - n * 1.6), vel = n => Math.min(CFG.velMax, CFG.vel + n * 2.2);
function passo(dt) {
  if (modo === 'pausa') return;
  S.t += dt; S.asa += dt * (S.vy < 0 ? 22 : 8);
  if (modo === 'menu') { S.x += 90 * dt; S.y = 285 + Math.sin(S.t * 2.4) * 12; return; }
  if (modo === 'fim') { S.vy += CFG.gravidade * dt; S.y = Math.min(CH + 6, S.y + S.vy * dt); return; }
  S.vy = Math.min(620, S.vy + CFG.gravidade * dt); S.y += S.vy * dt; const d = vel(S.pts) * dt; S.x += d; S.obs.forEach(o => o.x -= d);
  const u = S.obs.at(-1); if (!u || u.x < LW + 40 - CFG.espaco) { const v = vao(S.pts), ant = u ? u.c : 270, c = Math.max(70 + v / 2, Math.min(CH - 60 - v / 2, ant + (Math.random() * 2 - 1) * 190)); S.obs.push({ x: Math.max(LW + 40, u ? u.x + CFG.espaco : bx() + 330), c, v, s: Math.random() * 99 }); }
  if (S.obs[0].x < -90) S.obs.shift();
  const X = bx(), r = 13;
  for (const o of S.obs) { if (!o.ok && o.x + CFG.larg / 2 < X) { o.ok = 1; S.pts++; $('pt').textContent = S.pts; som(620 + S.pts % 6 * 55, .09, 'triangle'); }
    if (Math.abs(o.x - X) < CFG.larg / 2 + r - 3 && (S.y - r < o.c - o.v / 2 || S.y + r > o.c + o.v / 2)) return bateu(); }
  if (S.y > CH - r) return bateu(); if (S.y < 8) { S.y = 8; S.vy = Math.max(0, S.vy); }
}
function bate() { if (modo !== 'jogo') return; S.vy = -CFG.impulso; S.asa = 0; som(330, .07, 'sine', 460); }
function bateu() { modo = 'fim'; S.vy = -260; som(180, .3, 'sawtooth', 60); I.registra('voo-do-guara'); const rec = S.pts > best; if (rec) { best = S.pts; I.grava('guara-recorde', best); }
  setTimeout(() => { $('tit').textContent = I.plural(S.pts, 'ponto', 'pontos'); $('txt').textContent = rec ? 'Novo recorde!' : `Seu recorde: ${best}.`; $('lb').src = I.rosto(rec ? 'festa' : 'triste'); $('lb').className = rec ? 'festa' : 'triste'; $('ir').textContent = 'Voar de novo'; $('cop').hidden = false; $('pt').hidden = true; $('tela').hidden = false; aberta = performance.now(); $('ir').focus({ preventScroll: true }); const p = S.pts; setTimeout(() => modo === 'fim' && Ranking.fim('voo-do-guara', p), 600); }, 650); }
$('rk').onclick = () => Ranking.mostra('voo-do-guara');
function pausa() { if (modo !== 'jogo') return; modo = 'pausa'; $('tit').textContent = 'Pausa'; $('txt').textContent = 'O guará espera por você.'; $('lb').src = I.rosto('pensando'); $('lb').className = 'pensando'; $('ir').textContent = 'Continuar'; $('cop').hidden = true; $('tela').hidden = false; $('ir').focus({ preventScroll: true }); }
function comeca() { if (modo === 'fim' && performance.now() - aberta < 500) return; liga(); if (modo === 'pausa') { modo = 'jogo'; $('tela').hidden = true; $('ir').blur(); return bate(); } novo(); modo = 'jogo'; $('pt').textContent = 0; $('pt').hidden = false; $('tela').hidden = true; $('ir').blur(); bate(); }
// ===== Desenho
const h = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
const el = (c, x, y, a, b, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
const camada = (k, passo, f) => { const o = S.x * k; for (let i = Math.floor(o / passo) - 1; i * passo - o < LW + passo; i++) f(i * passo - o, i); };
function guara(x, y, r) { g.save(); g.translate(x, y); g.rotate(r); const a = Math.sin(S.asa * 1.0);
  g.strokeStyle = '#e58a6a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, 7); g.lineTo(-32, 13); g.moveTo(-8, 9); g.lineTo(-29, 17); g.stroke();
  g.fillStyle = '#c22a1f'; g.beginPath(); g.moveTo(-14, -3); g.lineTo(-31, -4); g.lineTo(-27, 5); g.lineTo(-10, 7); g.fill();
  el('#ee4630', 0, 1, 19, 11.5, -.12); el('#ff7257', 3, 5, 13, 5.5, -.12);
  g.strokeStyle = '#ee4630'; g.lineWidth = 8.5; g.beginPath(); g.moveTo(12, -3); g.quadraticCurveTo(20, -5, 23, -12); g.stroke(); el('#ee4630', 24, -14, 8, 7);
  g.strokeStyle = '#3b2a35'; g.lineWidth = 3.8; g.beginPath(); g.moveTo(30, -14); g.quadraticCurveTo(46, -13, 49, 1); g.stroke(); el('#fff', 26, -16, 2.8, 2.8); el('#1d1020', 26.8, -16, 1.5, 1.5);
  g.save(); g.translate(-1, -4); g.scale(1, a); g.fillStyle = '#c93324'; g.beginPath(); g.moveTo(9, 0); g.quadraticCurveTo(-2, -32, -26, -36); g.quadraticCurveTo(-22, -10, -9, 3); g.fill(); g.fillStyle = '#241428'; g.beginPath(); g.moveTo(-26, -36); g.quadraticCurveTo(-16, -34, -11, -29); g.lineTo(-22, -21); g.fill(); g.restore(); g.restore(); }
function copa(x, y, w, s, vira) { for (let i = 0; i < 6; i++) el(['#0e5c3a', '#116a43', '#17804f'][i % 3], x + (i - 2.5) * w * .19, y + vira * (h(s + i) * 9 - 2), w * .23, 17 + h(s + i * 3) * 5); for (let i = 0; i < 4; i++) el('#2fa866', x + (i - 1.7) * w * .2, y - 6 + h(s + i * 7) * 4, w * .1, 6); }
function tronco(x, y0, y1, w) { g.fillStyle = '#7a5c46'; g.fillRect(x - w / 2, y0, w, y1 - y0); g.fillStyle = '#5a4236'; g.fillRect(x + w * .14, y0, w * .36, y1 - y0); g.fillStyle = '#a07e62'; g.fillRect(x - w / 2 + 4, y0, 4, y1 - y0); }
function desenha() {
  g.setTransform(esc, 0, 0, esc, 0, 0); let q = g.createLinearGradient(0, 0, 0, 430); q.addColorStop(0, '#2aa5b8'); q.addColorStop(.6, '#9adfd2'); q.addColorStop(1, '#ffe9b8'); g.fillStyle = q; g.fillRect(0, 0, LW, 600);
  el('#fff3c933', LW * .72, 150, 92, 92); el('#fff6d6', LW * .72, 150, 58, 58);
  camada(.08, 330, (x, i) => { const y = 70 + h(i) * 130, w = 60 + h(i + 5) * 50; g.fillStyle = '#ffffffb0'; g.beginPath(); g.ellipse(x, y, w, 13, 0, 0, 7); g.ellipse(x - w * .25, y - 11, w * .4, 15, 0, 0, 7); g.ellipse(x + w * .3, y - 7, w * .34, 11, 0, 0, 7); g.fill(); });
  camada(.16, 74, (x, i) => el('#7fc4ab', x, 432, 62, 52 + h(i) * 46)); camada(.3, 58, (x, i) => el('#3f9c7c', x, 446, 46, 30 + h(i + 9) * 34));
  // rio e casas de palafita
  q = g.createLinearGradient(0, 440, 0, 600); q.addColorStop(0, '#6fc7bb'); q.addColorStop(1, '#1c7d83'); g.fillStyle = q; g.fillRect(0, 440, LW, 160);
  camada(.45, 640, (x, i) => { const c = ['#ff9d5c', '#ffd23f', '#e96a8d'][((i % 3) + 3) % 3]; g.fillStyle = '#5a4236'; for (const d of [6, 46, 88]) g.fillRect(x + d, 440, 5, 34); g.fillStyle = c; g.fillRect(x, 398, 100, 44); g.fillStyle = '#0a2c6b'; g.fillRect(x + 40, 410, 20, 32); g.fillStyle = '#fff6dc'; g.fillRect(x + 11, 411, 18, 16); g.fillRect(x + 71, 411, 18, 16); g.fillStyle = '#8a3b2c'; g.beginPath(); g.moveTo(x - 10, 400); g.lineTo(x + 50, 368); g.lineTo(x + 110, 400); g.fill(); g.fillStyle = '#7a5c46'; g.fillRect(x - 12, 441, 124, 5); });
  g.fillStyle = '#ffffff66'; camada(.6, 96, (x, i) => { g.fillRect(x, 470 + h(i) * 50, 26 + h(i + 2) * 26, 2.5); });
  for (const o of S.obs) { const a = o.c - o.v / 2, b = o.c + o.v / 2, w = CFG.larg; tronco(o.x, -5, a - 12, w * .55); copa(o.x, a - 17, w * 1.12, o.s, -1); tronco(o.x, b + 12, CH + 8, w * .55);
    g.strokeStyle = '#5a4236'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(o.x + d * 12, CH - 34); g.quadraticCurveTo(o.x + d * 32, CH - 26, o.x + d * 36, CH + 10); } g.stroke(); copa(o.x, b + 18, w * 1.12, o.s + 4, 1); }
  // margem
  g.fillStyle = '#5b3d33'; g.fillRect(0, CH, LW, 60); g.fillStyle = '#2f8f55'; g.fillRect(0, CH, LW, 11); camada(1, 22, (x, i) => { g.fillStyle = i & 1 ? '#3fae69' : '#247a48'; g.beginPath(); g.moveTo(x, CH + 4); g.lineTo(x + 6, CH - 7 - h(i) * 7); g.lineTo(x + 12, CH + 4); g.fill(); }); camada(1, 60, (x, i) => el('#744f41', x, CH + 34 + h(i) * 14, 13, 4));
  guara(bx(), S.y, modo === 'menu' ? 0 : Math.max(-.4, Math.min(1.1, S.vy / 620)));
}
// ===== Som
let A, mudo = false; function liga() { if (!A) try { A = new (window.AudioContext || webkitAudioContext)(); } catch {} A?.resume(); }
function som(f, d, tipo, ate) { if (!A || mudo) return; const o = A.createOscillator(), v = A.createGain(), t = A.currentTime; o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + d); v.gain.setValueAtTime(.1, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(A.destination); o.start(); o.stop(t + d); }
// ===== Controles e laço
const toque = matchMedia('(pointer:coarse)').matches; $('txt').textContent = `${toque ? 'Toque na tela' : 'Aperte espaço ou clique'} para bater as asas e passe entre as árvores do mangue.${best ? ` Seu recorde: ${best}.` : ''}`;
$('ir').onclick = comeca; $('cop').onclick = () => I.compartilha(`Fiz ${I.plural(S.pts, 'ponto', 'pontos')} no Voo do Guará. Consegue mais?`, 'voo-do-guara');
$('som').onclick = e => { mudo = !mudo; $('onda').style.display = mudo ? 'none' : ''; $('som').blur(); };
cv.addEventListener('pointerdown', bate); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', pausa); document.addEventListener('visibilitychange', () => document.hidden && pausa());
addEventListener('keydown', e => { if (/^(p|P|Escape)$/.test(e.key) && !e.repeat) return modo === 'pausa' ? comeca() : pausa(); if (!/^( |ArrowUp|w|W|Enter)$/.test(e.key) || e.repeat) return; if (modo === 'jogo') { e.preventDefault(); bate(); } else if (!$('tela').hidden && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); comeca(); } });
function tam() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; esc = cv.height / 600; LW = cv.width / esc; } addEventListener('resize', tam); tam(); novo();
let ult = 0, sobra = 0; function quadro(ms) { sobra += Math.min(.1, (ms - ult) / 1000 || 0); ult = ms; while (sobra >= 1 / 120) { if (!(calmo && modo === 'menu')) passo(1 / 120); sobra -= 1 / 120; } desenha(); requestAnimationFrame(quadro); } requestAnimationFrame(quadro);
