'use client'

import Link from 'next/link'
import { useEffect, useState, useRef, useCallback } from 'react'

interface Article {
    articleId: number
    title: string
    authorName: string
    createdAt: string
    boardId: number
}

export default function ArticleListPage() {
    const [articles, setArticles] = useState<Article[]>([])
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const isLoadingRef = useRef(false) // Ref for synchronous access
    const observer = useRef<IntersectionObserver | null>(null)

    // Increase page size to reduce fetch frequency
    const PAGE_SIZE = 50

    const lastArticleRef = useCallback((node: HTMLAnchorElement) => {
        if (loading) return
        if (observer.current) observer.current.disconnect()
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore && !isLoadingRef.current) {
                loadMoreArticles()
            }
        })
        if (node) observer.current.observe(node)
    }, [loading, hasMore])

    const loadMoreArticles = async () => {
        // Double check using ref
        if (isLoadingRef.current || !hasMore) return

        setLoading(true)
        isLoadingRef.current = true

        try {
            const lastId = articles.length > 0 ? articles[articles.length - 1].articleId : ''
            const res = await fetch(`/api/v1/articles?pageSize=${PAGE_SIZE}&lastArticleId=${lastId}`, { cache: 'no-store' })
            const json = await res.json()

            if (json.success) {
                const newArticles = json.data
                if (newArticles.length < PAGE_SIZE) setHasMore(false)

                setArticles(prev => {
                    const existingIds = new Set(prev.map(a => a.articleId))
                    const uniqueNew = newArticles.filter((a: Article) => !existingIds.has(a.articleId))
                    return [...prev, ...uniqueNew]
                })
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
            isLoadingRef.current = false
        }
    }

    useEffect(() => {
        // Simple fix for Strict Mode double-invocation:
        // In real app, we might use React Query or check ref.
        // Here, we just clear and fetch.
        setArticles([])
        setHasMore(true)
        setLoading(false)

        // Use a timeout or simple logic to fetch initial data safely
        loadMoreArticles()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Articles</h1>
                <Link href="/articles/write" className="btn">Write Article</Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {articles.map((article, index) => (
                    <Link
                        href={`/articles/${article.articleId}`}
                        key={`${article.articleId}-${index}`}
                        ref={index === articles.length - 1 ? lastArticleRef : null}
                        className="card hover-lift"
                        style={{
                            display: 'block',
                            cursor: 'pointer',
                            textDecoration: 'none'
                        }}
                    >
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{article.title}</h2>
                        <div style={{ fontSize: '0.875rem', color: 'hsl(var(--muted-foreground))', display: 'flex', justifyContent: 'space-between' }}>
                            <span>By {article.authorName}</span>
                            <span>{new Date(article.createdAt).toLocaleDateString()}</span>
                        </div>
                    </Link>
                ))}

                {loading && <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>}
                {!hasMore && articles.length > 0 && <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem', color: 'hsl(var(--muted-foreground))' }}>No more articles</div>}
                {!loading && articles.length === 0 && <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem' }}>No articles found. Be the first to write one!</div>}
            </div>
        </div>
    )
}
