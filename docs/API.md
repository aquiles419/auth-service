# Documentação da API - Auth Service

## Sistema de Sessões - Auth Service

## Visão Geral

O sistema de sessões foi implementado para fornecer controle granular sobre as sessões de usuário, permitindo rastreamento de dispositivos, localização, atividade e gerenciamento de múltiplas sessões por usuário.

## Índice

- [Formato de Respostas](#formato-de-respostas)
- [Endpoints de Autenticação](#endpoints-de-autenticação)
- [Endpoints de Usuário](#endpoints-de-usuário)
- [Endpoints de Sessões](#endpoints-de-sessões)
- [Endpoints Auxiliares](#endpoints-auxiliares)

---

## Formato de Respostas

Todas as respostas da API seguem um formato padronizado:

**Sucesso:**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Mensagem opcional",
  "data": {
    /* dados da resposta */
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/endpoint"
}
```

**Erro:**

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Descrição do erro",
  "error": "BadRequestException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/endpoint"
}
```

Para mais detalhes, consulte [API_RESPONSE_FORMAT.md](./API_RESPONSE_FORMAT.md).

---

## Endpoints de Autenticação

### 1. Registrar Usuário

Cria um novo usuário e uma sessão automaticamente.

**Endpoint:** `POST /auth/register`

**Rate Limit:** 3 requisições por minuto

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "João",
  "lastName": "Silva",
  "roleId": "uuid-role",
  "appId": "uuid-app"
}
```

**Resposta de Sucesso (201):**

```json
{
  "success": true,
  "statusCode": 201,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "João",
      "lastName": "Silva",
      "isActive": true,
      "isEmailVerified": false,
      "createdAt": "2024-11-04T12:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "session": {
      "sessionToken": "a1b2c3d4e5f6...",
      "expiresAt": "2024-12-04T12:00:00.000Z"
    }
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/register"
}
```

**Resposta de Erro (409):**

```json
{
  "success": false,
  "statusCode": 409,
  "message": "Email já está em uso",
  "error": "ConflictException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/register"
}
```

---

### 2. Login

Autentica um usuário e cria uma nova sessão.

**Endpoint:** `POST /auth/login`

**Rate Limit:** 5 requisições por minuto

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "session": {
      "sessionToken": "a1b2c3d4e5f6...",
      "expiresAt": "2024-12-04T12:00:00.000Z"
    }
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/login"
}
```

**Resposta de Erro (401):**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Credenciais Inválidas",
  "error": "UnauthorizedException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/login"
}
```

**Resposta de Erro (403 - Conta bloqueada):**

```json
{
  "success": false,
  "statusCode": 403,
  "message": "Sua conta foi bloqueada. Entre em contato com o suporte técnico.",
  "error": "ForbiddenException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/login"
}
```

---

### 3. Refresh Token

Renova o access token usando o refresh token.

**Endpoint:** `POST /auth/refresh`

**Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "sessionToken": "a1b2c3d4e5f6..."
}
```

> **Nota:** O `sessionToken` é opcional. Se fornecido, a atividade da sessão será atualizada.

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/refresh"
}
```

**Resposta de Erro (401):**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Refresh token inválido",
  "error": "UnauthorizedException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/refresh"
}
```

---

### 4. Logout

Desativa a sessão e revoga o refresh token.

**Endpoint:** `POST /auth/logout`

**Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "sessionToken": "a1b2c3d4e5f6..."
}
```

> **Nota:** O `sessionToken` é opcional. Se fornecido, a sessão será desativada.

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Logout realizado com sucesso",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/logout"
}
```

---

### 5. Verificar Email

Verifica o email do usuário usando o token enviado por email.

**Endpoint:** `GET /auth/verify-email?token={token}`

**Query Parameters:**

- `token` (string, obrigatório): Token de verificação

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "message": "Email verificado com sucesso",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "isEmailVerified": true
    }
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/verify-email"
}
```

**Resposta de Erro (401):**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Token de verificação inválido ou expirado",
  "error": "UnauthorizedException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/verify-email"
}
```

---

### 6. Solicitar Redefinição de Senha

Envia um código de redefinição de senha para o email do usuário.

**Endpoint:** `POST /auth/request-password-reset`

**Rate Limit:** 3 requisições por 5 minutos

**Body:**

```json
{
  "email": "user@example.com"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "message": "Código de redefinição enviado para seu email",
    "expiresIn": "15 minutos"
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/request-password-reset"
}
```

---

### 7. Redefinir Senha

Redefine a senha do usuário usando o código recebido por email.

**Endpoint:** `POST /auth/reset-password`

**Rate Limit:** 5 requisições por 5 minutos

**Body:**

```json
{
  "code": "123456",
  "newPassword": "newPassword123",
  "email": "user@example.com"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Senha redefinida com sucesso",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/reset-password"
}
```

**Resposta de Erro (401 - Senha reutilizada):**

```json
{
  "success": false,
  "statusCode": 401,
  "message": "As últimas 5 senhas não podem ser reutilizadas",
  "error": "UnauthorizedException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/reset-password"
}
```

---

## Endpoints de Usuário

### 8. Obter Perfil do Usuário

**Endpoint:** `GET /auth/profile`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "João",
    "lastName": "Silva",
    "isActive": true,
    "isEmailVerified": true,
    "lastLoginAt": "2024-11-04T12:00:00.000Z",
    "createdAt": "2024-11-04T10:00:00.000Z"
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/profile"
}
```

---

### 9. Revogar Todos os Tokens

Revoga todos os refresh tokens do usuário.

**Endpoint:** `POST /auth/revoke-all-tokens`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Todos os tokens foram revogados",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/revoke-all-tokens"
}
```

