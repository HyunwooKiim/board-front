import Link from 'next/link'

export default function Home() {
  return (
    <div style={{ textAlign: 'center', paddingTop: '6rem' }}>
      <div className="animate-slide-up">
        <h1 style={{
          fontSize: '4rem',
          fontWeight: '900',
          marginBottom: '1.5rem',
          letterSpacing: '-0.05em',
          lineHeight: '1.1'
        }}>
          Simplicity is the <br />
          <span style={{ color: 'hsl(var(--primary))' }}>Ultimate Sophistication.</span>
        </h1>
        <p style={{
          fontSize: '1.35rem',
          color: 'hsl(var(--muted-foreground))',
          marginBottom: '3rem',
          maxWidth: '600px',
          marginLeft: 'auto',
          marginRight: 'auto',
          lineHeight: '1.6'
        }}>
          GCGC Board provides a calm, focused environment for your thoughts.
          Built with speed and aesthetics in mind.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link href="/articles" className="btn animate-scale-in delay-200" style={{ fontSize: '1.1rem', height: '3.5rem', padding: '0 2.5rem' }}>
            Start Reading
          </Link>
        </div>
      </div>

      {/* Abstract decorative elements */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)',
        filter: 'blur(40px)',
        zIndex: -1,
        animation: 'fadeIn 2s ease-out'
      }}></div>
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, hsl(var(--primary) / 0.05) 0%, transparent 70%)',
        filter: 'blur(60px)',
        zIndex: -1,
        animation: 'fadeIn 2s ease-out 0.5s backwards'
      }}></div>
    </div>
  )
}
