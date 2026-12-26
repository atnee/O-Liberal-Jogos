// Gera um sudoku com solução única a partir de um sorteio com semente.
const Sudoku = (() => {
  const Q = i => Math.floor(i / 27) * 3 + Math.floor(i % 9 / 3);
  const bits = n => { let c = 0; while (n) { n &= n - 1; c++; } return c; };
  function resolve(g, limite, ordem) { // conta soluções até o limite; guarda a primeira
    const L = Array(9).fill(0), C = Array(9).fill(0), B = Array(9).fill(0); let n = 0, sol = null; g = [...g];
    for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i]; L[i / 9 | 0] |= b; C[i % 9] |= b; B[Q(i)] |= b; }
    (function passo() {
      let k = -1, menos = 10, livre = 0;
      for (let i = 0; i < 81; i++) if (!g[i]) { const m = 1022 & ~(L[i / 9 | 0] | C[i % 9] | B[Q(i)]), c = bits(m); if (c < menos) { menos = c; k = i; livre = m; if (c < 2) break; } }
      if (k < 0) { n++; sol ??= [...g]; return; }
      for (const d of ordem) { const b = 1 << d; if (!(livre & b)) continue; g[k] = d; L[k / 9 | 0] |= b; C[k % 9] |= b; B[Q(k)] |= b; passo(); g[k] = 0; L[k / 9 | 0] &= ~b; C[k % 9] &= ~b; B[Q(k)] &= ~b; if (n >= limite) return; }
    })();
    return { n, sol };
  }
  function gera(r, embaralha, pistas) {
    const um = [1, 2, 3, 4, 5, 6, 7, 8, 9], g = Array(81).fill(0);
    embaralha(um, r).forEach((d, i) => g[i] = d); // primeira linha sorteada
    const sol = resolve(g, 1, embaralha(um, r)).sol, p = [...sol]; let c = 81;
    // embaralha linhas e colunas dentro das faixas para variar
    const ix = () => embaralha([0, 1, 2], r).flatMap(b => embaralha([0, 1, 2], r).map(x => b * 3 + x)), l = ix(), k = ix(), s = sol.map((_, i) => sol[l[i / 9 | 0] * 9 + k[i % 9]]);
    s.forEach((v, i) => p[i] = v);
    for (const i of embaralha([...Array(41).keys()], r)) { const j = 80 - i, a = p[i], b = p[j], q = i === j ? 1 : 2; if (c - q < pistas) continue; p[i] = p[j] = 0; if (resolve(p, 2, um).n > 1) { p[i] = a; p[j] = b; } else c -= q; }
    return { pistas: p, solucao: s };
  }
  return { gera, resolve, Q };
})();
