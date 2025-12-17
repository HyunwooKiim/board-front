'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
    const router = useRouter()
    const [formData, setFormData] = useState({ username: '', password: '' })
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || 'Login failed')
            }

            if (data.success) {
                // Determine userId from response if available, or just set loggedIn
                // Ideally API returns userId. Let's assume we update API to return it or we parse it.
                // For now, let's update Login API to return userId.
                localStorage.setItem('isLoggedIn', 'true')
                localStorage.setItem('userId', data.data.userId) // We need to ensure API returns this

                // Force reload or redirect
                window.location.href = '/'
            } else {
                // If res.ok but data.success is false, it's an application-level error
                throw new Error(data.message || 'Login failed due to server logic.')
            }
        } catch (err: any) {
            setError(err.message)
        }
    }

    return (
        <div className="animate-slide-up" style={{ maxWidth: '400px', margin: '4rem auto 0' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '2rem', textAlign: 'center', letterSpacing: '-0.025em' }}>Login</h1>
            <form onSubmit={handleSubmit} className="card animate-scale-in delay-100" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {error && <div style={{ color: 'hsl(var(--destructive))', fontSize: '0.875rem', textAlign: 'center' }}>{error}</div>}

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Username</label>
                    <input
                        className="input"
                        value={formData.username}
                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                        required
                        placeholder="johndoe"
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Password</label>
                    <input
                        type="password"
                        className="input"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                        required
                        placeholder="••••••••"
                    />
                </div>

                <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem', height: '3rem', fontSize: '1rem' }}>Login</button>
            </form>
            <div className="animate-fade-in delay-200" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'hsl(var(--muted-foreground))' }}>
                Don't have an account? <Link href="/signup" style={{ textDecoration: 'underline', color: 'hsl(var(--primary))' }}>Sign up</Link>
            </div>
        </div>
    )
}
