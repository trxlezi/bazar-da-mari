# Deploy para testar no celular

## Arquitetura recomendada

- Frontend `Vite + React` no Vercel
- Backend `Flask` no Render

Esse caminho foi escolhido porque o frontend está pronto para Vercel e o backend atual usa SQLite + upload de arquivos, o que é mais seguro fora do runtime serverless puro.

## 1. Publicar o backend no Render

1. Crie uma conta em [Render](https://render.com/).
2. Crie um novo `Web Service` apontando para este repositório.
3. O Render pode ler o arquivo [render.yaml](C:/Users/d-_-b/.config/superpowers/worktrees/bazar-da-mari/codex-catalogo-v1/render.yaml), ou você pode preencher manualmente:

```txt
Root Directory: back-end
Build Command: pip install -r requirements.txt
Start Command: gunicorn app:app
```

4. Configure estas variáveis de ambiente:

```txt
SECRET_KEY=<uma chave longa e segura>
ADMIN_USERNAME=<seu usuario>
ADMIN_PASSWORD=<sua senha>
WHATSAPP_PHONE=5519997239290
CORS_ORIGINS=https://SEU-FRONTEND.vercel.app
DATABASE_PATH=/opt/render/project/src/back-end/data/database.db
UPLOAD_FOLDER=/opt/render/project/src/back-end/data/uploads
```

5. Depois do deploy, valide:

```txt
https://SEU-BACKEND.onrender.com/health
```

Se responder `{"status":"ok"}`, a API subiu corretamente.

## 2. Publicar o frontend no Vercel

1. Crie uma conta em [Vercel](https://vercel.com/).
2. Importe este repositório.
3. Configure o `Root Directory` como `front-end`.
4. Defina a variável:

```txt
VITE_API_BASE_URL=https://SEU-BACKEND.onrender.com
```

5. Faça o deploy.

## 3. Testar no celular

1. Abra a URL do Vercel no navegador do celular.
2. Navegue pelo catálogo.
3. Acesse `/admin/login` para entrar no painel.
4. Cadastre uma peça.
5. Abra a peça publicada e toque em `Reservar pelo WhatsApp`.

## Observações importantes

- O número em `WHATSAPP_PHONE` hoje é usado para montar o link `wa.me` do botão de reserva.
- Esta versão ainda não usa WhatsApp Cloud API nem automação oficial do WhatsApp Business.
- Se quiser persistência forte no backend para uso contínuo, o próximo passo ideal é trocar SQLite/upload local por banco e storage gerenciados.
