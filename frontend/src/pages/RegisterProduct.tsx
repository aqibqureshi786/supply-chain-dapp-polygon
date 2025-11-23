import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { useContract } from '../hooks/useContract';
import './RegisterProduct.css';

const RegisterProduct: React.FC = () => {
  const { account } = useWallet();
  const { contract } = useContract();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    if (!formData.name.trim() || !formData.description.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    // Retry mechanism
    const maxRetries = 2;
    let lastError: any = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Attempt ${attempt}/${maxRetries}: Registering product:`, formData);
        
        // Small delay between retries
        if (attempt > 1) {
          setSuccess(`⏳ Retry attempt ${attempt}/${maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        // Call the contract function with explicit gas limit
        const tx = await contract.registerProduct(
          formData.name, 
          formData.description,
          {
            gasLimit: 500000 // Set explicit gas limit to avoid estimation issues
          }
        );
        console.log('Transaction sent:', tx.hash);
        setSuccess('⏳ Transaction submitted! Waiting for confirmation...');
        
        // Wait for transaction with timeout
        const receipt = await Promise.race([
          tx.wait(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Transaction timeout')), 120000)
          )
        ]) as any;
      
      console.log('Transaction confirmed:', receipt);
      
      // Extract product ID from event logs
      const event = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'ProductRegistered';
        } catch {
          return false;
        }
      });
      
        let productId = 'unknown';
        if (event) {
          const parsed = contract.interface.parseLog(event);
          productId = parsed?.args[0]?.toString() || 'unknown';
        }
        
        setSuccess(`✅ Product registered successfully! Product ID: ${productId}`);
        
        // Reset form
        setFormData({
          name: '',
          description: '',
        });
        
        // Success - break out of retry loop
        break;
        
      } catch (err: any) {
        lastError = err;
        console.error(`Attempt ${attempt} error:`, err);
        
        // Check if it's a user rejection - don't retry
        if (err.code === 'ACTION_REJECTED' || err.message?.includes('user rejected')) {
          setError('❌ Transaction was rejected by user');
          break;
        }
        
        // Check if it's a role issue - don't retry
        if (err.message?.includes('Only manufacturer')) {
          setError('❌ Only manufacturers can register products. Please assign the Manufacturer role first (go to "Assign Roles" page).');
          break;
        }
        
        // If last attempt, show error
        if (attempt === maxRetries) {
          if (err.message?.includes('Product name cannot be empty')) {
            setError('❌ Product name cannot be empty');
          } else if (err.message?.includes('Product description cannot be empty')) {
            setError('❌ Product description cannot be empty');
          } else if (err.message?.includes('timeout')) {
            setError('⏱️ Transaction took too long. It may still succeed - check your wallet or try again.');
          } else if (err.message?.includes('RPC') || err.message?.includes('network')) {
            setError('🌐 Network connection issue after multiple retries. Please check your connection and try again.');
          } else if (err.reason) {
            setError(`❌ ${err.reason}`);
          } else {
            setError(`❌ Failed to register product: ${err.message || 'Unknown error'}`);
          }
        }
        // Otherwise continue to next retry
      }
    }
    
    setLoading(false);
  };

  return (
    <div className="page-container">
      <h2 className="page-title">Register New Product</h2>
      <p className="page-description">
        Register a new product to the supply chain system. Only manufacturers can register products.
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
          <p>⚠️ Please connect your wallet to register a product.</p>
        </div>
      ) : (
        <div className="form-container">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Product Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Product Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter product description"
                rows={5}
                required
                disabled={loading}
              />
            </div>

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? '⏳ Registering...' : 'Register Product'}
            </button>
          </form>

          <div className="info-box" style={{ marginTop: '2rem' }}>
            <p><strong>Note:</strong> Only accounts with the Manufacturer role can register products. The transaction will be sent to the blockchain and require confirmation in MetaMask.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterProduct;
