export default function Loading() {
    return (
        <div style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            height: '100vh', background: '#0a0a0a', color: '#00a859'
        }}>
            <div style={{
                width: 40, height: 40, border: '3px solid #1a1a1a',
                borderTop: '3px solid #00a859', borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            <p style={{ marginTop: 16, color: '#666', fontSize: 14 }}>Loading JudicialGPT...</p>
        </div>
    );
}
