'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function WritePage() {
    const router = useRouter()
    const [formData, setFormData] = useState({ title: '', content: '' })
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch('/api/v1/articles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, boardId: 1 }) // Default boardId 1
            })

            const json = await res.json()
            if (json.success) {
                router.push(`/articles/${json.data.articleId}`)
            } else {
                alert(json.message || 'Failed to create article')
            }
        } catch (error) {
            console.error(error)
            alert('Error creating article')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>Write Article</h1>

            <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Title</label>
                    <input
                        className="input"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        required
                        placeholder="Enter article title"
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Content</label>
                    <textarea
                        className="input"
                        style={{ height: '300px', resize: 'vertical' }}
                        value={formData.content}
                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                        required
                        placeholder="Write your content here..."
                    />
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => router.back()} className="btn btn-secondary">Cancel</button>
                    <button type="submit" className="btn" disabled={loading}>{loading ? 'Submitting...' : 'Submit'}</button>
                </div>
            </form>
        </div>
    )
}
