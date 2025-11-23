import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ConnectWallet from './ConnectWallet';
import { useWallet } from '../context/WalletContext';
import './Header.css';

const Header: React.FC = () => {
  const location = useLocation();
  const { provider } = useWallet();
  const [network, setNetwork] = useState<string>('');

  useEffect(() => {
    const getNetwork = async () => {
      if (provider) {
        const net = await provider.getNetwork();
        const chainId = Number(net.chainId);
        if (chainId === 80002) {
          setNetwork('Amoy Testnet');
        } else if (chainId === 137) {
          setNetwork('Polygon Mainnet');
        } else if (chainId === 31337) {
          setNetwork('Hardhat Local');
        } else {
          setNetwork(`Chain ID: ${chainId}`);
        }
      }
    };
    getNetwork();
  }, [provider]);

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <h1 className="header-title">Aqib Mehmood Qureshi</h1>
          <p className="header-subtitle">Supply Chain Management DApp</p>
          {network && <p className="header-network">🌐 {network}</p>}
        </div>

        <nav className="header-nav">
          <Link
            to="/roles"
            className={`nav-link ${location.pathname === '/roles' ? 'active' : ''}`}
          >
            Assign Roles
          </Link>
          <Link
            to="/register"
            className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}
          >
            Register Product
          </Link>
          <Link
            to="/transfer"
            className={`nav-link ${location.pathname === '/transfer' ? 'active' : ''}`}
          >
            Transfer Product
          </Link>
          <Link
            to="/view"
            className={`nav-link ${location.pathname === '/view' ? 'active' : ''}`}
          >
            View Product
          </Link>
        </nav>

        <div className="header-right">
          <ConnectWallet />
        </div>
      </div>
    </header>
  );
};

export default Header;
