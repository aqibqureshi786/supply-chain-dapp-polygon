const hre = require("hardhat");

async function main() {
  try {
    console.log("==========================================");
    console.log("Starting deployment process...");
    console.log("==========================================\n");

    // Get network information
    const network = hre.network.name;
    console.log(`📡 Network: ${network}`);
    console.log(`⛓️  Chain ID: ${hre.network.config.chainId}\n`);

    // Get the deployer's account
    const [deployer] = await hre.ethers.getSigners();
    console.log(`🔑 Deployer address: ${deployer.address}`);

    // Get deployer's balance
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log(`💰 Deployer balance: ${hre.ethers.formatEther(balance)} MATIC\n`);

    // Check if deployer has sufficient balance
    if (balance === 0n) {
      throw new Error("❌ Deployer account has no funds. Please fund the account before deployment.");
    }

    console.log("==========================================");
    console.log("Deploying absolute_supplychain contract...");
    console.log("==========================================\n");

    // Get the contract factory
    const SupplyChain = await hre.ethers.getContractFactory("absolute_supplychain");
    
    // Deploy the contract
    console.log("⏳ Deploying contract...");
    const supplyChain = await SupplyChain.deploy();
    
    // Wait for deployment to complete
    await supplyChain.waitForDeployment();
    
    // Get contract address
    const contractAddress = await supplyChain.getAddress();
    
    // Get deployment transaction
    const deploymentTx = supplyChain.deploymentTransaction();
    
    console.log("\n==========================================");
    console.log("✅ Deployment Successful!");
    console.log("==========================================\n");
    
    console.log(`📋 Contract Name: absolute_supplychain`);
    console.log(`📍 Contract Address: ${contractAddress}`);
    console.log(`🔗 Transaction Hash: ${deploymentTx.hash}`);
    console.log(`⛽ Gas Used: ${deploymentTx.gasLimit.toString()}`);
    console.log(`💵 Gas Price: ${hre.ethers.formatUnits(deploymentTx.gasPrice, "gwei")} gwei\n`);

    // Get the receipt for actual gas used
    const receipt = await deploymentTx.wait();
    console.log(`⛽ Actual Gas Used: ${receipt.gasUsed.toString()}`);
    
    const deploymentCost = receipt.gasUsed * deploymentTx.gasPrice;
    console.log(`💸 Deployment Cost: ${hre.ethers.formatEther(deploymentCost)} MATIC\n`);

    // Verify contract owner
    const owner = await supplyChain.owner();
    console.log(`👤 Contract Owner: ${owner}`);
    
    // Verify deployer is set as manufacturer
    const isManufacturer = await supplyChain.isManufacturer(deployer.address);
    console.log(`🏭 Deployer is Manufacturer: ${isManufacturer}\n`);

    console.log("==========================================");
    console.log("🎉 Deployment Complete!");
    console.log("==========================================\n");

    if (network === "mumbai") {
      console.log("📝 To verify the contract on PolygonScan, run:");
      console.log(`npx hardhat verify --network mumbai ${contractAddress}\n`);
    }

    // Save deployment info to a file
    const fs = require("fs");
    const deploymentInfo = {
      network: network,
      chainId: hre.network.config.chainId,
      contractName: "absolute_supplychain",
      contractAddress: contractAddress,
      deployer: deployer.address,
      transactionHash: deploymentTx.hash,
      gasUsed: receipt.gasUsed.toString(),
      deploymentCost: hre.ethers.formatEther(deploymentCost),
      timestamp: new Date().toISOString(),
      blockNumber: receipt.blockNumber
    };

    const deploymentPath = `./deployments/${network}_deployment.json`;
    
    // Create deployments directory if it doesn't exist
    if (!fs.existsSync("./deployments")) {
      fs.mkdirSync("./deployments");
    }
    
    fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
    console.log(`💾 Deployment info saved to: ${deploymentPath}\n`);

  } catch (error) {
    console.error("\n==========================================");
    console.error("❌ Deployment Failed!");
    console.error("==========================================\n");
    console.error("Error:", error.message);
    
    if (error.message.includes("insufficient funds")) {
      console.error("\n💡 Tip: Make sure your wallet has enough MATIC tokens.");
      console.error("   Get Mumbai testnet MATIC from: https://faucet.polygon.technology/");
    }
    
    if (error.message.includes("invalid address")) {
      console.error("\n💡 Tip: Check your .env file for correct PRIVATE_KEY and RPC_URL.");
    }
    
    throw error;
  }
}

// Execute the main function
main()
  .then(() => {
    console.log("✅ Script execution completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script execution failed");
    console.error(error);
    process.exit(1);
  });
