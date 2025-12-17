import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const SALT_ROUNDS = 10
const JWT_SECRET = process.env.JWT_SECRET || 'secret-key-change-me'
const JWT_EXPIRES_IN = '1h'
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'refresh-secret-key-change-me'
const REFRESH_EXPIRES_IN = '7d'

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash)
}

export function generateTokens(userId: number, username: string) {
    const accessToken = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
    const refreshToken = jwt.sign({ userId, username }, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN })
    return { accessToken, refreshToken }
}

export function verifyAccessToken(token: string) {
    try {
        return jwt.verify(token, JWT_SECRET) as { userId: number; username: string }
    } catch (error) {
        return null
    }
}
