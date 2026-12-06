import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, HelpCircle, Home, LogOut, RefreshCw, ChevronDown, UserRound, Wallet } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

function BrandMark({ onClick }) {
  return (
    <button type="button" className="navbar-brand flex items-center" aria-label="YugCoin home" style={{ cursor: 'pointer', background: 'transparent', border: 'none' }} onClick={onClick}>
      <span className="navbar-brand-text">YugCoin</span>
    </button>
  );
}

export default function Navbar({ user, activeTab, setActiveTab, onOpenAuth, onLogout, onRefresh }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const initial = (user?.name || 'U').charAt(0).toUpperCase();
  const isAuthPage = ['/login', '/register'].includes(location.pathname);
  const isAboutPage = ['/info/about', '/info/contribute'].includes(location.pathname);
  const isSupportPage = ['/info/support', '/info/help', '/info/privacy'].includes(location.pathname);

  return (
    <>
      <nav className={`glass-card app-navbar${isAuthPage ? ' app-navbar--auth' : ''}`}>
        <BrandMark onClick={() => { navigate('/'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />

        <div className="navbar-content">
          {user ? (
            <>
              <div className="navbar-actions" style={{ gap: '0.6rem' }}>
                <button
                  onClick={onRefresh}
                  className="liquid-btn-secondary flex items-center justify-center"
                  title="Refresh balance"
                  style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}
                >
                  <RefreshCw size={16} />
                </button>

                <div className="profile-menu" ref={menuRef} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    className="navbar-user profile-nav-trigger flex items-center gap-2"
                    onClick={() => setMenuOpen(o => !o)}
                    style={{ background: 'transparent' }}
                  >
                    <div className="flex items-center justify-center font-bold" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary)', color: '#18191c' }}>
                      {initial}
                    </div>
                    <div className="flex flex-col" style={{ lineHeight: 1.2, alignItems: 'flex-start' }}>
                      <span className="font-bold" style={{ fontSize: '0.82rem' }}>{user.name}</span>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{user.email}</span>
                    </div>
                    <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
                  </button>

                  {menuOpen && (
                    <div className="profile-dropdown animate-slide-in" role="menu">
                      <div className="profile-dropdown-head flex flex-col" style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)' }}>
                        <strong style={{ fontSize: '0.9rem' }}>{user.name}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</span>
                      </div>
                      <button type="button" className="profile-dropdown-item flex items-center gap-2" onClick={() => { setMenuOpen(false); setActiveTab('profile'); }}>
                        <UserRound size={15} /> Profile & Security
                      </button>
                      <button type="button" className="profile-dropdown-item flex items-center gap-2" onClick={onRefresh}>
                        <RefreshCw size={15} /> Refresh Balance
                      </button>
                      <button type="button" className="profile-dropdown-item flex items-center gap-2" onClick={() => { setMenuOpen(false); onLogout(); }} style={{ color: 'var(--danger)' }}>
                        <LogOut size={15} /> Log out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="navbar-guest-wrap">
              <div className="navbar-guest-actions navbar-guest-flat" style={{ gap: '0.6rem' }}>
                <button className="navbar-flat-link" data-active={location.pathname === '/'} onClick={() => navigate('/')} style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                  Home
                </button>
                <button className="navbar-flat-link" data-active={isAboutPage} onClick={() => navigate('/info/about')} style={{ fontSize: '0.88rem' }}>
                  About
                </button>
                <button className="navbar-flat-link" data-active={isSupportPage} onClick={() => navigate('/info/support')} style={{ fontSize: '0.88rem' }}>
                  Support
                </button>
                <button className="navbar-flat-link navbar-flat-link-strong" onClick={() => onOpenAuth('login')} style={{ fontSize: '0.88rem', fontWeight: 800 }}>
                  Wallet
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {!user && !isAuthPage && (
        <nav className="mobile-bottom-nav glass-card" aria-label="Primary navigation">
          <button type="button" className="mobile-bottom-nav-item" data-active={location.pathname === '/'} aria-current={location.pathname === '/' ? 'page' : undefined} onClick={() => navigate('/')}>
            <Home size={18} /><span>Home</span>
          </button>
          <button type="button" className="mobile-bottom-nav-item" data-active={isAboutPage} aria-current={isAboutPage ? 'page' : undefined} onClick={() => navigate('/info/about')}>
            <BookOpen size={18} /><span>About</span>
          </button>
          <button type="button" className="mobile-bottom-nav-item" data-active={isSupportPage} aria-current={isSupportPage ? 'page' : undefined} onClick={() => navigate('/info/support')}>
            <HelpCircle size={18} /><span>Support</span>
          </button>
          <button type="button" className="mobile-bottom-nav-item" onClick={() => onOpenAuth('login')}>
            <Wallet size={18} /><span>Wallet</span>
          </button>
        </nav>
      )}
    </>
  );
}
