import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { useContract } from '../hooks/useContract';
import '../pages/RegisterProduct.css';

const TransferProduct: React.FC = () => {
  const { account } = useWallet();
  const { contract } = useContract();
  const [formData, setFormData] = useState({
    productId: '',
    recipientAddress: '',
    recipientRole: 'Distributor',
    action: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contract || !account) {
      setError('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      console.log('Transferring product:', formData);
      
      // Call the contract function
      const tx = await contract.transferProduct(
        formData.productId,
        formData.recipientAddress,
        formData.recipientRole,
        formData.action
      );
      console.log('Transaction sent:', tx.hash);
      
      // Wait for transaction to be mined
      const receipt = await tx.wait();
      console.log('Transaction mined:', receipt);
      
      setSuccess(`✅ Product ${formData.productId} transferred successfully to ${formData.recipientAddress.substring(0, 6)}...${formData.recipientAddress.substring(38)}`);
      
      // Reset form
      setFormData({
        productId: '',
        recipientAddress: '',
        recipientRole: 'Distributor',
        action: '',
      });
      
    } catch (err: any) {
      console.error('Error transferring product:', err);
      
      if (err.code === 'ACTION_REJECTED') {
        setError('Transaction was rejected by user');
      } else if (err.message?.includes('Only current owner')) {
        setError('❌ Only the current owner can transfer this product');
      } else if (err.message?.includes('Product does not exist')) {
        setError('❌ Product does not exist. Please check the product ID');
      } else if (err.message?.includes('not a registered')) {
        setError(`❌ Recipient is not registered as a ${formData.recipientRole}`);
      } else if (err.message?.includes('Invalid recipient address')) {
        setError('❌ Invalid recipient address');
      } else if (err.message?.includes('Action description cannot be empty')) {
        setError('Action description cannot be empty');
      } else {
        setError(`Failed to transfer product: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">Transfer Product</h2>
      <p className="page-description">
        Transfer product ownership to the next party in the supply chain.
      </p>

      {error && (
        <div className="error-box">
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="success-box">
          <p>{success}</p>
        </div>
      )}

      {!account ? (
        <div className="warning-box">
          <p>⚠️ Please connect your wallet to transfer a product.</p>
        </div>
      ) : (
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="productId">Product ID</label>
              <input
                type="number"
                id="productId"
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                placeholder="Enter product ID"
                min="1"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="recipientAddress">Recipient Address</label>
              <input
                type="text"
                id="recipientAddress"
                name="recipientAddress"
                value={formData.recipientAddress}
                onChange={handleChange}
                placeholder="0x..."
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="recipientRole">Recipient Role</label>
              <select
                id="recipientRole"
                name="recipientRole"
                value={formData.recipientRole}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="Distributor">Distributor</option>
                <option value="Retailer">Retailer</option>
                <option value="Customer">Customer</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="action">Action Description</label>
              <textarea
                id="action"
                name="action"
                value={formData.action}
                onChange={handleChange}
                placeholder="e.g., Shipped to distributor warehouse"
                rows={3}
                required
                disabled={loading}
              />
            </div>

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? '⏳ Transferring...' : 'Transfer Product'}
            </button>
          </form>

          <div className="info-box" style={{ marginTop: '2rem' }}>
            <p><strong>Note:</strong> Only the current owner of the product can transfer it. The recipient must have the appropriate role assigned.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransferProduct;
