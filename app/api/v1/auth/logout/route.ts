import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST() {
    const cookieStore = await cookies()
    cookieStore.delete('accessToken')

    return NextResponse.json({
        success: true,
        code: 200,
        message: '로그아웃 성공',
        data: null
    })
}
