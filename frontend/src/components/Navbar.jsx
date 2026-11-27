import React, { useState, useEffect } from 'react';
import logoImage from '../assets/Logo.png';

const Navbar = ({ onOpenJoin }) => {
  const [activeItem, setActiveItem] = useState('Home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Define nav items with their corresponding clean SVG icons
  const navItems = [
    { 
      name: 'Home', 
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ) 
    },
    { 
      name: 'About', 
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
      ) 
    },
    { 
      name: 'Why Choose Us', 
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ) 
    },
    { 
      name: 'Benefits', 
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z"/>
        </svg>
      ) 
    },
    { 
      name: 'Contact', 
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
        </svg>
      ) 
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map((itemObj) => {
        const id = itemObj.name.toLowerCase().replace(/\s+/g, '');
        const element = document.getElementById(id) || document.getElementById('home');
        return {
          item: itemObj.name,
          offset: element ? element.offsetTop - 150 : 0,
        };
      });

      const scrollPosition = window.scrollY;

      for (let i = sections.length - 1; i >= 0; i--) {
        if (scrollPosition >= sections[i].offset) {
          setActiveItem(sections[i].item);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <div 
        className="container-fluid py-3 sticky-top w-100" 
        style={{ 
          top: '0', 
          zIndex: 1050, 
          backgroundColor: '#ffffff', 
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
          fontFamily: "'Inter', sans-serif"
        }}
      >
        <div className="container px-2">
          
          <div className="d-flex align-items-center justify-content-between px-3 px-md-4 py-2 py-md-3 rounded-pill shadow-lg w-100" style={{ maxWidth: '900px', margin: '0 auto', backgroundColor: '#12161a', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            
            <a href="#home" className="d-flex align-items-center gap-2 text-decoration-none flex-shrink-0">
              <div 
                className="d-flex align-items-center justify-content-center overflow-hidden"
                style={{ 
                  width: '38px', 
                  height: '38px', 
                  backgroundColor: '#12161a', 
                  borderRadius: '50%' 
                }}
              >
                <img 
                  src={logoImage} 
                  alt="Logo" 
                  className="w-100 h-100 object-fit-cover"
                  style={{ backgroundColor: '#12161a', mixBlendMode: 'screen' }} 
                />
              </div>
              <span className="text-white fw-bold fs-6 tracking-wide" style={{ letterSpacing: '0.3px', whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif" }}>
                <span className="text-danger">Gen</span>Founders
              </span>
            </a>

            <div className="d-none d-lg-flex align-items-center gap-3 position-relative">
              {navItems.map((obj) => {
                const isActive = activeItem === obj.name;
                const linkId = `#${obj.name.toLowerCase().replace(/\s+/g, '')}`;

                return (
                  <a
                    key={obj.name}
                    href={linkId}
                    onClick={() => setActiveItem(obj.name)}
                    className="text-decoration-none position-relative px-2 py-2 d-flex flex-column align-items-center nav-link-item"
                    style={{ cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: "'Inter', sans-serif" }}
                  >
                    {isActive && (
                      <span 
                        className="position-absolute top-0 start-50 translate-middle-x bg-danger rounded-pill shadow-sm animate-indicator"
                        style={{ width: '20px', height: '3px', boxShadow: '0 0 8px #ff4d4d' }}
                      ></span>
                    )}
                    <span 
                      className={`position-relative z-2 fw-medium transition-all ${isActive ? 'text-danger' : 'text-light opacity-75'}`}
                      style={{ fontSize: '13px', textShadow: isActive ? '0 0 6px rgba(255, 77, 77, 0.8)' : 'none', transition: 'color 0.3s ease' }}
                    >
                      {obj.name}
                    </span>
                  </a>
                );
              })}
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                onClick={onOpenJoin}
                className="btn btn-danger btn-sm px-3.5 py-1.5 rounded-pill fw-semibold shadow-sm text-nowrap"
                style={{ fontSize: '13px', fontFamily: "'Inter', sans-serif", backgroundColor: '#dc3545', border: 'none' }}
              >
                Join
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="btn text-white d-lg-none border-0 p-1 fs-5 shadow-none d-flex align-items-center justify-content-center"
                aria-label="Toggle navigation"
                style={{ width: '38px', height: '38px', backgroundColor: 'transparent' }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 animate-fade-in"
          style={{ zIndex: 2000, backgroundColor: 'rgba(0, 0, 0, 0.65)', backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)' }}
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Premium Mobile Slide-in Drawer with Inter font & SVG Icons */}
      <div 
        className={`position-fixed top-0 start-0 h-100 text-white shadow-lg d-lg-none ${isMobileMenuOpen ? 'show' : ''}`}
        style={{ 
          width: '85%', 
          maxWidth: '330px', 
          zIndex: 2100, 
          backgroundColor: '#12161a',
          transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          WebkitTransform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          fontFamily: "'Inter', sans-serif"
        }}
      >
        <div className="p-4 d-flex flex-column h-100">
          
          {/* Drawer Header */}
          <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-secondary border-opacity-25">
            <div className="d-flex align-items-center gap-2.5">
              <div 
                className="d-flex align-items-center justify-content-center overflow-hidden shadow-sm"
                style={{ 
                  width: '38px', 
                  height: '38px', 
                  backgroundColor: '#1a2026', 
                  borderRadius: '50%',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                <img 
                  src={logoImage} 
                  alt="Logo" 
                  className="w-100 h-100 object-fit-cover"
                  style={{ backgroundColor: '#12161a', mixBlendMode: 'screen' }} 
                />
              </div>
              <span className="text-white fw-bold fs-6 tracking-wide" style={{ letterSpacing: '0.3px' }}>
                <span className="text-danger">Gen</span>Founders
              </span>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="btn btn-sm text-white rounded-circle p-0 d-flex align-items-center justify-content-center border border-secondary border-opacity-50 bg-dark shadow-sm"
              style={{ width: '34px', height: '34px' }}
            >
              ✕
            </button>
          </div>

          {/* Navigation Items List with Clean SVG Icons */}
          <div className="d-flex flex-column gap-2 flex-grow-1 py-2">
            {navItems.map((obj) => {
              const isActive = activeItem === obj.name;
              const linkId = `#${obj.name.toLowerCase().replace(/\s+/g, '')}`;
              return (
                <a
                  key={obj.name}
                  href={linkId}
                  onClick={() => {
                    setActiveItem(obj.name);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`text-decoration-none py-3 px-3.5 rounded-3 fw-medium d-flex align-items-center justify-content-between ${
                    isActive 
                      ? 'text-white bg-danger shadow-sm fw-semibold' 
                      : 'text-light opacity-85 hover-bg'
                  }`}
                  style={{ 
                    fontSize: '14.5px', 
                    transition: 'all 0.2s ease',
                    backgroundColor: isActive ? '#dc3545' : 'transparent'
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <span className={`${isActive ? 'text-white' : 'text-danger'} d-flex align-items-center`}>
                      {obj.icon}
                    </span>
                    <span>{obj.name}</span>
                  </div>
                  {isActive && (
                    <span className="badge bg-white text-danger rounded-pill px-2 py-1 shadow-sm" style={{ fontSize: '10px' }}>
                      Active
                    </span>
                  )}
                </a>
              );
            })}
          </div>

          {/* Drawer Footer / Join Button */}
          <div className="pt-4 border-top border-secondary border-opacity-25 mt-auto">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenJoin();
              }}
              className="btn btn-danger w-100 py-3 rounded-pill fw-semibold shadow-sm text-white d-flex align-items-center justify-content-center gap-2"
              style={{ fontSize: '15px', backgroundColor: '#dc3545', border: 'none' }}
            >
              <span>Join Community</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>

        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        html {
          scroll-behavior: smooth;
        }
        @keyframes fadeInIndicator {
          from {
            opacity: 0;
            transform: translate(-50%, -4px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }
        .animate-indicator {
          animation: fadeInIndicator 0.3s ease-in-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fadeIn 0.25s ease-out forwards;
        }
        .hover-bg:hover {
          background-color: rgba(255, 255, 255, 0.06);
          color: #fff !important;
          opacity: 1 !important;
        }
      `}</style>
    </>
  );
};

export default Navbar;