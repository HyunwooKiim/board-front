'use client'

import { useState, useEffect } from 'react'

interface Comment {
    commentId: number
    content: string
    authorId: string
    authorName: string // Join result
    createdAt: string
    parentId: number | null
    is_deleted: boolean
    children: Comment[]
}

export default function CommentSection({ articleId }: { articleId: number }) {
    const [comments, setComments] = useState<Comment[]>([])
    const [newComment, setNewComment] = useState('')
    const [loading, setLoading] = useState(false)
    const [replyTo, setReplyTo] = useState<number | null>(null)
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)

    useEffect(() => {
        const checkAuth = async () => {
            // In a real app, this should come from a context or a more robust auth check
            // For now, checking token presence is a rough proxy, 
            // but strictly we'd decode token or hit /me endpoint.
            // Let's check for token existence.
            // Since we are client-side, we can check document.cookie or localStorage if we stored it there.
            // But we only have httpOnly cookie. 
            // let's rely on a simple check or prop if possible.
            // Actually, Header uses localStorage 'isLoggedIn'. Let's use that for UI toggle simplicity.
            // For userId, we need to decode token payload or fetch from API.
            // Let's fetch /api/v1/auth/me if we had one, or decode if we had access.
            // As a fallback, we will just parse the JWT if accessible or assume logged in state.
            // BETTER: Let's assume user is logged in if localStorage flag is there, 
            // but to get currentUserId for delete button, we really need the ID.
            // Let's add a simple fetch to a new endpoint or extract from existing logic?
            // Or... we can cheat for this demo by storing userId in localStorage on login.
            const storedUserId = localStorage.getItem('userId')
            const storedIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true'

            setIsLoggedIn(storedIsLoggedIn)
            setCurrentUserId(storedUserId)
        }
        checkAuth()
    }, [])

    const fetchComments = async () => {
        try {
            const res = await fetch(`/api/v1/comments?articleId=${articleId}`)
            const json = await res.json()
            if (json.success) {
                setComments(json.data)
            }
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        fetchComments()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [articleId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim()) return

        try {
            setLoading(true)
            const res = await fetch('/api/v1/comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ articleId, content: newComment, parentId: replyTo })
            })
            const json = await res.json()
            if (json.success) {
                setNewComment('')
                fetchComments() // Refresh
            } else {
                alert(json.message || 'Failed to post comment')
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (commentId: number) => {
        if (!confirm('Delete this comment?')) return
        try {
            const res = await fetch(`/api/v1/comments/${commentId}`, { method: 'DELETE' })
            if (res.ok) {
                fetchComments()
            } else {
                alert('Failed to delete comment')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleEdit = async (commentId: number, newContent: string) => {
        try {
            const res = await fetch(`/api/v1/comments/${commentId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newContent })
            })
            if (res.ok) {
                fetchComments()
            } else {
                alert('Failed to update comment')
            }
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div style={{ marginTop: '3rem' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Comments</h3>

            {isLoggedIn && (
                <div style={{ marginBottom: '2rem' }} className="card">
                    <textarea
                        className="input"
                        style={{ minHeight: '100px', resize: 'vertical', marginBottom: '1rem', border: 'none', boxShadow: 'none' }}
                        placeholder="Write a comment..."
                        value={replyTo === null ? newComment : ''}
                        onChange={e => {
                            if (replyTo !== null) setReplyTo(null)
                            setNewComment(e.target.value)
                        }}
                        onClick={() => setReplyTo(null)}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button onClick={handleSubmit} className="btn">Post Comment</button>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {comments.map(comment => (
                    <CommentItem
                        key={comment.commentId}
                        comment={comment}
                        currentUserId={currentUserId}
                        replyTo={replyTo}
                        setReplyTo={setReplyTo}
                        newComment={newComment}
                        setNewComment={setNewComment}
                        handleSubmit={handleSubmit}
                        handleDelete={handleDelete}
                        handleEdit={handleEdit}
                        isLoggedIn={isLoggedIn}
                    />
                ))}
            </div>

            {comments.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>
                    No comments yet.
                </div>
            )}
        </div>
    )
}

const CommentItem = ({
    comment,
    depth = 0,
    currentUserId,
    replyTo,
    setReplyTo,
    newComment,
    setNewComment,
    handleSubmit,
    handleDelete,
    handleEdit,
    isLoggedIn
}: {
    comment: Comment,
    depth?: number,
    currentUserId: string | null,
    replyTo: number | null,
    setReplyTo: (id: number | null) => void,
    newComment: string,
    setNewComment: (val: string) => void,
    handleSubmit: (e: any) => void,
    handleDelete: (id: number) => void,
    handleEdit: (id: number, content: string) => Promise<void>,
    isLoggedIn: boolean
}) => {
    const isAuthor = String(comment.authorId) === currentUserId
    const [isEditing, setIsEditing] = useState(false)
    const [editContent, setEditContent] = useState(comment.content)

    const onEditSubmit = async () => {
        await handleEdit(comment.commentId, editContent)
        setIsEditing(false)
    }

    return (
        <div style={{ marginLeft: depth > 0 ? '1.5rem' : '0', marginTop: '1rem', position: 'relative' }}>
            {depth > 0 && <div style={{ position: 'absolute', left: '-1rem', top: '0', bottom: '0', width: '2px', background: 'hsl(var(--border))' }}></div>}

            <div className="card" style={{ padding: '1rem', backgroundColor: comment.is_deleted ? 'hsl(var(--muted) / 0.5)' : 'hsl(var(--card))' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span style={{ fontWeight: 'bold' }}>{comment.authorName || 'Unknown'}</span>
                        <span style={{ color: 'hsl(var(--muted-foreground))' }}>{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                    {isAuthor && !comment.is_deleted && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                style={{ color: 'hsl(var(--primary))', fontSize: '0.85rem', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                                {isEditing ? 'Cancel' : 'Edit'}
                            </button>
                            <button
                                onClick={() => handleDelete(comment.commentId)}
                                style={{ color: 'hsl(var(--destructive))', fontSize: '0.85rem', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                {isEditing ? (
                    <div className="animate-fade-in">
                        <textarea
                            className="input"
                            style={{ minHeight: '80px', resize: 'vertical', marginBottom: '0.5rem' }}
                            value={editContent}
                            onChange={e => setEditContent(e.target.value)}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                            <button onClick={onEditSubmit} className="btn" style={{ height: '2rem', fontSize: '0.85rem' }}>Save</button>
                            <button onClick={() => setIsEditing(false)} className="btn btn-secondary" style={{ height: '2rem', fontSize: '0.85rem' }}>Cancel</button>
                        </div>
                    </div>
                ) : (
                    <div style={{ fontSize: '0.95rem', lineHeight: '1.5', color: comment.is_deleted ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))', fontStyle: comment.is_deleted ? 'italic' : 'normal' }}>
                        {comment.is_deleted ? 'This comment has been deleted.' : comment.content}
                    </div>
                )}

                {!comment.is_deleted && isLoggedIn && !isEditing && (
                    <button
                        onClick={() => setReplyTo(comment.commentId)}
                        style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'hsl(var(--primary))', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '500' }}
                    >
                        Reply
                    </button>
                )}

                {replyTo === comment.commentId && !isEditing && (
                    <div className="animate-fade-in" style={{ marginTop: '1rem' }}>
                        <textarea
                            className="input"
                            style={{ minHeight: '80px', resize: 'vertical', marginBottom: '0.5rem' }}
                            placeholder={`Replying to ${comment.authorName}...`}
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={handleSubmit} className="btn" style={{ height: '2rem', fontSize: '0.85rem' }}>Post Reply</button>
                            <button onClick={() => setReplyTo(null)} className="btn btn-secondary" style={{ height: '2rem', fontSize: '0.85rem' }}>Cancel</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Recursive Children */}
            {comment.children && comment.children.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                    {comment.children.map(child => (
                        <CommentItem
                            key={child.commentId}
                            comment={child}
                            depth={depth + 1}
                            currentUserId={currentUserId}
                            replyTo={replyTo}
                            setReplyTo={setReplyTo}
                            newComment={newComment}
                            setNewComment={setNewComment}
                            handleSubmit={handleSubmit}
                            handleDelete={handleDelete}
                            handleEdit={handleEdit}
                            isLoggedIn={isLoggedIn}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
