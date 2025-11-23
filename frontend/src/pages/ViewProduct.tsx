import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { useContract, getStatusText, getStatusClass } from '../hooks/useContract';
import '../pages/RegisterProduct.css';

interface ProductData {
  id: string;
  name: string;
  description: string;
  currentOwner: string;
  status: number;
  exists: boolean;
  historyLength: number;
}

interface HistoryItem {
  actor: string;
  action: string;
  timestamp: bigint;
}

const ViewProduct: React.FC = () => {
  const { account } = useWallet();
  const { contract, readOnlyContract } = useContract();
  const [productId, setProductId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const contractToUse = contract || readOnlyContract;
    if (!contractToUse) {
      setError('Unable to connect to contract');
      return;
    }

    setLoading(true);
    setError(null);
    setProductData(null);
    setHistoryData([]);

    try {
      console.log('Fetching product:', productId);
      
      // Get product details
      const product = await contractToUse.getProduct(productId);
      console.log('Product data:', product);
      
      const productInfo: ProductData = {
        id: product[0].toString(),
        name: product[1],
        description: product[2],
        currentOwner: product[3],
        status: Number(product[4]),
        exists: product[5],
        historyLength: Number(product[6]),
      };
      
      setProductData(productInfo);
      
      // Fetch history items
      const history: HistoryItem[] = [];
      for (let i = 0; i < productInfo.historyLength; i++) {
        const item = await contractToUse.getHistoryItem(productId, i);
        history.push({
          actor: item[0],
          action: item[1],
          timestamp: item[2],
        });
      }
      
      setHistoryData(history);
      console.log('History data:', history);
      
    } catch (err: any) {
      console.error('Error fetching product:', err);
      
      if (err.message?.includes('Product does not exist')) {
        setError(`❌ Product with ID ${productId} does not exist`);
      } else {
        setError(`Failed to fetch product: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: number) => {
    return (
      <span className={`status-badge ${getStatusClass(status)}`}>
        {getStatusText(status)}
      </span>
    );
  };

  const formatTimestamp = (timestamp: bigint): string => {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleString();
  };

  return (
    <div className="page-container">
      <h2 className="page-title">View Product & History</h2>
      <p className="page-description">
        Search for a product by ID to view its details and complete supply chain history.
      </p>

      {error && (
        <div className="error-box">
          <p>{error}</p>
        </div>
      )}

      <div className="form-container">
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label htmlFor="productId">Product ID</label>
            <input
              type="number"
              id="productId"
              name="productId"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              placeholder="Enter product ID"
              min="1"
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? '⏳ Loading...' : 'Search Product'}
          </button>
        </form>
      </div>

      {productData && (
        <div style={{ marginTop: '2rem' }}>
          <div className="product-card">
            <h3>📦 Product Details</h3>
            <div className="product-info">
              <p><strong>ID:</strong> {productData.id}</p>
              <p><strong>Name:</strong> {productData.name}</p>
              <p><strong>Description:</strong> {productData.description}</p>
              <p><strong>Current Owner:</strong> {productData.currentOwner}</p>
              <p><strong>Status:</strong> {getStatusBadge(productData.status)}</p>
              <p><strong>History Events:</strong> {productData.historyLength}</p>
            </div>
          </div>

          <div className="product-card">
            <h3>📜 Supply Chain History ({historyData.length} events)</h3>
            {historyData.length === 0 ? (
              <p>No history available</p>
            ) : (
              <ul className="history-list">
                {historyData.map((item, index) => (
                  <li key={index} className="history-item">
                    <p><strong>#{index + 1} - Action:</strong> {item.action}</p>
                    <p><strong>Actor:</strong> {item.actor}</p>
                    <p><strong>Timestamp:</strong> {formatTimestamp(item.timestamp)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="info-box" style={{ marginTop: '2rem' }}>
        <p>💡 {account ? 'You are connected. Product data is fetched from the blockchain.' : 'You can view products without connecting a wallet.'}</p>
      </div>
    </div>
  );
};

export default ViewProduct;
