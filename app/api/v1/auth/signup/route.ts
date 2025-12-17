import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { hashPassword } from '@/lib/auth'

export async function POST(req: NextRequest) {
    try {
        const { username, password, nickname } = await req.json()

        if (!username || !password || !nickname) {
            return NextResponse.json(
                { success: false, code: 400, message: 'Missing required fields' },
                { status: 400 }
            )
        }

        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('id')
            .eq('username', username)
            .single()

        if (existingUser) {
            return NextResponse.json(
                { success: false, code: 409, message: 'Username already exists' },
                { status: 409 }
            )
        }

        const hashedPassword = await hashPassword(password)

        const { data, error } = await supabase
            .from('users')
            .insert([
                { username, password: hashedPassword, nickname }
            ])
            .select('id')
            .single()

        if (error) {
            console.error('Signup error:', error)
            return NextResponse.json(
                { success: false, code: 500, message: 'Internal Server Error' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            code: 200,
            message: '회원가입 성공',
            data: { userId: data.id }
        })
    } catch (error) {
        console.error('Signup exception:', error)
        return NextResponse.json(
            { success: false, code: 500, message: 'Internal Server Error' },
            { status: 500 }
        )
    }
}
