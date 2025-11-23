import React, { useState } from 'react';
import { useContract } from '../hooks/useContract';
import { useWallet } from '../context/WalletContext';
import './RegisterProduct.css';

const AssignRole: React.FC = () => {
  const { contract } = useContract();
  const { address } = useWallet();
  const [formData, setFormData] = useState({
    targetAddress: '',
    role: 'Manufacturer',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!contract) {
      setError('Please connect your wallet');
      return;
    }

    if (!formData.targetAddress.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    // Basic address validation
    if (!/^0x[a-fA-F0-9]{40}$/.test(formData.targetAddress)) {
      setError('Invalid Ethereum address format');
      return;
    }

    setLoading(true);

    try {
      // Call assignRole function
      const tx = await contract.assignRole(formData.targetAddress, formData.role);
      await tx.wait();

      setSuccess(`✅ Successfully assigned ${formData.role} role to ${formData.targetAddress.slice(0, 6)}...${formData.targetAddress.slice(-4)}`);
      
      // Reset form
      setFormData({
        targetAddress: '',
        role: 'Manufacturer',
      });
    } catch (err: any) {
      console.error('Role assignment error:', err);
      
      if (err.message.includes('Only owner')) {
        setError('❌ Only the contract owner can assign roles. You are not the owner.');
      } else if (err.message.includes('user rejected')) {
        setError('❌ Transaction was rejected');
      } else if (err.message.includes('Invalid role')) {
        setError('❌ Invalid role specified');
      } else {
        setError(`❌ Failed to assign role: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const assignRoleToSelf = async (role: string) => {
    if (!contract || !address) {
      setError('Please connect your wallet');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const tx = await contract.assignRole(address, role);
      await tx.wait();
      setSuccess(`✅ Successfully assigned ${role} role to your account!`);
    } catch (err: any) {
      console.error('Self role assignment error:', err);
      if (err.message.includes('Only owner')) {
        setError('❌ Only the contract owner can assign roles');
      } else {
        setError(`❌ Failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const checkIfOwner = async () => {
    if (!contract || !address) return;
    try {
      const owner = await contract.owner();
      const isOwner = owner.toLowerCase() === address.toLowerCase();
      if (!isOwner) {
        setError(`ℹ️ You are not the owner. Owner is: ${owner.slice(0, 6)}...${owner.slice(-4)}`);
      } else {
        setSuccess('✅ You are the contract owner and can assign roles!');
      }
    } catch (err) {
      console.error('Owner check error:', err);
    }
  };

  React.useEffect(() => {
    if (contract && address) {
      checkIfOwner();
    }
  }, [contract, address]);

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>🔐 Assign Roles</h2>
        <p className="subtitle">Assign supply chain roles to wallet addresses</p>

        {error && <div className="error-box">{error}</div>}
        {success && <div className="success-box">{success}</div>}

        {/* Quick self-assignment buttons */}
        <div className="info-box" style={{ marginBottom: '20px' }}>
          <h3>Quick Self-Assignment</h3>
          <p>Assign a role to your current wallet ({address?.slice(0, 6)}...{address?.slice(-4)})</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => assignRoleToSelf('Manufacturer')}
              disabled={loading}
              className="btn-secondary"
            >
              Set as Manufacturer
            </button>
            <button
              onClick={() => assignRoleToSelf('Distributor')}
              disabled={loading}
              className="btn-secondary"
            >
              Set as Distributor
            </button>
            <button
              onClick={() => assignRoleToSelf('Retailer')}
              disabled={loading}
              className="btn-secondary"
            >
              Set as Retailer
            </button>
            <button
              onClick={() => assignRoleToSelf('Customer')}
              disabled={loading}
              className="btn-secondary"
            >
              Set as Customer
            </button>
          </div>
        </div>

        {/* Manual assignment form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="targetAddress">Target Wallet Address:</label>
            <input
              type="text"
              id="targetAddress"
              name="targetAddress"
              value={formData.targetAddress}
              onChange={handleInputChange}
              placeholder="0x..."
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Role:</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleInputChange}
              disabled={loading}
            >
              <option value="Manufacturer">Manufacturer</option>
              <option value="Distributor">Distributor</option>
              <option value="Retailer">Retailer</option>
              <option value="Customer">Customer</option>
            </select>
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Assigning Role...' : 'Assign Role'}
          </button>
        </form>

        <div className="info-box" style={{ marginTop: '20px' }}>
          <h4>ℹ️ Role Descriptions</h4>
          <ul style={{ textAlign: 'left', marginTop: '10px' }}>
            <li><strong>Manufacturer:</strong> Can register new products</li>
            <li><strong>Distributor:</strong> Can receive products from manufacturers</li>
            <li><strong>Retailer:</strong> Can receive products from distributors</li>
            <li><strong>Customer:</strong> Final recipient of products</li>
          </ul>
        </div>

        <div className="warning-box" style={{ marginTop: '20px' }}>
          <strong>⚠️ Important:</strong> Only the contract owner (deployer) can assign roles. 
          The deployer account is automatically set as Manufacturer.
        </div>
      </div>
    </div>
  );
};

export default AssignRole;
