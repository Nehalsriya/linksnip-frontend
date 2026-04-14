import React, { useState, useEffect } from 'react';

function Dashboard({ token, user, onLogout }) {
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDays, setExpiryDays] = useState('');
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [qrModal, setQrModal] = useState(null);

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      const res = await fetch('https://linksnip-backend-1.onrender.com/api/urls', { headers });
      const data = await res.json();
      setUrls(data);
    } catch (err) {
      setError('Failed to fetch URLs');
    }
  };

  const handleShorten = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('https://linksnip-backend-1.onrender.com/api/shorten', {
        method: 'POST',
        headers,
        body: JSON.stringify({ originalUrl, customAlias, expiryDays: expiryDays || null })
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      setSuccess(data.shortUrl);
      setOriginalUrl('');
      setCustomAlias('');
      setExpiryDays('');
      fetchUrls();
    } catch (err) {
      setError('Server error!');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`https://linksnip-backend-1.onrender.com/api/urls/${id}`, { method: 'DELETE', headers });
      fetchUrls();
    } catch (err) {
      setError('Failed to delete');
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    alert('Copied to clipboard!');
  };

  const totalClicks = urls.reduce((sum, u) => sum + u.clicks, 0);

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', fontFamily: 'Arial' }}>
      {/* Navbar */}
      <div style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ color: 'white', margin: 0 }}>LinkSnip</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ color: 'white', fontSize: '14px' }}>👋 {user.name}</span>
          <button onClick={onLogout} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '8px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 16px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '32px' }}>
          {[
            { label: 'Total URLs', value: urls.length },
            { label: 'Total Clicks', value: totalClicks },
            { label: 'Active URLs', value: urls.filter(u => !u.expiresAt || new Date() < new Date(u.expiresAt)).length }
          ].map((stat, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea', margin: '0 0 4px' }}>{stat.value}</p>
              <p style={{ fontSize: '13px', color: '#888', margin: 0 }}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Shorten Form */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#333' }}>Shorten a URL</h3>
          <form onSubmit={handleShorten}>
            <input
              type="text" placeholder="Paste your long URL here (https://...)"
              value={originalUrl} onChange={(e) => setOriginalUrl(e.target.value)}
              style={{ width: '100%', padding: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '12px', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <input
                type="text" placeholder="Custom alias (no spaces)"
                value={customAlias} onChange={(e) => setCustomAlias(e.target.value.replace(/\s/g, ''))}
                style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' }}
              />
              <input
                type="number" placeholder="Expiry days (optional)"
                value={expiryDays} onChange={(e) => setExpiryDays(e.target.value)}
                style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px' }}
              />
            </div>
            {error && <p style={{ color: 'red', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}
            {success && (
              <div style={{ background: '#f0fff4', border: '1px solid #68d391', borderRadius: '8px', padding: '12px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <a href={success} target="_blank" rel="noreferrer" style={{ color: '#38a169', fontWeight: 'bold' }}>{success}</a>
                <button onClick={() => handleCopy(success)} style={{ padding: '6px 12px', background: '#38a169', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Copy</button>
              </div>
            )}
            <button type="submit" style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', cursor: 'pointer', fontWeight: 'bold' }}>
              {loading ? 'Shortening...' : 'Shorten URL'}
            </button>
          </form>
        </div>

        {/* URL List */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 16px', color: '#333' }}>Your URLs</h3>
          {urls.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '32px' }}>No URLs yet — shorten your first one above!</p>
          ) : (
            urls.map((url) => (
              <div key={url._id} style={{ border: '1px solid #eee', borderRadius: '8px', padding: '16px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#888', wordBreak: 'break-all' }}>{url.originalUrl.substring(0, 60)}...</p>
                    <a href={`https://linksnip-backend-1.onrender.com/${url.shortCode}`} target="_blank" rel="noreferrer" style={{ color: '#667eea', fontWeight: 'bold', fontSize: '14px' }}>
                      linksnip-backend-1.onrender.com/{url.shortCode}
                    </a>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                      <span style={{ fontSize: '12px', background: '#f0f0f0', padding: '2px 8px', borderRadius: '12px' }}>Clicks: {url.clicks}</span>
                      {url.expiresAt && <span style={{ fontSize: '12px', background: '#fff3f3', color: '#e53e3e', padding: '2px 8px', borderRadius: '12px' }}>Expires: {new Date(url.expiresAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleCopy(`https://linksnip-backend-1.onrender.com/${url.shortCode}`)} style={{ padding: '6px 12px', background: '#667eea', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Copy</button>
                    <button onClick={() => setQrModal(url)} style={{ padding: '6px 12px', background: '#764ba2', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>QR</button>
                    <button onClick={() => handleDelete(url._id)} style={{ padding: '6px 12px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* QR Modal */}
      {qrModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '32px', textAlign: 'center', maxWidth: '300px' }}>
            <h3 style={{ margin: '0 0 16px' }}>QR Code</h3>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://linksnip-backend-1.onrender.com/${qrModal.shortCode}`}
              alt="QR Code"
              style={{ width: '200px', height: '200px' }}
            />
            <p style={{ fontSize: '12px', color: '#888', margin: '12px 0' }}>linksnip-backend-1.onrender.com/{qrModal.shortCode}</p>
            <button onClick={() => setQrModal(null)} style={{ padding: '8px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
