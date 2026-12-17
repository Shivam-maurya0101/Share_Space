import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'

export class AppError extends Error {
  status: number
  code?: string

  constructor(message: string, status = 400, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, code: err.code })
    return
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    })
    return
  }
  if (typeof err === 'object' && err !== null && 'code' in err) {
    const pgCode = (err as { code?: string }).code
    if (pgCode === 'P2002') {
      res.status(409).json({ error: 'A record with that unique value already exists.' })
      return
    }
    if (pgCode === '23P01' || pgCode === 'P2004') {
      res.status(409).json({ error: 'That time slot conflicts with an existing booking.' })
      return
    }
  }
  console.error('[server error]', err)
  res.status(500).json({ error: 'Internal server error' })
}
