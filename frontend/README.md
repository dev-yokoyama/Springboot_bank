# NEXUS — Banco Digital

Frontend React (Vite + framer-motion) integrado ao backend Spring Boot (`../nexus`).

## Como rodar

1. **Banco de dados (MySQL no Docker)** — na pasta `nexus`:
   ```bash
   docker compose up -d
   ```
2. **Backend (porta 8080)** — na pasta `nexus`:
   ```bash
   ./mvnw spring-boot:run
   ```
   Na primeira execução são criados: a agência 0001, o usuário `admin` / `admin123`
   e dois clientes de demonstração (`maria@nexus.dev` / `maria123`, `joao@nexus.dev` / `joao123`).
   Isso é configurável em `application.properties` (`nexus.admin.*`, `nexus.seed.demo`).
3. **Frontend (porta 5173)** — nesta pasta:
   ```bash
   npm install
   npm run dev
   ```
   Abra http://localhost:5173. O Vite repassa `/api` e `/login` para o backend, então não precisa configurar CORS em dev.

Swagger: http://localhost:8080/swagger-ui/index.html

## O que o app faz

**Cliente:** abrir conta (CPF/CNPJ validado), login por CPF ou e-mail, saldo com animação, gráfico de evolução do saldo,
Pix/TED com consulta do destinatário antes de confirmar, pagamento de boleto (lê o valor da linha digitável),
depósito, saque, extrato com filtros e exportação CSV, comprovantes com código de autenticação, várias contas
(corrente/poupança/salário), bloqueio de conta, chaves Pix, cartão virtual, simuladores de investimento e empréstimo.

**Admin/funcionário:** painel com totais do banco, clientes, contas e agências.

## Endpoints novos do backend

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/banco/registro` | Cria cliente + usuário + conta e devolve o token |
| GET | `/api/banco/me` | Dados do usuário logado e suas contas |
| POST | `/api/banco/contas` | Abre outra conta (`{ "tipoConta": "POUPANCA" }`) |
| GET | `/api/banco/contas/{id}/extrato?dias=30` | Extrato |
| POST | `/api/banco/contas/{id}/deposito` · `/saque` | `{ "valor": 100.00 }` |
| POST | `/api/banco/contas/{id}/transferencia` | `{ "destino": "chave ou 12345-6", "valor": 10, "modalidade": "PIX" }` |
| POST | `/api/banco/contas/{id}/pagamento` | `{ "codigoBarras": "...", "valor": 50 }` |
| POST | `/api/banco/contas/{id}/bloquear` · `/desbloquear` | Bloqueio da conta |
| GET | `/api/banco/destinatario?chave=...` | Nome/documento mascarado de quem vai receber |
| GET | `/api/admin/resumo` | Totais do banco (ADMIN/FUNCIONARIO) |

Todas as rotas, exceto `/login` e `/api/banco/registro`, exigem `Authorization: Bearer <token>`.
As rotas `/api/cliente`, `/api/conta`, `/api/agencia`, `/api/funcionario` e `/api/admin` exigem perfil ADMIN ou FUNCIONARIO;
`/api/usuario` só ADMIN.

## Publicar (portfólio, grátis)

Frontend no **Cloudflare Pages**, backend no **Render** (Docker) e MySQL grátis no **Aiven**.

1. **MySQL (Aiven, plano Free):** crie um serviço MySQL e anote host, porta, usuário e senha.
2. **Backend (Render → New Web Service → repositório do backend → Docker).** Variáveis:
   | Variável | Valor |
   |---|---|
   | `JWT_SECRET` | saída de `openssl rand -base64 48` |
   | `DB_URL` | `jdbc:mysql://HOST:PORTA/defaultdb?sslMode=REQUIRED` |
   | `DB_USER` / `DB_PASSWORD` | do Aiven |
   | `ADMIN_PASSWORD` | uma senha forte só sua |
   | `CORS_ORIGINS` | a URL do Pages, ex. `https://nexus-bank.pages.dev` |
   | `SEED_DEMO` | `true` (cria Maria e João para quem visitar) |
3. **Frontend:**
   ```bash
   npx wrangler login
   VITE_API_URL=https://SEU-BACKEND.onrender.com VITE_DEMO=true npm run build
   npx wrangler pages deploy dist --project-name nexus-bank
   ```

No plano grátis o Render "dorme" após 15 min sem uso: o primeiro acesso demora cerca de 1 minuto.
