# posição. — frontend

Interface do módulo de estoque. React + Vite, mobile-first, identidade visual
inspirada na sinalização de armazém (azul de coluna porta-pallet, laranja de
longarina, dados em fonte monoespaçada).

> "posição." é um nome provisório — troque a marca em `src/components/Layout.jsx`,
> `src/pages/Login.jsx` e `index.html`.

## Telas

- **Movimentar** — a tela do operador: entrada, saída, transferência e ajuste,
  com leitura de código de barras pela câmera do celular (substitui o coletor)
- **Saldos** — a tela do gestor: onde está cada produto, posição por posição
- **Histórico** — trilha imutável de tudo que aconteceu
- **Produtos / Endereços** — cadastros, com o mapa do armazém agrupado por rua

## Rodar localmente

```bash
npm install
cp .env.example .env        # aponte VITE_API_URL para a API (padrão: localhost:8000)
npm run dev
```

Abra `http://localhost:5173`. A API precisa estar rodando (backend estoque-saas).

## Deploy gratuito (Vercel)

1. Suba este repositório no GitHub (separado do backend)
2. Em vercel.com → "Add New Project" → importe o repo — o Vite é detectado sozinho
3. Em "Environment Variables", adicione `VITE_API_URL` com a URL da API no Railway
4. Deploy. A cada `git push`, novo deploy automático

Netlify e Cloudflare Pages funcionam da mesma forma. Todos têm plano gratuito
suficiente para produção inicial.

> Importante: depois do deploy, atualize `CORS_ORIGINS` no backend (Railway)
> com o domínio do frontend, ex.: `https://posicao.vercel.app`

## Observações técnicas

- Leitor de câmera (`html5-qrcode`) carregado sob demanda — a tela inicial fica leve
- A câmera só funciona em HTTPS ou localhost (exigência dos navegadores);
  em produção na Vercel isso já é automático
- Sessão via JWT no localStorage; 401 redireciona para o login
