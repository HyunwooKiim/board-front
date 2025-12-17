'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupPage() {
    const router = useRouter()
    const [formData, setFormData] = useState({ username: '', password: '', nickname: '' })
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const res = await fetch('/api/v1/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })
            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.message || 'Signup failed')
            }

            router.push('/login')
        } catch (err: any) {
            setError(err.message)
        }
    }

    return (
        <div className="animate-slide-up" style={{ maxWidth: '400px', margin: '4rem auto 0' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '2rem', textAlign: 'center', letterSpacing: '-0.025em' }}>Sign Up</h1>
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
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>Nickname</label>
                    <input
                        className="input"
                        value={formData.nickname}
                        onChange={e => setFormData({ ...formData, nickname: e.target.value })}
                        required
                        placeholder="John"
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

                <button type="submit" className="btn" style={{ width: '100%', marginTop: '1rem', height: '3rem', fontSize: '1rem' }}>Sign Up</button>
            </form>
            <div className="animate-fade-in delay-200" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'hsl(var(--muted-foreground))' }}>
                Already have an account? <Link href="/login" style={{ textDecoration: 'underline', color: 'hsl(var(--primary))' }}>Login</Link>
            </div>
        </div>
    )
}
