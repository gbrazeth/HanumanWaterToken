/**
 * Armazenamento temporário dos códigos de verificação, compartilhado pelas rotas de API
 * TODO: Substituir por Redis ou banco de dados (em serverless, cada instância tem sua própria memória)
 */
export const verificationCodes = new Map<string, { code: string; expires: number }>()
