export default function Home() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', fontFamily: 'system-ui', color: '#64748b' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🏗️</div>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#0f172a', marginBottom: 8 }}>Site Renderer</h1>
        <p style={{ fontSize: 14 }}>Visit <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4 }}>/[pageKey]</code> to view a page</p>
      </div>
    </div>
  );
}
