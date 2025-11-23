import React, { ReactNode } from 'react';
import Header from './Header';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="layout">
      <Header />
      <main className="main-content">
        <div className="content-container">
          {children}
        </div>
      </main>
      <footer className="footer">
        <p>&copy; 2025 Aqib Mehmood Qureshi - Supply Chain DApp</p>
      </footer>
    </div>
  );
};

export default Layout;
