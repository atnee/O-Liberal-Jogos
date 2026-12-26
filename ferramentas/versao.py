"""Marca cada .js e .css nas páginas com a versão do conteúdo (arquivo.js?v=abc123).
Assim o navegador nunca junta uma página nova com um arquivo antigo que tinha guardado.
Rodar na raiz do site antes de publicar qualquer mudança: python ferramentas/versao.py"""
import hashlib, re
from pathlib import Path

for p in sorted(Path('.').rglob('*.html')):
    if p.parts[0] == 'ferramentas': continue
    def marca(m):
        f = p.parent / m[2]
        return f'{m[1]}"{m[2]}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:8]}"'
    s = p.read_bytes().decode('utf-8')
    n = re.sub(r'\b(src=|href=)"(?!https?:|//)([^"?]+\.(?:js|css))(?:\?v=\w+)?"', marca, s)
    if n != s: p.write_bytes(n.encode('utf-8')); print('atualizada', p)
