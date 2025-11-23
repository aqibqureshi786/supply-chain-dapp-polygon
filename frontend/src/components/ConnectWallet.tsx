import React from 'react';
import { useWallet } from '../context/WalletContext';
import './ConnectWallet.css';

const ConnectWallet: React.FC = () => {
  const { account, connectWallet, disconnectWallet, isConnecting, error } = useWallet();

  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="connect-wallet">
      {error && <div className="wallet-error">{error}</div>}
      
      {!account ? (
        <button
          className="connect-button"
          onClick={connectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      ) : (
        <div className="wallet-connected">
          <span className="wallet-address">{formatAddress(account)}</span>
          <button className="disconnect-button" onClick={disconnectWallet}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default ConnectWallet;
