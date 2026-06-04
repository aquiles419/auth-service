# Auth Service (Axiom Auth)

> **Esboço de projeto — não terminado**
>
> Este repositório é um rascunho de microserviço de autenticação. A base funcional existe (registro, login, sessões, JWT, roles multi-app), mas o projeto foi interrompido no meio do desenvolvimento. Testes, CI/CD, hardening de segurança e documentação ainda estão incompletos.

Serviço de autenticação e gerenciamento de usuários com suporte a sessões, JWT e controle de acesso multi-aplicação.

## Status do projeto

| Área | Situação |
|------|----------|
| Core de autenticação | Parcialmente implementado |
| Testes automatizados | Incompletos / desatualizados |
| CI/CD | Não configurado |
| Deploy | Não incluído neste repositório |
| Documentação da API | Parcial (`docs/API.md`, OpenAPI em `/docs`) |

## Documentação

- **[API Completa](./docs/API.md)** — Documentação dos endpoints
- **[Formato de Respostas](./docs/API_RESPONSE_FORMAT.md)** — Padrão de respostas da API
- **OpenAPI interativo** — Disponível em `/docs` com o servidor rodando

## Recursos (planejados / parciais)

- Autenticação com JWT
- Sistema de sessões com rastreamento de dispositivos
- Refresh tokens
- Verificação de e-mail
- Redefinição de senha
- Rate limiting
- Respostas padronizadas
- Controle de múltiplas sessões
- Histórico de senhas
- RBAC por aplicação (roles + apps)

## Tecnologias

- NestJS
- Prisma ORM
- PostgreSQL
- JWT
- bcryptjs
- SendGrid (e-mails)

## Instalação

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env

# Executar migrações
npx prisma migrate dev

# Iniciar servidor
npm run dev
```

## Endpoints principais

### Autenticação

- `POST /auth/register` — Registrar novo usuário
- `POST /auth/login` — Fazer login
- `POST /auth/refresh` — Renovar token
- `POST /auth/logout` — Fazer logout
- `GET /auth/verify-email` — Verificar e-mail
- `POST /auth/request-password-reset` — Solicitar redefinição de senha
- `POST /auth/reset-password` — Redefinir senha

### Usuário

- `GET /auth/profile` — Obter perfil do usuário
- `POST /auth/revoke-all-tokens` — Revogar todos os tokens

### Sessões

- `GET /auth/sessions` — Listar sessões ativas
- `GET /auth/sessions/stats` — Estatísticas de sessões
- `POST /auth/sessions/deactivate` — Desativar sessão específica
- `POST /auth/sessions/deactivate-all` — Desativar todas as sessões

### Auxiliares

- `GET /auth/check-email/:email` — Verificar se e-mail existe
- `GET /auth/system-data` — Obter roles e apps disponíveis
- `POST /auth/find-email-register` — Buscar e-mails por matrícula

## Exemplo de uso

```javascript
const response = await fetch('/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'Password123!',
    firstName: 'João',
    lastName: 'Silva',
    roleId: 'uuid-role',
    appId: 'uuid-app',
  }),
});

const result = await response.json();
// result.data contém: user, accessToken, refreshToken, session
```

## Segurança

- Senhas hasheadas com bcrypt
- Tokens JWT com expiração
- Rate limiting por endpoint (parcial)
- Histórico de senhas (últimas 5)
- Controle de tentativas de login
- Sessões com rastreamento de dispositivo e IP

## Variáveis de ambiente

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/auth_db"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_SECRET="your-refresh-secret"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Bcrypt
BCRYPT_ROUNDS="12"

# Sessions
SESSION_DURATION_DAYS="30"
MAX_SESSIONS_PER_USER="5"

# SendGrid
SENDGRID_API_KEY="your-sendgrid-key"
SENDGRID_FROM_EMAIL="noreply@axiom-auth.example.com"

# CORS
ALLOWED_ORIGINS="http://localhost:3000,https://app.example.com"
```

## Licença

MIT
