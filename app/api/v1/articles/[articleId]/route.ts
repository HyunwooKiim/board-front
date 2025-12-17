import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { verifyAccessToken } from '@/lib/auth'
import { cookies } from 'next/headers'

// Context type for dynamic routes in App Router is tricky with types, 
// usually { params: { articleId: string } }
// But params is a Promise in recent Next.js versions.
// However, standard signature: (req, { params }: { params: { articleId: string }})

export async function GET(req: NextRequest, { params }: { params: Promise<{ articleId: string }> }) {
    try {
        const { articleId } = await params

        const { data, error } = await supabase
            .from('articles')
            .select('*, users(nickname)')
            .eq('id', articleId)
            .single()

        if (error || !data) {
            return NextResponse.json(
                { success: false, code: 404, message: 'Article not found' },
                { status: 404 }
            )
        }

        const mappedData = {
            articleId: data.id,
            title: data.title,
            content: data.content,
            boardId: data.board_id,
            authorId: data.author_id,
            authorName: data.users?.nickname || 'Unknown',
            createdAt: data.created_at,
            updatedAt: data.updated_at
        }

        return NextResponse.json({
            success: true,
            code: 200,
            message: '게시글 상세 조회 성공',
            data: mappedData
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, code: 500, message: 'Internal Server Error' },
            { status: 500 }
        )
    }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ articleId: string }> }) {
    try {
        const { articleId } = await params

        // Auth
        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value
        if (!token) return NextResponse.json({ success: false, code: 401, message: 'Unauthorized' }, { status: 401 })

        const decoded = verifyAccessToken(token)
        if (!decoded) return NextResponse.json({ success: false, code: 401, message: 'Invalid Token' }, { status: 401 })

        const { title, content } = await req.json()

        // Verify ownership
        const { data: article } = await supabase
            .from('articles')
            .select('author_id')
            .eq('id', articleId)
            .single()

        if (!article) return NextResponse.json({ success: false, code: 404, message: 'Article not found' }, { status: 404 })
        if (article.author_id !== decoded.userId) {
            return NextResponse.json({ success: false, code: 403, message: 'Forbidden' }, { status: 403 })
        }

        const { error } = await supabase
            .from('articles')
            .update({ title, content, updated_at: new Date() })
            .eq('id', articleId)

        if (error) throw error

        return NextResponse.json({
            success: true,
            code: 200,
            message: '게시글 수정 성공',
            data: { articleId: parseInt(articleId) }
        })
    } catch (error) {
        return NextResponse.json({ success: false, code: 500, message: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ articleId: string }> }) {
    try {
        const { articleId } = await params

        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value
        if (!token) return NextResponse.json({ success: false, code: 401, message: 'Unauthorized' }, { status: 401 })

        const decoded = verifyAccessToken(token)
        if (!decoded) return NextResponse.json({ success: false, code: 401, message: 'Invalid Token' }, { status: 401 })

        const { data: article } = await supabase
            .from('articles')
            .select('author_id')
            .eq('id', articleId)
            .single()

        if (!article) return NextResponse.json({ success: false, code: 404, message: 'Article not found' }, { status: 404 })
        if (article.author_id !== decoded.userId) {
            return NextResponse.json({ success: false, code: 403, message: 'Forbidden' }, { status: 403 })
        }

        const { error } = await supabase
            .from('articles')
            .delete()
            .eq('id', articleId)

        if (error) throw error

        return NextResponse.json({
            success: true,
            code: 200,
            message: '게시글 삭제 성공',
            data: null
        })
    } catch (error) {
        return NextResponse.json({ success: false, code: 500, message: 'Internal Server Error' }, { status: 500 })
    }
}
