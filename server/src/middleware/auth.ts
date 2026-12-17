import crypto from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import type { Role } from '@prisma/client'
import { prisma } from '../config/db.js'
import { env } from '../config/env.js'
import { AppError } from './error.js'

export interface AuthUser {
  id: string
  name: string
  email: string
  studentId: string | null
  department: string
  role: Role
  verified: boolean
  emailVerified: boolean
  suspended: boolean
  training: string[]
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
      sessionTokenHash?: string
    }
  }
}

export const SESSION_COOKIE = 'sharespace_session'

export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex')
}

export function signSessionJwt(payload: { sub: string; sid: string }) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' })
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : undefined
    const rawToken = (req.cookies?.[SESSION_COOKIE] as string | undefined) ?? bearer
    if (!rawToken) throw new AppError('Authentication required.', 401)

    let decoded: { sub: string; sid: string }
    try {
      decoded = jwt.verify(rawToken, env.JWT_SECRET) as { sub: string; sid: string }
    } catch {
      throw new AppError('Session expired or invalid.', 401)
    }

    const tokenHash = hashToken(rawToken)
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: { trainingRecords: { select: { training: true } } },
        },
      },
    })

    if (!session || session.expiresAt < new Date() || session.userId !== decoded.sub) {
      throw new AppError('Session expired.', 401)
    }

    if (session.user.suspended) {
      throw new AppError('Account suspended. Contact an administrator.', 403)
    }

    req.sessionTokenHash = tokenHash
    req.user = {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      studentId: session.user.studentId,
      department: session.user.departmentName,
      role: session.user.role,
      verified: session.user.verified,
      emailVerified: session.user.emailVerified,
      suspended: session.user.suspended,
      training: session.user.trainingRecords.map((t) => t.training),
    }
    next()
  } catch (err) {
    next(err)
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError('Authentication required.', 401))
      return
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError('You do not have permission to perform this action.', 403))
      return
    }
    next()
  }
}
