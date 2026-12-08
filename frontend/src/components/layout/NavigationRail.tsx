import React from 'react';
import { NavLink } from 'react-router';
import { 
  Compass, 
  UploadCloud, 
  FileCheck2, 
  ShieldAlert, 
  Recycle, 
  RotateCcw,
  ScanSearch,
} from 'lucide-react';
import { useAnalysis } from '../../context/AnalysisContext';
import { ServiceStatusBadge } from './ServiceStatusBadge';

export const NavigationRail: React.FC = () => {
  const { activeAnalysis, resetSession } = useAnalysis();

  const navItems = [
    { to: '/', label: 'Overview', icon: Compass, exact: true },
    { to: '/analyze', label: 'Batch Analysis', icon: UploadCloud },
    { 
      to: '/results', 
      label: 'Analysis Results', 
      icon: FileCheck2,
      badge: activeAnalysis ? 'Ready' : undefined
    },
    { 
      to: '/risk', 
      label: 'Risk Assessment', 
      icon: ShieldAlert,
      badge: activeAnalysis ? 'Ready' : undefined
    },
    { 
      to: '/circular', 
      label: 'Circular Options', 
      icon: Recycle,
      badge: activeAnalysis ? 'Ready' : undefined
    },
    {
      to: '/detect',
      label: 'Object Detection',
      icon: ScanSearch,
    },
  ];

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid var(--color-line)',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          padding: '24px 20px 18px 20px',
          borderBottom: '1px solid var(--color-line-light)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '4px' }}>
          <div
            style={{
              width: '24px',
              height: '24px',
              backgroundColor: 'var(--color-forest)',
              borderRadius: '3px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            C
          </div>
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '19px',
              fontWeight: 600,
              color: 'var(--color-forest)',
              letterSpacing: '-0.02em',
            }}
          >
            CircuLens
          </span>
        </div>
        <p
          style={{
            fontSize: '11px',
            color: 'var(--color-muted)',
            lineHeight: '1.3',
            margin: '2px 0 0 0',
          }}
        >
          Chili quality · Post-harvest decisions
        </p>
      </div>

      {/* Navigation List */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <div
          style={{
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'var(--color-sage)',
            padding: '4px 8px',
            letterSpacing: '0.04em',
            marginBottom: '4px',
          }}
        >
          Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '9px 12px',
                borderRadius: '4px',
                textDecoration: 'none',
                fontSize: '13.5px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#FFFFFF' : 'var(--color-muted)',
                backgroundColor: isActive ? 'var(--color-forest)' : 'transparent',
                
                transition: 'all 120ms ease',
              })}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Icon size={16} color="currentColor" />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  style={{
                    fontSize: '10px',
                    backgroundColor: '#E6F0E8',
                    color: '#123524',
                    padding: '1px 6px',
                    borderRadius: '3px',
                    fontWeight: 600,
                    border: '1px solid #C1C8C1',
                  }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}

        {activeAnalysis && (
          <div
            style={{
              marginTop: '16px',
              padding: '10px 12px',
              backgroundColor: '#ECF6EE',
              border: '1px solid #C1C8C1',
              borderRadius: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: '#123524' }}>
                Active Session Batch
              </span>
              <button
                onClick={resetSession}
                title="Reset batch session"
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#414843',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '11px',
                }}
              >
                <RotateCcw size={11} />
                <span>Reset</span>
              </button>
            </div>
            <div style={{ fontSize: '11.5px', color: '#414843' }}>
              Crop: <strong style={{ color: '#151D19' }}>{activeAnalysis.batch.crop_type}</strong>
            </div>
            <div style={{ fontSize: '11.5px', color: '#414843' }}>
              Condition:{' '}
              <strong style={{ color: '#151D19', textTransform: 'capitalize' }}>
                {activeAnalysis.analysis.quality}
              </strong>
            </div>
          </div>
        )}
      </nav>

      {/* Footer / Status */}
      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--color-line-light)' }}>
        <ServiceStatusBadge />
      </div>
    </aside>
  );
};
