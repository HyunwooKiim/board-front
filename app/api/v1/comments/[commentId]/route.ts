import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { verifyAccessToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ commentId: string }> }) {
    try {
        const { commentId } = await params

        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value
        if (!token) return NextResponse.json({ success: false, code: 401, message: 'Unauthorized' }, { status: 401 })

        const decoded = verifyAccessToken(token)
        if (!decoded) return NextResponse.json({ success: false, code: 401, message: 'Invalid Token' }, { status: 401 })

        const { content } = await req.json()
        if (!content || !content.trim()) {
            return NextResponse.json({ success: false, code: 400, message: 'Content is required' }, { status: 400 })
        }

        // Verify ownership
        const { data: comment } = await supabase
            .from('comments')
            .select('author_id')
            .eq('id', commentId)
            .single()

        if (!comment) return NextResponse.json({ success: false, code: 404, message: 'Comment not found' }, { status: 404 })
        if (comment.author_id !== decoded.userId) {
            return NextResponse.json({ success: false, code: 403, message: 'Forbidden' }, { status: 403 })
        }

        const { error } = await supabase
            .from('comments')
            .update({ content, updated_at: new Date() })
            .eq('id', commentId)

        if (error) throw error

        return NextResponse.json({
            success: true,
            code: 200,
            message: '댓글 수정 성공',
            data: { commentId: parseInt(commentId) }
        })
    } catch (error) {
        return NextResponse.json({ success: false, code: 500, message: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ commentId: string }> }) {
    try {
        const { commentId } = await params

        const cookieStore = await cookies()
        const token = cookieStore.get('accessToken')?.value
        if (!token) return NextResponse.json({ success: false, code: 401, message: 'Unauthorized' }, { status: 401 })

        const decoded = verifyAccessToken(token)
        if (!decoded) return NextResponse.json({ success: false, code: 401, message: 'Invalid Token' }, { status: 401 })

        // Fetch the comment to check ownership and children
        const { data: comment, error: fetchError } = await supabase
            .from('comments')
            .select('author_id, parentId:parent_id') // Alias parent_id
            .eq('id', commentId)
            .single()

        if (!comment) return NextResponse.json({ success: false, code: 404, message: 'Comment not found' }, { status: 404 })
        if (comment.author_id !== decoded.userId) {
            return NextResponse.json({ success: false, code: 403, message: 'Forbidden' }, { status: 403 })
        }

        // Check for children
        const { count: childCount, error: countError } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('parent_id', commentId)

        if (countError) return NextResponse.json({ success: false, error: countError.message }, { status: 500 })

        const hasChildren = childCount !== null && childCount > 0

        if (hasChildren) {
            // Soft Delete
            const { error: updateError } = await supabase
                .from('comments')
                .update({
                    content: '삭제된 댓글입니다',
                    is_deleted: true
                })
                .eq('id', commentId)

            if (updateError) return NextResponse.json({ success: false, error: updateError.message }, { status: 500 })
        } else {
            // Hard Delete
            // 1. Delete the comment
            const { error: deleteError } = await supabase
                .from('comments')
                .delete()
                .eq('id', commentId)

            if (deleteError) return NextResponse.json({ success: false, error: deleteError.message }, { status: 500 })

            // 2. Recursive Cleanup (Check parent)
            let currentParentId = comment.parentId
            while (currentParentId) {
                // Fetch parent
                const { data: parent, error: parentFetchError } = await supabase
                    .from('comments')
                    .select('id, parentId:parent_id, is_deleted')
                    .eq('id', currentParentId)
                    .single()

                if (parentFetchError || !parent) break

                // Check if parent has OTHER children
                const { count: siblingsCount } = await supabase
                    .from('comments')
                    .select('*', { count: 'exact', head: true })
                    .eq('parent_id', currentParentId)

                // If parent is soft deleted AND has no children (count should be 0 now), hard delete it
                if (parent.is_deleted && (siblingsCount === 0 || siblingsCount === null)) {
                    await supabase.from('comments').delete().eq('id', currentParentId)
                    currentParentId = parent.parentId // Move up
                } else {
                    break // Stop recursion
                }
            }
        }

        return NextResponse.json({
            success: true,
            code: 200,
            message: '댓글 삭제 성공',
            data: null
        })
    } catch (error) {
        return NextResponse.json({ success: false, code: 500, message: 'Internal Server Error' }, { status: 500 })
    }
}
