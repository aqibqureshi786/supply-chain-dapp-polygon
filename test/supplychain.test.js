const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("absolute_supplychain", function () {
  let supplyChain;
  let owner;
  let manufacturer;
  let distributor;
  let retailer;
  let customer;
  let nonAuthorized;

  beforeEach(async function () {
    // Get signers
    [owner, manufacturer, distributor, retailer, customer, nonAuthorized] = await ethers.getSigners();

    // Deploy contract
    const SupplyChain = await ethers.getContractFactory("absolute_supplychain");
    supplyChain = await SupplyChain.deploy();
    await supplyChain.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the deployer as owner", async function () {
      expect(await supplyChain.owner()).to.equal(owner.address);
    });

    it("Should set the deployer as manufacturer", async function () {
      expect(await supplyChain.isManufacturer(owner.address)).to.be.true;
    });

    it("Should initialize nextProductId to 1", async function () {
      expect(await supplyChain.nextProductId()).to.equal(1);
    });
  });

  describe("Role Assignment", function () {
    it("Owner can assign Manufacturer role", async function () {
      await expect(supplyChain.assignRole(manufacturer.address, "Manufacturer"))
        .to.emit(supplyChain, "RoleAssigned")
        .withArgs(manufacturer.address, "Manufacturer");
      
      expect(await supplyChain.isManufacturer(manufacturer.address)).to.be.true;
    });

    it("Owner can assign Distributor role", async function () {
      await expect(supplyChain.assignRole(distributor.address, "Distributor"))
        .to.emit(supplyChain, "RoleAssigned")
        .withArgs(distributor.address, "Distributor");
      
      expect(await supplyChain.isDistributor(distributor.address)).to.be.true;
    });

    it("Owner can assign Retailer role", async function () {
      await expect(supplyChain.assignRole(retailer.address, "Retailer"))
        .to.emit(supplyChain, "RoleAssigned")
        .withArgs(retailer.address, "Retailer");
      
      expect(await supplyChain.isRetailer(retailer.address)).to.be.true;
    });

    it("Owner can assign Customer role", async function () {
      await expect(supplyChain.assignRole(customer.address, "Customer"))
        .to.emit(supplyChain, "RoleAssigned")
        .withArgs(customer.address, "Customer");
      
      expect(await supplyChain.isCustomer(customer.address)).to.be.true;
    });

    it("Non-owner cannot assign roles", async function () {
      await expect(
        supplyChain.connect(nonAuthorized).assignRole(manufacturer.address, "Manufacturer")
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should revert when assigning invalid role", async function () {
      await expect(
        supplyChain.assignRole(manufacturer.address, "InvalidRole")
      ).to.be.revertedWith("Invalid role");
    });

    it("Should revert when assigning role to zero address", async function () {
      await expect(
        supplyChain.assignRole(ethers.ZeroAddress, "Manufacturer")
      ).to.be.revertedWith("Invalid address");
    });
  });

  describe("Product Registration", function () {
    it("Manufacturer can register product", async function () {
      const productName = "Test Product";
      const productDescription = "This is a test product";

      await expect(supplyChain.registerProduct(productName, productDescription))
        .to.emit(supplyChain, "ProductRegistered")
        .withArgs(1, productName, owner.address);

      const product = await supplyChain.getProduct(1);
      expect(product.id).to.equal(1);
      expect(product.name).to.equal(productName);
      expect(product.description).to.equal(productDescription);
      expect(product.currentOwner).to.equal(owner.address);
      expect(product.status).to.equal(0); // Manufactured
      expect(product.exists).to.be.true;
      expect(product.historyLength).to.equal(1);
    });

    it("Non-manufacturer cannot register product", async function () {
      await expect(
        supplyChain.connect(nonAuthorized).registerProduct("Product", "Description")
      ).to.be.revertedWith("Only manufacturer can call this function");
    });

    it("Should revert when product name is empty", async function () {
      await expect(
        supplyChain.registerProduct("", "Description")
      ).to.be.revertedWith("Product name cannot be empty");
    });

    it("Should revert when product description is empty", async function () {
      await expect(
        supplyChain.registerProduct("Product", "")
      ).to.be.revertedWith("Product description cannot be empty");
    });

    it("Should auto-increment product ID", async function () {
      await supplyChain.registerProduct("Product 1", "Description 1");
      await supplyChain.registerProduct("Product 2", "Description 2");
      await supplyChain.registerProduct("Product 3", "Description 3");

      expect(await supplyChain.nextProductId()).to.equal(4);
      
      const product3 = await supplyChain.getProduct(3);
      expect(product3.id).to.equal(3);
      expect(product3.name).to.equal("Product 3");
    });

    it("Should initialize product with Manufactured status", async function () {
      await supplyChain.registerProduct("Product", "Description");
      const product = await supplyChain.getProduct(1);
      expect(product.status).to.equal(0); // Status.Manufactured
    });

    it("Should add initial history item on registration", async function () {
      await supplyChain.registerProduct("Product", "Description");
      
      const historyLength = await supplyChain.getProductHistoryLength(1);
      expect(historyLength).to.equal(1);

      const historyItem = await supplyChain.getHistoryItem(1, 0);
      expect(historyItem.actor).to.equal(owner.address);
      expect(historyItem.action).to.equal("Product manufactured");
      expect(historyItem.timestamp).to.be.gt(0);
    });
  });

  describe("Product Transfer", function () {
    beforeEach(async function () {
      // Assign roles
      await supplyChain.assignRole(distributor.address, "Distributor");
      await supplyChain.assignRole(retailer.address, "Retailer");
      await supplyChain.assignRole(customer.address, "Customer");

      // Register a product
      await supplyChain.registerProduct("Test Product", "Test Description");
    });

    it("Should transfer product from Manufacturer to Distributor", async function () {
      await expect(
        supplyChain.transferProduct(1, distributor.address, "Distributor", "Shipped to distributor")
      )
        .to.emit(supplyChain, "ProductTransferred")
        .withArgs(1, owner.address, distributor.address, "Shipped to distributor");

      const product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(distributor.address);
      expect(product.status).to.equal(1); // InTransit
      expect(product.historyLength).to.equal(2);
    });

    it("Should transfer product from Distributor to Retailer", async function () {
      // First transfer to distributor
      await supplyChain.transferProduct(1, distributor.address, "Distributor", "Shipped to distributor");

      // Then transfer to retailer
      await expect(
        supplyChain.connect(distributor).transferProduct(1, retailer.address, "Retailer", "Shipped to retailer")
      )
        .to.emit(supplyChain, "ProductTransferred")
        .withArgs(1, distributor.address, retailer.address, "Shipped to retailer");

      const product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(retailer.address);
      expect(product.status).to.equal(1); // InTransit
      expect(product.historyLength).to.equal(3);
    });

    it("Should transfer product from Retailer to Customer", async function () {
      // Transfer through the chain
      await supplyChain.transferProduct(1, distributor.address, "Distributor", "Shipped to distributor");
      await supplyChain.connect(distributor).transferProduct(1, retailer.address, "Retailer", "Shipped to retailer");
      
      // Final transfer to customer
      await expect(
        supplyChain.connect(retailer).transferProduct(1, customer.address, "Customer", "Sold to customer")
      )
        .to.emit(supplyChain, "ProductTransferred")
        .withArgs(1, retailer.address, customer.address, "Sold to customer");

      const product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(customer.address);
      expect(product.status).to.equal(2); // Delivered
      expect(product.historyLength).to.equal(4);
    });

    it("Only current owner can transfer product", async function () {
      await expect(
        supplyChain.connect(nonAuthorized).transferProduct(1, distributor.address, "Distributor", "Unauthorized transfer")
      ).to.be.revertedWith("Only current owner can transfer");
    });

    it("Should revert transfer to non-registered distributor", async function () {
      await expect(
        supplyChain.transferProduct(1, nonAuthorized.address, "Distributor", "Transfer")
      ).to.be.revertedWith("Recipient is not a registered distributor");
    });

    it("Should revert transfer to non-registered retailer", async function () {
      await expect(
        supplyChain.transferProduct(1, nonAuthorized.address, "Retailer", "Transfer")
      ).to.be.revertedWith("Recipient is not a registered retailer");
    });

    it("Should revert transfer to non-registered customer", async function () {
      await expect(
        supplyChain.transferProduct(1, nonAuthorized.address, "Customer", "Transfer")
      ).to.be.revertedWith("Recipient is not a registered customer");
    });

    it("Should revert transfer to zero address", async function () {
      await expect(
        supplyChain.transferProduct(1, ethers.ZeroAddress, "Distributor", "Transfer")
      ).to.be.revertedWith("Invalid recipient address");
    });

    it("Should revert transfer with empty action", async function () {
      await expect(
        supplyChain.transferProduct(1, distributor.address, "Distributor", "")
      ).to.be.revertedWith("Action description cannot be empty");
    });

    it("Should revert transfer with invalid role", async function () {
      await expect(
        supplyChain.transferProduct(1, distributor.address, "InvalidRole", "Transfer")
      ).to.be.revertedWith("Invalid role specified");
    });

    it("Should revert transfer of non-existent product", async function () {
      await expect(
        supplyChain.transferProduct(999, distributor.address, "Distributor", "Transfer")
      ).to.be.revertedWith("Product does not exist");
    });
  });

  describe("Product History", function () {
    beforeEach(async function () {
      // Assign roles
      await supplyChain.assignRole(distributor.address, "Distributor");
      await supplyChain.assignRole(retailer.address, "Retailer");
      await supplyChain.assignRole(customer.address, "Customer");

      // Register product and transfer through chain
      await supplyChain.registerProduct("Test Product", "Test Description");
      await supplyChain.transferProduct(1, distributor.address, "Distributor", "Shipped to distributor");
      await supplyChain.connect(distributor).transferProduct(1, retailer.address, "Retailer", "Shipped to retailer");
      await supplyChain.connect(retailer).transferProduct(1, customer.address, "Customer", "Sold to customer");
    });

    it("Product history is updated correctly", async function () {
      const historyLength = await supplyChain.getProductHistoryLength(1);
      expect(historyLength).to.equal(4);

      // Check first history item (manufacturing)
      const history0 = await supplyChain.getHistoryItem(1, 0);
      expect(history0.actor).to.equal(owner.address);
      expect(history0.action).to.equal("Product manufactured");

      // Check second history item (to distributor)
      const history1 = await supplyChain.getHistoryItem(1, 1);
      expect(history1.actor).to.equal(owner.address);
      expect(history1.action).to.equal("Shipped to distributor");

      // Check third history item (to retailer)
      const history2 = await supplyChain.getHistoryItem(1, 2);
      expect(history2.actor).to.equal(distributor.address);
      expect(history2.action).to.equal("Shipped to retailer");

      // Check fourth history item (to customer)
      const history3 = await supplyChain.getHistoryItem(1, 3);
      expect(history3.actor).to.equal(retailer.address);
      expect(history3.action).to.equal("Sold to customer");
    });

    it("Should revert when accessing invalid history index", async function () {
      await expect(
        supplyChain.getHistoryItem(1, 999)
      ).to.be.revertedWith("Invalid history index");
    });

    it("Should revert when getting history of non-existent product", async function () {
      await expect(
        supplyChain.getHistoryItem(999, 0)
      ).to.be.revertedWith("Product does not exist");
    });

    it("Should revert when getting history length of non-existent product", async function () {
      await expect(
        supplyChain.getProductHistoryLength(999)
      ).to.be.revertedWith("Product does not exist");
    });
  });

  describe("Get Product Information", function () {
    beforeEach(async function () {
      await supplyChain.registerProduct("Test Product", "Test Description");
    });

    it("getProduct returns correct information", async function () {
      const product = await supplyChain.getProduct(1);
      
      expect(product.id).to.equal(1);
      expect(product.name).to.equal("Test Product");
      expect(product.description).to.equal("Test Description");
      expect(product.currentOwner).to.equal(owner.address);
      expect(product.status).to.equal(0); // Manufactured
      expect(product.exists).to.be.true;
      expect(product.historyLength).to.equal(1);
    });

    it("Should revert when getting non-existent product", async function () {
      await expect(
        supplyChain.getProduct(999)
      ).to.be.revertedWith("Product does not exist");
    });

    it("getProduct returns updated information after transfer", async function () {
      await supplyChain.assignRole(distributor.address, "Distributor");
      await supplyChain.transferProduct(1, distributor.address, "Distributor", "Shipped");

      const product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(distributor.address);
      expect(product.status).to.equal(1); // InTransit
      expect(product.historyLength).to.equal(2);
    });
  });

  describe("Ownership Transfer", function () {
    it("Owner can transfer ownership", async function () {
      await expect(supplyChain.transferOwnership(manufacturer.address))
        .to.emit(supplyChain, "OwnershipTransferred")
        .withArgs(owner.address, manufacturer.address);

      expect(await supplyChain.owner()).to.equal(manufacturer.address);
    });

    it("Non-owner cannot transfer ownership", async function () {
      await expect(
        supplyChain.connect(nonAuthorized).transferOwnership(manufacturer.address)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Cannot transfer ownership to zero address", async function () {
      await expect(
        supplyChain.transferOwnership(ethers.ZeroAddress)
      ).to.be.revertedWith("New owner cannot be zero address");
    });

    it("New owner can assign roles after ownership transfer", async function () {
      await supplyChain.transferOwnership(manufacturer.address);
      
      await expect(
        supplyChain.connect(manufacturer).assignRole(distributor.address, "Distributor")
      ).to.emit(supplyChain, "RoleAssigned");

      expect(await supplyChain.isDistributor(distributor.address)).to.be.true;
    });
  });

  describe("Complete Supply Chain Flow", function () {
    it("Should complete full supply chain cycle", async function () {
      // Setup: Assign all roles
      await supplyChain.assignRole(manufacturer.address, "Manufacturer");
      await supplyChain.assignRole(distributor.address, "Distributor");
      await supplyChain.assignRole(retailer.address, "Retailer");
      await supplyChain.assignRole(customer.address, "Customer");

      // Step 1: Manufacturer registers product
      await supplyChain.connect(manufacturer).registerProduct("Laptop", "High-end gaming laptop");
      let product = await supplyChain.getProduct(1);
      expect(product.status).to.equal(0); // Manufactured
      expect(product.historyLength).to.equal(1);

      // Step 2: Manufacturer -> Distributor
      await supplyChain.connect(manufacturer).transferProduct(
        1, 
        distributor.address, 
        "Distributor", 
        "Shipped from factory"
      );
      product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(distributor.address);
      expect(product.status).to.equal(1); // InTransit
      expect(product.historyLength).to.equal(2);

      // Step 3: Distributor -> Retailer
      await supplyChain.connect(distributor).transferProduct(
        1, 
        retailer.address, 
        "Retailer", 
        "Shipped to retail store"
      );
      product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(retailer.address);
      expect(product.status).to.equal(1); // InTransit
      expect(product.historyLength).to.equal(3);

      // Step 4: Retailer -> Customer
      await supplyChain.connect(retailer).transferProduct(
        1, 
        customer.address, 
        "Customer", 
        "Purchased by customer"
      );
      product = await supplyChain.getProduct(1);
      expect(product.currentOwner).to.equal(customer.address);
      expect(product.status).to.equal(2); // Delivered
      expect(product.historyLength).to.equal(4);

      // Verify complete history
      const history0 = await supplyChain.getHistoryItem(1, 0);
      expect(history0.action).to.equal("Product manufactured");
      
      const history1 = await supplyChain.getHistoryItem(1, 1);
      expect(history1.action).to.equal("Shipped from factory");
      
      const history2 = await supplyChain.getHistoryItem(1, 2);
      expect(history2.action).to.equal("Shipped to retail store");
      
      const history3 = await supplyChain.getHistoryItem(1, 3);
      expect(history3.action).to.equal("Purchased by customer");
    });
  });
});
