// Confere o banco das cruzadas e monta um ano de jogos. Uso, na raiz do site: node ferramentas/confere-cruzadas.mjs
import fs from 'fs'; import vm from 'vm';
const raiz = new URL('../', import.meta.url), le = p => fs.readFileSync(new URL(p, raiz), 'utf8'), erros = [], avisos = [];
const banco = vm.runInNewContext(le('jogos/cruzadas/banco.js') + ';BANCO'), Cruzadas = vm.runInNewContext(le('jogos/cruzadas/gerador.js') + ';Cruzadas'), { sem } = Cruzadas;
const palavras = new Map(), dicas = new Map();
banco.forEach((l, i) => { const [p, d] = l, s = sem(p || ''), onde = `linha ${i + 1} (${p})`;
  if (l.length !== 2 || !d?.trim() || p !== p.trim() || d !== d.trim()) erros.push(`${onde}: use palavra|dica, sem espaço sobrando`);
  if (!/^[a-z]{3,10}$/.test(s)) erros.push(`${onde}: precisa ter de 3 a 10 letras, sem espaço nem hífen`);
  if (palavras.has(s)) erros.push(`${onde}: palavra repetida`); palavras.set(s, d);
  if (dicas.has(d)) erros.push(`${onde}: mesma dica de ${dicas.get(d)}`); dicas.set(d, p);
  if (d?.length > 62) avisos.push(`${onde}: dica longa, ${d.length} letras`);
  if (d && sem(d).split(/[^a-z]+/).some(x => x === s || (s.length > 4 && x.length > 4 && x.slice(0, 5) === s.slice(0, 5)))) avisos.push(`${onde}: a dica pode entregar a resposta: ${d}`); });
// mesmo sorteio usado no site
const base = le('comum/base.js'), a = base.indexOf('const sorteio ='), b = base.indexOf('const le =');
if (a < 0 || b < a) throw Error('não achei o sorteio em comum/base.js');
const { sorteio, embaralha } = vm.runInNewContext(base.slice(a, b) + ';({ sorteio, embaralha })');
const ult = new Map(); let menor = 999, min = 99, soma = 0, lento = 0, curtos = 0; const vistas = new Set(), dist = [];
for (let n = 1; n <= 365; n++) { const t = Date.now(), j = Cruzadas.gera(banco, n, sorteio, embaralha); lento = Math.max(lento, Date.now() - t); soma += j.itens.length; min = Math.min(min, j.itens.length); if (j.itens.length < 12) curtos++;
  const g = {}; for (const i of j.itens) { [...i.p].forEach((l, k) => { const q = `${i.x + (i.v ? 0 : k)},${i.y + (i.v ? k : 0)}`; if (g[q] && g[q] !== l) erros.push(`dia ${n}: cruzamento errado`); g[q] = l; });
    if (ult.has(i.p)) { const d = n - ult.get(i.p); menor = Math.min(menor, d); dist.push(d); } ult.set(i.p, n); vistas.add(i.p); }
  if (j.L > 11 || j.C > 11) erros.push(`dia ${n}: grade maior que 11`); }
dist.sort((a, b) => a - b);
console.log(`${banco.length} palavras | 365 dias: ${(soma / 365).toFixed(1)} palavras por jogo (mínimo ${min}; ${curtos} dias com menos de 12), ${vistas.size} usadas no ano, montagem até ${lento} ms`);
console.log(`repetição: a mesma palavra volta em geral depois de ${dist[dist.length >> 1]} dias; o menor intervalo foi ${menor}`);
avisos.forEach(a => console.log('aviso:', a)); erros.forEach(e => console.log('ERRO:', e)); console.log(erros.length ? `${erros.length} erros` : 'nenhum erro'); process.exitCode = erros.length ? 1 : 0;
