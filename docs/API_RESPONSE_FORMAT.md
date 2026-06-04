# Formato Padronizado de Respostas da API

Este documento descreve o formato padronizado de todas as respostas da API do serviço de autenticação.

## Respostas de Sucesso

Todas as respostas bem-sucedidas seguem este formato:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Mensagem opcional descrevendo a operação",
  "data": {
    // Dados da resposta aqui
  },
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/login"
}
```

### Campos

- **success** (boolean): Sempre `true` para respostas bem-sucedidas
- **statusCode** (number): Código de status HTTP (200, 201, etc.)
- **message** (string, opcional): Mensagem descritiva sobre a operação
- **data** (any, opcional): Dados retornados pela operação
- **timestamp** (string): Data e hora da resposta em formato ISO 8601
- **path** (string): Caminho da requisição

### Exemplos

#### Login bem-sucedido
```json
{
  "success": true,
  "statusCode": 200,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "session": {
      "sessionToken": "abc123...",
      "expiresAt": "2024-11-05T11:57:00.000Z"
    }
  },
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/login"
}
```

#### Operação com mensagem
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Sessão desativada com sucesso",
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/sessions/deactivate"
}
```

## Respostas de Erro

Todas as respostas de erro seguem este formato:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Descrição do erro",
  "error": "BadRequestException",
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/login"
}
```

### Campos

- **success** (boolean): Sempre `false` para respostas de erro
- **statusCode** (number): Código de status HTTP de erro (400, 401, 403, 404, 500, etc.)
- **message** (string): Mensagem descritiva do erro
- **error** (string): Nome da exceção ou tipo de erro
- **timestamp** (string): Data e hora da resposta em formato ISO 8601
- **path** (string): Caminho da requisição

### Exemplos

#### Erro de validação
```json
{
  "success": false,
  "statusCode": 400,
  "message": "Email é obrigatório - Senha deve ter no mínimo 8 caracteres",
  "error": "BadRequestException",
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/register"
}
```

#### Erro de autenticação
```json
{
  "success": false,
  "statusCode": 401,
  "message": "Credenciais Inválidas",
  "error": "UnauthorizedException",
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/login"
}
```

#### Erro de CORS
```json
{
  "success": false,
  "statusCode": 403,
  "message": "CORS: origin not allowed",
  "error": "Forbidden",
  "timestamp": "2024-11-04T11:57:00.000Z",
  "path": "/auth/login"
}
```

## Implementação

### Interceptor de Resposta

O `ResponseInterceptor` intercepta todas as respostas bem-sucedidas e as envolve no formato padronizado automaticamente.

Localização: `src/common/interceptors/response.interceptor.ts`

### Filtro de Exceção

O `HttpExceptionFilter` captura todas as exceções HTTP e as formata no padrão de erro.

Localização: `src/common/filters/http-exception.filter.ts`

### Registro Global

Ambos são registrados globalmente no arquivo `main.ts`:

```typescript
app.useGlobalFilters(new HttpExceptionFilter());
app.useGlobalInterceptors(new ResponseInterceptor());
```

## Benefícios

1. **Consistência**: Todas as respostas seguem o mesmo formato
2. **Facilidade de consumo**: Clientes podem processar respostas de forma uniforme
3. **Debugging**: Campo `timestamp` e `path` facilitam rastreamento
4. **Identificação rápida**: Campo `success` permite verificação imediata do resultado
5. **Informações contextuais**: Campos adicionais como `method` em erros ajudam no diagnóstico
