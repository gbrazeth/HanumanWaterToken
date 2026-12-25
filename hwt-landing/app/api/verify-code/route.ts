import { NextResponse } from "next/server"
import { logger } from "@/lib/logger"
import { checkRateLimit } from "@/lib/validators"
import { verificationCodes } from "@/lib/verification-codes"

export async function POST(request: Request) {
  try {
    const { email, code } = await request.json()

    if (typeof email !== "string" || typeof code !== "string" || !email || !code) {
      return NextResponse.json({ error: "Email e código são obrigatórios" }, { status: 400 })
    }

    // Limitar tentativas para impedir adivinhação do código (mesma duração do código)
    const rateLimit = checkRateLimit(`verify:${email}`, 5, 10 * 60 * 1000)
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 })
    }

    const storedData = verificationCodes.get(email)

    // Verificar se o código existe e não expirou
    if (!storedData) {
      return NextResponse.json(
        { error: "Código não encontrado ou expirado. Solicite um novo código." },
        { status: 400 },
      )
    }

    if (Date.now() > storedData.expires) {
      // Remover código expirado
      verificationCodes.delete(email)
      return NextResponse.json({ error: "Código expirado. Solicite um novo código." }, { status: 400 })
    }

    if (storedData.code !== code) {
      return NextResponse.json({ error: "Código inválido. Verifique e tente novamente." }, { status: 400 })
    }

    // Código válido, remover após uso
    verificationCodes.delete(email)

    return NextResponse.json({
      success: true,
      message: "Verificação bem-sucedida!",
    })
  } catch (error) {
    logger.error("Error in verify code endpoint", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
