# CRUA — Site institucional + catálogo

Site simples e responsivo pra apresentar a coleção de camisetas, com painel
administrativo para você cadastrar/editar/remover produtos sem mexer em código.

**Importante:** troquei o nome da marca, WhatsApp e Instagram por
placeholders (`CRUA`, `5511999999999`, `crua.oficial`). Edite isso em
`public/js/config.js` antes de publicar — é o único lugar que precisa mudar.

## Estrutura

```
crua-site/
├── public/              → site estático (frontend)
│   ├── index.html        → página inicial
│   ├── catalogo.html      → catálogo completo
│   ├── sobre.html         → sobre a marca
│   ├── contato.html       → contato
│   ├── admin.html         → painel administrativo (login + CRUD)
│   ├── css/style.css
│   ├── js/
│   │   ├── config.js      → nome da marca, WhatsApp, Instagram (EDITE AQUI)
│   │   ├── main.js        → lógica das páginas públicas
│   │   └── admin.js       → lógica do painel
│   └── img/uploads/       → fotos enviadas pelo painel (criada automaticamente)
└── server/               → backend (Node + Express)
    ├── server.js
    ├── routes/            → rotas de produtos e login
    ├── middleware/         → proteção do painel
    ├── data/products.json → "banco de dados" dos produtos (arquivo JSON)
    └── .env.example        → copie para .env e configure a senha do painel
```

## Como funciona o botão "Comprar"

Ao clicar em "Comprar", abre um formulário pra escolher o tamanho e escrever
uma observação. Depois disso:

- **WhatsApp**: abre uma conversa já com a mensagem pronta (nome da peça,
  tamanho e observação).
- **Instagram**: o Instagram não permite pré-preencher uma mensagem de
  Direct por link público, então o site copia a mensagem pra área de
  transferência e abre seu perfil — a pessoa só precisa colar. Se isso for
  um problema, me avise que dá pra tirar o botão do Instagram e deixar só
  o WhatsApp.

## Rodando localmente

```bash
cd server
npm install
cp .env.example .env
# edite o .env e defina ADMIN_PASSWORD e SESSION_SECRET
npm start
```

Acesse `http://localhost:3000`. O painel fica em `http://localhost:3000/admin.html`.

## Publicando em um VPS (Nginx + processo Node)

1. Suba a pasta `crua-site` inteira pro servidor.
2. No servidor: `cd server && npm install --production`.
3. Configure o `.env` com uma senha forte e `SESSION_SECRET` aleatório.
4. Rode o processo com um gerenciador (recomendado: **pm2**):
   ```bash
   npm install -g pm2
   pm2 start server.js --name crua-site
   pm2 save
   ```
5. Configure o Nginx como proxy reverso pra porta 3000 (exemplo abaixo).
6. Configure HTTPS (ex: Certbot/Let's Encrypt) e depois descomente
   `cookie.secure = true` em `server/server.js`.

### Exemplo de configuração Nginx

```nginx
server {
    listen 80;
    server_name seudominio.com.br www.seudominio.com.br;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Checklist do briefing

- [x] Site simples, responsivo, sem e-commerce
- [x] Página inicial com identidade visual
- [x] Catálogo com foto, descrição, preço e tamanhos
- [x] Botão "Comprar" → WhatsApp + Instagram com mensagem pré-preenchida
      (ver observação sobre a limitação do Instagram acima)
- [x] Páginas Sobre e Contato
- [x] Painel admin pra gerenciar produtos sem código
- [x] Desenvolvimento personalizado (sem WordPress/Wix)
- [x] Hospedável em VPS padrão (Nginx/Apache + processo Node)
- [ ] Teste de performance (Lighthouse ≤3s em 4G) — recomendo rodar isso
      já no ar em produção, com imagens reais comprimidas; sem isso o
      número não é representativo.