---

## Endpoints de Sessões

Para documentação completa de sessões, consulte [SESSIONS.md](./SESSIONS.md).

### 10. Listar Sessões do Usuário

**Endpoint:** `GET /auth/sessions`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    {
      "id": "uuid",
      "sessionToken": "a1b2c3d4e5f6...",
      "deviceInfo": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
      "ipAddress": "192.168.1.1",
      "location": "BR",
      "isActive": true,
      "lastActivity": "2024-11-04T12:00:00.000Z",
      "expiresAt": "2024-12-04T12:00:00.000Z",
      "createdAt": "2024-11-04T12:00:00.000Z"
    }
  ],
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/sessions"
}
```

---

### 11. Estatísticas de Sessões

**Endpoint:** `GET /auth/sessions/stats`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "totalSessions": 5,
    "activeSessions": 3,
    "lastActivity": "2024-11-04T12:00:00.000Z"
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/sessions/stats"
}
```

---

### 12. Desativar Sessão Específica

**Endpoint:** `POST /auth/sessions/deactivate`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Body:**

```json
{
  "sessionToken": "a1b2c3d4e5f6..."
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Sessão desativada com sucesso",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/sessions/deactivate"
}
```

**Resposta de Erro (400):**

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Session token é obrigatório",
  "error": "BadRequestException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/sessions/deactivate"
}
```

---

### 13. Desativar Todas as Sessões

**Endpoint:** `POST /auth/sessions/deactivate-all`

**Headers:**

```
Authorization: Bearer {accessToken}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Todas as sessões foram desativadas",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/sessions/deactivate-all"
}
```

---

## Endpoints Auxiliares

### 14. Verificar Existência de Email

Verifica se um email já está cadastrado no sistema.

**Endpoint:** `GET /auth/check-email/:email`

**Rate Limit:** 20 requisições por minuto

**Parâmetros:**

- `email` (string): Email a ser verificado

**Exemplo:** `GET /auth/check-email/user@example.com`

**Resposta de Sucesso (200) - Email existe:**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "exists": true
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/check-email/user@example.com"
}
```

**Resposta de Sucesso (200) - Email não existe:**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "exists": false
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/check-email/user@example.com"
}
```

**Resposta de Erro (404):**

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Usuário não encontrado",
  "error": "NotFoundException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/check-email/user@example.com"
}
```

**Uso Recomendado:**

Este endpoint é útil para validação em tempo real durante o cadastro de usuários:

```javascript
const checkEmailAvailability = async (email) => {
  try {
    const response = await fetch(`/auth/check-email/${email}`);
    const result = await response.json();

    if (result.success && result.data.exists) {
      console.log('Email já está em uso');
      return false;
    }

    console.log('Email disponível');
    return true;
  } catch (error) {
    console.error('Erro ao verificar email:', error);
    return false;
  }
};
```

---

### 15. Obter Dados do Sistema

Retorna roles e aplicações disponíveis no sistema.

**Endpoint:** `GET /auth/system-data`

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "roles": [
      {
        "id": "uuid",
        "name": "Admin",
        "description": "Administrador do sistema"
      },
      {
        "id": "uuid",
        "name": "User",
        "description": "Usuário padrão"
      }
    ],
    "apps": [
      {
        "id": "uuid",
        "name": "App Principal",
        "description": "Aplicação principal"
      }
    ]
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/system-data"
}
```

---

### 16. Buscar Emails por Matrícula

Busca emails associados a uma matrícula (com máscara de privacidade).

**Endpoint:** `POST /auth/find-email-register`

**Rate Limit:** 10 requisições por minuto

**Body:**

```json
{
  "registerId": "12345"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "emails": ["u***@example.com", "us**@gmail.com"]
  },
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/find-email-register"
}
```

**Resposta de Erro (404):**

```json
{
  "success": false,
  "statusCode": 404,
  "message": "Matricula não encontrada",
  "error": "NotFoundException",
  "timestamp": "2024-11-04T12:00:00.000Z",
  "path": "/auth/find-email-register"
}
```

---

## Rate Limiting

A API implementa rate limiting para proteger contra abuso:

| Endpoint                          | Limite     |
| --------------------------------- | ---------- |
| POST /auth/register               | 3 req/min  |
| POST /auth/login                  | 5 req/min  |
| POST /auth/request-password-reset | 3 req/5min |
| POST /auth/reset-password         | 5 req/5min |
| POST /auth/find-email-register    | 10 req/min |
| GET /auth/check-email/:email      | 20 req/min |

---

## Códigos de Status HTTP

| Código | Descrição                                |
| ------ | ---------------------------------------- |
| 200    | Sucesso                                  |
| 201    | Criado com sucesso                       |
| 400    | Requisição inválida                      |
| 401    | Não autorizado                           |
| 403    | Proibido (conta bloqueada, etc.)         |
| 404    | Recurso não encontrado                   |
| 409    | Conflito (email já existe, etc.)         |
| 429    | Muitas requisições (rate limit excedido) |
| 500    | Erro interno do servidor                 |

---

## Autenticação

A maioria dos endpoints protegidos requer um token JWT no header:

```
Authorization: Bearer {accessToken}
```

O `accessToken` é obtido através dos endpoints de login ou register e tem validade limitada. Use o endpoint de refresh para renovar o token quando expirar.

---

## Documentação Adicional

- [Formato de Respostas](./API_RESPONSE_FORMAT.md)
- [Sistema de Sessões](./SESSIONS.md)
