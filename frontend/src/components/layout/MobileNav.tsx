import React, { useState } from 'react';
import { NavLink } from 'react-router';
import { Menu, X, Compass, UploadCloud, FileCheck2, ShieldAlert, Recycle, ScanSearch } from 'lucide-react';
import { useAnalysis } from '../../context/AnalysisContext';
import { ServiceStatusBadge } from './ServiceStatusBadge';

export const MobileNav: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { activeAnalysis } = useAnalysis();

  const navItems = [
    { to: '/', label: 'Overview', icon: Compass, exact: true },
    { to: '/analyze', label: 'Batch Analysis', icon: UploadCloud },
    { to: '/results', label: 'Analysis Results', icon: FileCheck2 },
    { to: '/risk', label: 'Risk Assessment', icon: ShieldAlert },
    { to: '/circular', label: 'Circular Options', icon: Recycle },
    { to: '/detect', label: 'Object Detection', icon: ScanSearch },
  ];

  return (
    <header
      style={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid var(--color-line)',
        padding: '12px 16px',
        position: 'sticky',
        top: 0,
        zIndex: 30,
        display: 'none',
      }}
      className="mobile-header-bar"
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '22px',
              height: '22px',
              backgroundColor: 'var(--color-forest)',
              borderRadius: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '12px',
            }}
          >
            C
          </div>
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '18px',
              fontWeight: 600,
              color: 'var(--color-forest)',
            }}
          >
            CircuLens
          </span>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          style={{
            background: 'none',
            border: '1px solid var(--color-line)',
            borderRadius: '4px',
            padding: '6px',
            cursor: 'pointer',
            color: 'var(--color-ink)',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {isOpen && (
        <div
          style={{
            marginTop: '12px',
            paddingTop: '12px',
            borderTop: '1px solid var(--color-line-light)',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={() => setIsOpen(false)}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '4px',
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#FFFFFF' : 'var(--color-muted)',
                  backgroundColor: isActive ? 'var(--color-forest)' : 'transparent',
                })}
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {activeAnalysis && item.to !== '/' && item.to !== '/analyze' && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: '10px',
                      backgroundColor: '#E6F0E8',
                      color: '#123524',
                      padding: '1px 6px',
                      borderRadius: '3px',
                      fontWeight: 600,
                    }}
                  >
                    Ready
                  </span>
                )}
              </NavLink>
            );
          })}

          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--color-line-light)' }}>
            <ServiceStatusBadge />
          </div>
        </div>
      )}
    </header>
  );
};
