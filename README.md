# Aqib Mehmood Qureshi - Supply Chain Management DApp

A complete full-stack decentralized application for supply chain management on Polygon Amoy testnet.

## 🔗 Deployed Contract

- **Contract Address**: `0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205`
- **Network**: Polygon Amoy Testnet (Chain ID: 80002)
- **Explorer**: [View on PolygonScan](https://amoy.polygonscan.com/address/0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205)
- **Deployment Transaction**: `0xb95754962c50b0d275a916923c5595dbd079aa0d9bbdb2b668e88a10bb06859b`

## 🎯 Project Overview

This DApp enables transparent tracking of products through the supply chain from Manufacturer → Distributor → Retailer → Customer with complete history tracking on the blockchain.

### Key Features
- ✅ **Smart Contract**: Deployed and verified on Polygon Amoy
- ✅ **Role-Based Access**: Manufacturer, Distributor, Retailer, Customer roles
- ✅ **Product Tracking**: Register and transfer products with complete history
- ✅ **React Frontend**: Modern UI with MetaMask wallet integration
- ✅ **Comprehensive Tests**: 40 passing test cases covering all functionality

## 🚀 Project Structure

```
Blockchain Assignment3/
├── contracts/                        # Solidity smart contracts
│   └── aqibmehmoodqureshi_supplychain.sol
├── scripts/                          # Deployment scripts
│   └── deploy.js
├── test/                             # Contract tests
│   └── supplychain.test.js
├── deployments/                      # Deployment records
├── frontend/                         # React TypeScript frontend
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   ├── pages/                   # Page components
│   │   ├── context/                 # React context
│   │   └── abi/                     # Contract ABI
│   └── README.md
├── hardhat.config.js                 # Hardhat configuration
├── package.json                      # Backend dependencies
└── .env.example                      # Environment template
```

## ✨ Features

- **Role-Based Access Control**: Manufacturer, Distributor, Retailer, Customer
- **Product Registration**: Manufacturers can register new products
- **Product Transfer**: Transfer products through the supply chain
- **History Tracking**: Complete immutable history of all product movements
- **Status Management**: Track product status (Manufactured, In Transit, Delivered)
- **React Frontend**: Modern UI with MetaMask integration
- **Full Test Coverage**: 40+ comprehensive test cases

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MetaMask browser extension
- POL tokens for Amoy testnet (get from faucet)

## 🔧 Setup

### Backend Setup (Smart Contracts)

1. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add:
   - `PRIVATE_KEY`: Your wallet's private key (without 0x prefix)
   - `RPC_URL`: `https://polygon-amoy.drpc.org` (Recommended) or `https://rpc-amoy.polygon.technology/`
   - `POLYGONSCAN_API_KEY`: (Optional) For contract verification

3. **Get Test POL Tokens**
   - Visit [Amoy Faucet](https://faucet.stakepool.dev.br/amoy)
   - Enter your wallet address
   - Receive 1 test POL instantly

### Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd frontend
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Configure Frontend Environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `frontend/.env` and add:
   - `VITE_CONTRACT_ADDRESS`: `0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205` (Already configured)
   - `VITE_RPC_URL`: `https://polygon-amoy.drpc.org` (Already configured)

## 🛠️ Available Commands

### Smart Contract Commands

```bash
# Compile contracts
npm run compile
# or
npx hardhat compile

# Run tests (40 test cases)
npm run test
# or
npx hardhat test

# Deploy to Amoy testnet
npm run deploy
# or
npx hardhat run scripts/deploy.js --network amoy

# Deploy to local Hardhat network
npm run deploy:local
# or
npx hardhat run scripts/deploy.js --network hardhat
```

### Frontend Commands

```bash
# Start development server
cd frontend
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌐 Network Configuration

The project is configured for:
- **Hardhat Network** (local development)
- **Polygon Amoy Testnet** (ChainID: 80002)
- **RPC URL**: https://polygon-amoy.drpc.org

Solidity version: **0.8.19**
Compiler Optimizer: Enabled (200 runs)

## 📝 Development Workflow

### Smart Contract Development

1. ✅ Write smart contracts in `contracts/` directory
2. ✅ Add tests in `test/` directory
3. ✅ Compile: `npm run compile`
4. ✅ Test: `npm run test` (40 tests passing)
5. ✅ Deploy to Amoy: `npm run deploy`
6. ✅ Copy contract address: `0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205`
7. ✅ ABI automatically updated in `frontend/src/abi/`
8. ✅ Contract address configured in `frontend/.env`

### Frontend Development

1. ✅ Contract address already configured in `frontend/.env`:
   ```
   VITE_CONTRACT_ADDRESS=0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205
   ```
2. Start frontend dev server: `cd frontend && npm run dev`
3. Open http://localhost:5174 (or the port shown in terminal)
4. Connect MetaMask wallet (switch to Amoy network)
5. Interact with the DApp:
   - **Assign Roles**: Owner can assign Manufacturer/Distributor/Retailer/Customer roles
   - **Register Product**: Manufacturer can register new products
   - **Transfer Product**: Current owner can transfer to next party in supply chain
   - **View Product**: Anyone can view product details and complete history

## 🧪 Testing

The project includes comprehensive test coverage:

```bash
npx hardhat test
```

**Test Results: 40 passing tests** ✅

- Deployment tests (3)
- Role assignment tests (7)
- Product registration tests (7)
- Product transfer tests (10)
- Product history tests (4)
- View functions tests (3)
- Ownership transfer tests (4)
- Complete supply chain flow test (1)

## 🔒 Security

- **NEVER** commit your `.env` file
- **NEVER** share your private keys
- Use separate wallets for testnet and mainnet
- Keep your dependencies updated

## 🎯 Live Demo

The DApp is fully functional and deployed:

1. **View on Blockchain Explorer**: [PolygonScan Amoy](https://amoy.polygonscan.com/address/0xf1843d2c76797932BF28808ddB8Eb46b2A3eF205)
2. **Frontend**: Run `cd frontend && npm run dev` to start the web interface
3. **Test Product**: Product ID 1 (iPhone 15 Pro) is already registered with complete supply chain history

## 📚 Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [Polygon Documentation](https://docs.polygon.technology/)
- [Polygon Amoy Faucet](https://faucet.stakepool.dev.br/amoy)
- [Ethers.js Documentation](https://docs.ethers.org/)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [PolygonScan Amoy](https://amoy.polygonscan.com/)

## 👨‍💻 Author

**Aqib Mehmood Qureshi**

## 📄 License

MIT
