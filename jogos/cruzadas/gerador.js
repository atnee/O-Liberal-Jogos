// Monta uma cruzada a partir do banco. Devolve { L, C, itens: [{p, dica, x, y, v, n}] }, em que v = 1 é vertical.
const Cruzadas = (() => {
  const sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), M = 11;
  function tenta(cand, r, alvo) {
    const g = new Map(), k = (x, y) => y * 100 + x, itens = [], em = (x, y) => g.get(k(x, y));
    let x0 = 50, x1 = 50, y0 = 50, y1 = 50;
    // valida a posição: letras coincidem nos cruzamentos e nada encosta de lado
    const cabe = (p, x, y, v) => { const dx = v ? 0 : 1, dy = v ? 1 : 0, n = p.length; if (em(x - dx, y - dy) || em(x + dx * n, y + dy * n)) return 0; let c = 0;
      for (let i = 0; i < n; i++) { const X = x + dx * i, Y = y + dy * i, l = em(X, Y); if (l) { if (l !== p[i]) return 0; c++; } else if (em(X + dy, Y + dx) || em(X - dy, Y - dx)) return 0; }
      return Math.max(x1, x + dx * (n - 1)) - Math.min(x0, x) < M && Math.max(y1, y + dy * (n - 1)) - Math.min(y0, y) < M ? c : 0; };
    const poe = (o, x, y, v) => { const dx = v ? 0 : 1, dy = v ? 1 : 0; [...o.p].forEach((l, i) => g.set(k(x + dx * i, y + dy * i), l)); itens.push({ ...o, x, y, v }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + dx * (o.p.length - 1)); y1 = Math.max(y1, y + dy * (o.p.length - 1)); };
    poe(cand[0], 50, 50, 0); let resto = cand.slice(1), cruz = 0;
    for (let volta = 0; volta < 3 && itens.length < alvo; volta++) resto = resto.filter(o => { if (itens.length >= alvo) return true; let bom = null, nota = 0;
      for (const [q, l] of g) { const X = q % 100, Y = q / 100 | 0; for (let i = 0; i < o.p.length; i++) if (o.p[i] === l) for (const v of [0, 1]) { const x = v ? X : X - i, y = v ? Y - i : Y, c = cabe(o.p, x, y, v); if (c && c + r() * .5 > nota) { nota = c + r() * .5; bom = [x, y, v, c]; } } }
      if (!bom) return true; poe(o, bom[0], bom[1], bom[2]); cruz += bom[3]; return false; });
    return { nota: itens.length * 3 + cruz * 2 - Math.abs((x1 - x0) - (y1 - y0)) * .3, itens, x0, y0, C: x1 - x0 + 1, L: y1 - y0 + 1 };
  }
  function gera(banco, numero, sorteio, embaralha) {
    // o banco é dividido em duas metades fixas, percorridas em blocos: uma palavra só volta depois que a outra metade passa
    const B = 40, meio = banco.length >> 1, dias = Math.max(1, Math.floor(meio / B)), volta = Math.floor((numero - 1) / dias), ini = (numero - 1) % dias * B;
    const todas = embaralha(banco, sorteio('cruz-metades')), metade = volta % 2 ? todas.slice(meio) : todas.slice(0, meio);
    const bloco = embaralha(metade, sorteio('cruz-banco' + volta)).slice(ini, ini + B).map(([o, dica]) => ({ o, p: sem(o), dica })), r = sorteio('cruz' + numero);
    let m = null; for (let t = 0; t < 40; t++) { const longas = embaralha(bloco, r).sort((a, b) => (b.p.length > 5) - (a.p.length > 5)), a = tenta(longas, r, 12); if (!m || a.nota > m.nota) m = a; }
    const itens = m.itens.map(i => ({ ...i, x: i.x - m.x0, y: i.y - m.y0 })).sort((a, b) => a.y - b.y || a.x - b.x || a.v - b.v);
    let n = 0, ult = ''; for (const i of itens) { const c = i.x + ',' + i.y; if (c !== ult) n++; ult = c; i.n = n; }
    return { L: m.L, C: m.C, itens };
  }
  return { gera, sem };
})();
