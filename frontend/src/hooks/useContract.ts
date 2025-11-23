import { Contract, JsonRpcProvider } from 'ethers';
import { useWallet } from '../context/WalletContext';
import contractABI from '../abi/aqibmehmoodqureshi_supplychain.json';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

// Multiple RPC endpoints for reliability - try them in order
const RPC_URLS = [
  'https://polygon-amoy.drpc.org',
  'https://rpc-amoy.polygon.technology/',
];

// Get a working RPC provider
let workingProvider: JsonRpcProvider | null = null;

const getWorkingProvider = async (): Promise<JsonRpcProvider> => {
  if (workingProvider) return workingProvider;

  for (const rpcUrl of RPC_URLS) {
    try {
      console.log(`Trying RPC: ${rpcUrl}`);
      const testProvider = new JsonRpcProvider(rpcUrl, {
        chainId: 80002,
        name: 'amoy'
      });
      
      // Set longer polling interval
      testProvider.pollingInterval = 12000; // 12 seconds
      
      // Test connection
      await testProvider.getBlockNumber();
      workingProvider = testProvider;
      console.log(`✅ Connected to RPC: ${rpcUrl}`);
      return testProvider;
    } catch (err) {
      console.log(`❌ Failed RPC: ${rpcUrl}`);
      continue;
    }
  }
  
  throw new Error('Could not connect to any RPC endpoint. Please try again.');
};

export const useContract = () => {
  const { signer, provider } = useWallet();

  const getContract = (withSigner: boolean = true) => {
    if (!CONTRACT_ADDRESS) {
      throw new Error('Contract address not configured. Please set VITE_CONTRACT_ADDRESS in .env');
    }

    if (withSigner && !signer) {
      throw new Error('Wallet not connected. Please connect your wallet.');
    }

    return new Contract(
      CONTRACT_ADDRESS,
      contractABI,
      withSigner ? signer : provider
    );
  };

  return {
    contract: signer ? getContract(true) : null,
    readOnlyContract: provider ? getContract(false) : null,
    contractAddress: CONTRACT_ADDRESS,
    getWorkingProvider, // Export for use in components
  };
};

// Status enum mapping
export const ProductStatus = {
  Manufactured: 0,
  InTransit: 1,
  Delivered: 2,
} as const;

export const getStatusText = (status: number): string => {
  switch (status) {
    case ProductStatus.Manufactured:
      return 'Manufactured';
    case ProductStatus.InTransit:
      return 'In Transit';
    case ProductStatus.Delivered:
      return 'Delivered';
    default:
      return 'Unknown';
  }
};

export const getStatusClass = (status: number): string => {
  switch (status) {
    case ProductStatus.Manufactured:
      return 'status-manufactured';
    case ProductStatus.InTransit:
      return 'status-intransit';
    case ProductStatus.Delivered:
      return 'status-delivered';
    default:
      return '';
  }
};
