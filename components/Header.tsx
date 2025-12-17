'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Header() {
    const router = useRouter()
    const [isLoggedIn, setIsLoggedIn] = useState(false)

    useEffect(() => {
        const storedIsLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
        setIsLoggedIn(storedIsLoggedIn)
    }, [])

    const handleLogout = async () => {
        try {
            await fetch('/api/v1/auth/logout', { method: 'POST' })
            localStorage.removeItem('isLoggedIn')
            localStorage.removeItem('userId')
            setIsLoggedIn(false)
            router.push('/')
            router.refresh()
        } catch (error) {
            console.error('Logout failed', error)
        }
    }

    return (
        <header className="glass" style={{
            position: 'sticky',
            top: 0,
            zIndex: 50,
            width: '100%',
        }}>
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '4rem'
            }}>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <Link href="/" style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.05em' }}>GCGC Board</Link>
                    <Link href="/articles" style={{ fontSize: '0.95rem', fontWeight: '500', color: 'hsl(var(--muted-foreground))' }} className="hover-lift">Articles</Link>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    {isLoggedIn ? (
                        <>
                            <Link href="/articles/write" className="btn">Write Article</Link>
                            <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="btn btn-secondary">Login</Link>
                            <Link href="/signup" className="btn">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    )
}
