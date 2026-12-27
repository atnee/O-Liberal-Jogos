// Confere se nenhum jogo tem palavra imprópria. Uso: node ferramentas/confere-palavras.mjs [--bloquear palavra ...]
import fs from 'node:fs'; import vm from 'node:vm';
const R = new URL('..', import.meta.url), ler = p => fs.readFileSync(new URL(p, R), 'utf8'), roda = (src, v) => vm.runInNewContext(src + `;(${v})`, { console });
const F = 'comum/improprias.js'; let filtro = ler(F); const novas = process.argv.slice(process.argv.indexOf('--bloquear') + 1);
if (process.argv.includes('--bloquear')) { const I = roda(filtro, 'Improprias'); for (const p of novas) if (!I.nunca(p)) filtro = filtro.replace(/(NUNCA = new Set\('[^']*)/, `$1 ${I.codigo(p)}`); fs.writeFileSync(new URL(F, R), filtro); console.log('Bloqueadas:', novas.length, '(rode também python ferramentas/versao.py)'); }
const I = roda(filtro, 'Improprias'), erros = [], ve = (onde, p, f) => { if (I[f](p)) erros.push(`${onde}: ${p}`); };
// usos legítimos, conferidos à mão: "força" sem cedilha e o rio Negro
const PODE = new Set(['Negro']);
const { RESPOSTAS, EXTRAS, ACEITAS } = roda(ler('jogos/palavra/palavras.js'), '{RESPOSTAS,EXTRAS,ACEITAS}');
[...RESPOSTAS, ...EXTRAS].forEach(p => ve('Palavra do dia', p, 'evita')); ACEITAS.match(/.{5}/g).forEach(p => ve('Tentativa aceita', p, 'nunca'));
const BANCO = roda(ler('jogos/cruzadas/banco.js'), 'BANCO'), animais = new Set(['vaca']);
for (const [p, d] of BANCO) { ve('Cruzadas', p, animais.has(p) ? 'nunca' : 'evita'); d.split(/[^\p{L}]+/u).forEach(w => w && ve(`Dica de ${p}`, w, 'nunca')); }
const TEMAS = roda(ler('jogos/caca-palavras/temas.js'), 'TEMAS'); for (const [t, l] of TEMAS) for (const p of l.split(' ')) if (!PODE.has(p)) ve('Caça-palavras', p, 'evita');
// três anos de grades, lidas nas oito direções
const base = ler('comum/base.js'), jogo = ler('jogos/caca-palavras/jogo.js').split("let E = I.le('caca'")[0].replace(/^\{/, '');
const util = roda(base.slice(base.indexOf('  const sorteio ='), base.indexOf('  const le =')), '{sorteio,embaralha}'); let lentas = 0;
for (let d = 1; d <= 1095; d++) { const t = Date.now(), { g, pos } = vm.runInNewContext(`${filtro};${ler('jogos/caca-palavras/temas.js')};${jogo};({g,pos})`, { Intervalo: { $: 0, numero: d, ...util } }); if (Date.now() - t > 400) lentas++;
  if (g.length !== 121 || g.some(c => !/^[A-Z]$/.test(c))) erros.push(`Grade ${d} incompleta`);
  for (let a = 0; a < 121; a++) for (const [x, y] of [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]]) { let s = '', c = []; for (let X = a % 11, Y = a / 11 | 0; X >= 0 && X < 11 && Y >= 0 && Y < 11; X += x, Y += y) { s += g[Y * 11 + X]; c.push(Y * 11 + X); if (s.length > 1 && I.nunca(s) && !pos.some(w => c.every(z => w.includes(z)))) erros.push(`Grade ${d}: ${s}`); } } }
console.log(erros.length ? 'PROBLEMAS:\n' + erros.join('\n') : `Tudo limpo: ${RESPOSTAS.length + EXTRAS.length} respostas, ${ACEITAS.length / 5} tentativas, ${BANCO.length} cruzadas com dicas, ${TEMAS.length} temas e 1095 grades. Grades lentas: ${lentas}.`); process.exit(erros.length ? 1 : 0);
