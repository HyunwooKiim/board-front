import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { comparePassword, generateTokens } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
    try {
        const { username, password } = await req.json()

        if (!username || !password) {
            return NextResponse.json(
                { success: false, code: 400, message: 'Missing required fields' },
                { status: 400 }
            )
        }

        const { data: user } = await supabase
            .from('users')
            .select('id, username, password')
            .eq('username', username)
            .single()

        if (!user || !(await comparePassword(password, user.password))) {
            return NextResponse.json(
                { success: false, code: 401, message: 'Invalid credentials' },
                { status: 401 }
            )
        }

        const tokens = generateTokens(user.id, user.username)

        // Set HTTP-only cookie for access token (optional, but good for security if we use middleware)
        // However, specs return tokens in body. We'll do both or just body as per spec.
        // Spec says response data: { accessToken, refreshToken }

        // Also setting cookie for Next.js middleware convenience if we implement it
        const cookieStore = await cookies()
        cookieStore.set('accessToken', tokens.accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: 3600 // 1 hour
        })

        return NextResponse.json({
            success: true,
            code: 200,
            message: '로그인 성공',
            data: {
                token: tokens.accessToken,
                userId: user.id
            }
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, code: 500, message: 'Internal Server Error' },
            { status: 500 }
        )
    }
}
