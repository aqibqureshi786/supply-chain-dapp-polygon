# Supply Chain DApp Frontend - Aqib Mehmood Qureshi

React + TypeScript + Vite frontend for the Supply Chain Management DApp.

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env` and add your deployed contract address:

```bash
cp .env.example .env
```

Update `.env`:
```
VITE_CONTRACT_ADDRESS=0xYourContractAddressHere
VITE_RPC_URL=https://rpc-mumbai.maticvigil.com
```

### Run Development Server

```bash
npm run dev
```

Open http://localhost:5173

## 🎮 Usage Guide

### Step 1: Deploy Smart Contract

From the root directory:

```bash
npx hardhat run scripts/deploy.js --network mumbai
```

Copy the contract address from deployment output.

### Step 2: Connect Wallet

1. Click "Connect Wallet" in the header
2. Approve MetaMask connection
3. Ensure you're on Mumbai Testnet (Chain ID: 80001)

### Step 3: Use the DApp

**Register Product (Manufacturer only)**
- Navigate to "Register Product"
- Fill in product name and description
- Click "Register Product" and confirm in MetaMask
- Product ID will be displayed on success

**Transfer Product**
- Navigate to "Transfer Product"
- Enter Product ID, recipient address, and role
- Add action description
- Click "Transfer Product" and confirm

**View Product History**
- Navigate to "View Product"
- Enter Product ID
- Click "Search Product"
- View complete product details and history timeline

## ✅ Features

- ✅ Full smart contract integration with ethers.js
- ✅ MetaMask wallet connection
- ✅ Product registration on blockchain
- ✅ Product transfer with role validation
- ✅ Complete history viewing with timeline
- ✅ Network detection (Mumbai/Polygon/Hardhat)
- ✅ Transaction status notifications
- ✅ Error handling and validation
- ✅ "Aqib Mehmood Qureshi" prominently displayed on every page

## 📦 Tech Stack

- React 18
- TypeScript
- Vite
- ethers.js v6
- React Router DOM

## 👤 Author

**Aqib Mehmood Qureshi**

Supply Chain Management DApp
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
