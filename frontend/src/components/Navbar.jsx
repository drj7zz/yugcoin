import React, { useState, useRef, useEffect } from 'react';
import { LogOut, RefreshCw, ChevronDown, UserRound, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.webp';

function BrandMark() {
  return (
    <div className="navbar-brand flex items-center" style={{ cursor: 'pointer', background: 'transparent', border: 'none' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <span className="navbar-brand-text">YugCoin</span>
    </div>
  );
}

export default function Navbar({ user, activeTab, setActiveTab, onOpenAuth, onLogout, onRefresh }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // Close the mobile menu when leaving guest view (login) or on resize to desktop
  useEffect(() => {
    const close = () => { if (window.innerWidth > 768) setMobileMenuOpen(false); };
    window.addEventListener('resize', close);
    return () => window.removeEventListener('resize', close);
  }, []);
  useEffect(() => { if (user) setMobileMenuOpen(false); }, [user]);

  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  return (
    <>
      <nav className="glass-card app-navbar">
        <BrandMark />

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
              {/* Flat links — desktop only */}
              <div className="navbar-guest-actions navbar-guest-flat" style={{ gap: '0.6rem' }}>
                <button className="navbar-flat-link" onClick={() => navigate('/')} style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                  Home
                </button>
                {['about', 'contribute', 'privacy', 'help'].map(id => (
                  <button key={id} className="navbar-flat-link" onClick={() => navigate(`/info/${id}`)} style={{ fontSize: '0.88rem' }}>
                    {id.charAt(0).toUpperCase() + id.slice(1)}
                  </button>
                ))}
                <button className="navbar-flat-link navbar-flat-link-strong" onClick={() => onOpenAuth('login')} style={{ fontSize: '0.88rem', fontWeight: 800 }}>
                  Open Wallet
                </button>
              </div>

              {/* Hamburger — mobile only */}
              <button
                type="button"
                className="navbar-hamburger"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen(o => !o)}
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {mobileMenuOpen && (
                <div className="navbar-mobile-menu glass-card animate-slide-in" role="menu">
                  <button className="navbar-mobile-item" onClick={() => { setMobileMenuOpen(false); navigate('/'); }}>
                    Home
                  </button>
                  {['about', 'contribute', 'privacy', 'help'].map(id => (
                    <button key={id} className="navbar-mobile-item" onClick={() => { setMobileMenuOpen(false); navigate(`/info/${id}`); }}>
                      {id.charAt(0).toUpperCase() + id.slice(1)}
                    </button>
                  ))}
                  <button className="navbar-mobile-item navbar-mobile-item-cta" onClick={() => { setMobileMenuOpen(false); onOpenAuth('login'); }}>
                    Open Wallet
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
