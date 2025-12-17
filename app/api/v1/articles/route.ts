import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { verifyAccessToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const boardId = searchParams.get('boardId')
        const pageSize = parseInt(searchParams.get('pageSize') || '10')
        const lastArticleId = searchParams.get('lastArticleId')

        let query = supabase
            .from('articles')
            .select('*, users(nickname)')
            .order('id', { ascending: false })
            .limit(pageSize)

        if (boardId) {
            query = query.eq('board_id', boardId)
        }

        if (lastArticleId) {
            query = query.lt('id', lastArticleId)
        }

        const { data, error } = await query

        if (error) {
            return NextResponse.json(
                { success: false, code: 500, message: 'Failed to fetch articles' },
                { status: 500 }
            )
        }

        // Map to spec format if needed, but Supabase returns snake_case usually.
        // Spec examples use camelCase: articleId.
        // We should map it.
        const mappedData = data.map((item: any) => ({
            articleId: item.id,
            title: item.title,
            content: item.content,
            boardId: item.board_id,
            authorId: item.author_id,
            authorName: item.users?.nickname || 'Unknown',
            createdAt: item.created_at,
            updatedAt: item.updated_at
        }))

        return NextResponse.json({
            success: true,
            code: 200,
            message: '게시글 목록 조회 성공',
            data: mappedData
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, code: 500, message: 'Internal Server Error' },
            { status: 500 }
        )
    }
}

export async function POST(req: NextRequest) {
    try {
        // Auth Check
        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value

        if (!token) {
            return NextResponse.json(
                { success: false, code: 401, message: 'Unauthorized' },
                { status: 401 }
            )
        }

        const decoded = verifyAccessToken(token)
        if (!decoded) {
            return NextResponse.json(
                { success: false, code: 401, message: 'Invalid Token' },
                { status: 401 }
            )
        }

        const { boardId, title, content } = await req.json()

        if (!boardId || !title || !content) {
            return NextResponse.json(
                { success: false, code: 400, message: 'Missing required fields' },
                { status: 400 }
            )
        }

        const { data, error } = await supabase
            .from('articles')
            .insert([
                { board_id: boardId, author_id: decoded.userId, title, content }
            ])
            .select('id')
            .single()

        if (error) {
            console.error(error)
            return NextResponse.json(
                { success: false, code: 500, message: 'Failed to create article' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            code: 200,
            message: '게시글 작성 성공',
            data: { articleId: data.id }
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, code: 500, message: 'Internal Server Error' },
            { status: 500 }
        )
    }
}
