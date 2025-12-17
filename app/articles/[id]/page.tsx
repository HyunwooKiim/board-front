'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import CommentSection from '@/components/CommentSection'
import { useParams } from 'next/navigation'

interface Article {
    articleId: number
    title: string
    content: string
    authorName: string
    authorId: number
    createdAt: string
}

export default function ArticleDetailPage() {
    const params = useParams()
    // params is potentially Promise in upcoming versions but currently object in client components usually
    // But type says `useParams` returns Params.
    const articleId = params.id as string // 'id' because folder is [id]

    const router = useRouter()
    const [article, setArticle] = useState<Article | null>(null)
    const [loading, setLoading] = useState(true)
    const [currentUserId, setCurrentUserId] = useState<string | null>(null)
    const [isEditing, setIsEditing] = useState(false)
    const [editTitle, setEditTitle] = useState('')
    const [editContent, setEditContent] = useState('')

    useEffect(() => {
        const storedUserId = localStorage.getItem('userId')
        setCurrentUserId(storedUserId)
    }, [])

    useEffect(() => {
        if (articleId) {
            fetch(`/api/v1/articles/${articleId}`)
                .then(res => res.json())
                .then(json => {
                    if (json.success) {
                        setArticle(json.data)
                        setEditTitle(json.data.title)
                        setEditContent(json.data.content)
                    } else {
                        alert('Failed to load article')
                    }
                })
                .catch(err => console.error(err))
                .finally(() => setLoading(false))
        }
    }, [articleId])

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this article?')) return
        try {
            const res = await fetch(`/api/v1/articles/${articleId}`, { method: 'DELETE' })
            if (res.ok) {
                router.push('/articles')
            } else {
                alert('Failed to delete article')
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleUpdate = async () => {
        try {
            const res = await fetch(`/api/v1/articles/${articleId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: editTitle, content: editContent })
            })
            const json = await res.json()
            if (json.success) {
                setArticle({ ...article!, title: editTitle, content: editContent })
                setIsEditing(false)
            } else {
                alert(json.message || 'Failed to update article')
            }
        } catch (error) {
            console.error(error)
        }
    }

    if (loading) return <div className="animate-fade-in" style={{ textAlign: 'center', padding: '4rem' }}>Loading...</div>
    if (!article) return <div>Article not found</div>

    const isAuthor = currentUserId === String(article.authorId)

    return (
        <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ borderBottom: '1px solid hsl(var(--border))', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    {isEditing ? (
                        <input
                            className="input"
                            style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem', width: '100%' }}
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                        />
                    ) : (
                        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{article.title}</h1>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'hsl(var(--muted-foreground))' }}>
                        <span>By {article.authorName}</span>
                        <span>{new Date(article.createdAt).toLocaleString()}</span>
                    </div>
                </div>

                {isEditing ? (
                    <textarea
                        className="input"
                        style={{ minHeight: '300px', lineHeight: '1.6', resize: 'vertical' }}
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                    />
                ) : (
                    <div style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap', minHeight: '200px' }}>
                        {article.content}
                    </div>
                )}

                {isAuthor && (
                    <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end', borderTop: '1px solid hsl(var(--border))', paddingTop: '1rem' }}>
                        {isEditing ? (
                            <>
                                <button onClick={handleUpdate} className="btn">Save Changes</button>
                                <button onClick={() => setIsEditing(false)} className="btn btn-secondary">Cancel</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => setIsEditing(true)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', height: 'auto' }}>Edit Article</button>
                                <button onClick={handleDelete} className="btn btn-destructive" style={{ padding: '0.5rem 1rem', height: 'auto' }}>Delete Article</button>
                            </>
                        )}
                    </div>
                )}
            </div>

            <CommentSection articleId={Number(articleId)} />
        </div>
    )
}
