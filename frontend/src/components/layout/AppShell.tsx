import React, { type ReactNode } from 'react';
import { NavigationRail } from './NavigationRail';
import { MobileNav } from './MobileNav';

interface AppShellProps {
  children: ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-paper)' }}>
      {/* Desktop Navigation Rail */}
      <div className="desktop-nav-container">
        <NavigationRail />
      </div>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <MobileNav />
        <main
          style={{
            flex: 1,
            padding: '36px 40px',
            maxWidth: '1280px',
            width: '100%',
            margin: '0 auto',
            boxSizing: 'border-box',
          }}
          className="main-content-measure"
        >
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .desktop-nav-container {
            display: none !important;
          }
          .mobile-header-bar {
            display: block !important;
          }
          .main-content-measure {
            padding: 20px 16px !important;
          }
        }
      `}</style>
    </div>
  );
};
