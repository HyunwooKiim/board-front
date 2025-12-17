import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { verifyAccessToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const articleId = searchParams.get('articleId')

        if (!articleId) {
            return NextResponse.json({ success: false, code: 400, message: 'Missing articleId' }, { status: 400 })
        }

        // Fetch all comments for the article
        const { data: comments, error } = await supabase
            .from('comments')
            .select('commentId:id, content, parentId:parent_id, createdAt:created_at, is_deleted, author:users(nickname), authorId:author_id')
            .eq('article_id', articleId)
            .order('created_at', { ascending: true })

        if (error) {
            console.error(error);
            return NextResponse.json({ success: false, error: 'Database Error' }, { status: 500 })
        }

        // Build infinite tree
        const commentMap = new Map()
        const rootComments: any[] = []

        // Initialize map
        comments.forEach((c: any) => {
            commentMap.set(c.commentId, {
                ...c,
                authorName: c.author?.nickname || 'Unknown',
                children: []
            })
        })

        // Populate tree
        comments.forEach((c: any) => {
            const node = commentMap.get(c.commentId)
            if (c.parentId) {
                const parent = commentMap.get(c.parentId)
                if (parent) {
                    parent.children.push(node)
                } else {
                    // orphan, treat as root
                    rootComments.push(node)
                }
            } else {
                rootComments.push(node)
            }
        })

        return NextResponse.json({ success: true, data: rootComments })
    } catch (error) {
        return NextResponse.json({ success: false, code: 500, message: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    try {
        console.log('[API] POST /api/v1/comments - Start')
        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value

        if (!token) {
            console.log('[API] No token found')
            return NextResponse.json({ success: false, code: 401, message: 'Unauthorized' }, { status: 401 })
        }

        const decoded = verifyAccessToken(token)
        if (!decoded) {
            console.log('[API] Invalid token')
            return NextResponse.json({ success: false, code: 401, message: 'Invalid Token' }, { status: 401 })
        }
        console.log('[API] User decoded:', decoded.userId)

        const body = await req.json()
        console.log('[API] Request body:', body)
        const { articleId, content, parentId } = body

        if (!articleId || !content) {
            console.log('[API] Missing fields')
            return NextResponse.json({ success: false, code: 400, message: 'Missing required fields' }, { status: 400 })
        }

        const payload = {
            article_id: articleId,
            author_id: decoded.userId,
            content,
            parent_id: parentId || null
        }
        console.log('[API] Insert Payload:', payload)

        const { data, error } = await supabase
            .from('comments')
            .insert([payload])
            .select('id')
            .single()

        if (error) {
            console.error('[API] Supabase Insert Error:', error)
            throw error
        }

        console.log('[API] Comment created:', data.id)

        return NextResponse.json({
            success: true,
            code: 200,
            message: '댓글 작성 성공',
            data: { commentId: data.id }
        })
    } catch (error: any) {
        console.error('[API] Catch Error:', error)
        return NextResponse.json({ success: false, code: 500, message: `Internal Server Error: ${error.message}` }, { status: 500 })
    }
}
