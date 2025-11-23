// SPDX-License-Identifier: MIT
pragma solidity 0.8.19;

/**
 * @title absolute_supplychain
 * @dev A supply chain management smart contract
 * @author Aqib Mehmood Qureshi
 */
contract absolute_supplychain {
    // Enums
    enum Status {
        Manufactured,
        InTransit,
        Delivered
    }

    // Structs
    struct HistoryItem {
        address actor;
        string action;
        uint256 timestamp;
    }

    struct Product {
        uint256 id;
        string name;
        string description;
        address currentOwner;
        Status status;
        HistoryItem[] history;
        bool exists;
    }

    // State variables
    address public owner;
    uint256 public nextProductId;
    
    // Mappings
    mapping(uint256 => Product) public products;

    // Role mappings
    mapping(address => bool) public isManufacturer;
    mapping(address => bool) public isDistributor;
    mapping(address => bool) public isRetailer;
    mapping(address => bool) public isCustomer;

    // Events
    event RoleAssigned(address indexed account, string role);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event ProductRegistered(uint256 indexed productId, string name, address indexed manufacturer);
    event ProductTransferred(uint256 indexed productId, address indexed from, address indexed to, string action);

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    modifier onlyManufacturer() {
        require(isManufacturer[msg.sender], "Only manufacturer can call this function");
        _;
    }

    /**
     * @dev Constructor sets the deployer as owner and manufacturer
     */
    constructor() {
        owner = msg.sender;
        isManufacturer[msg.sender] = true;
        nextProductId = 1;
        emit RoleAssigned(msg.sender, "Manufacturer");
    }

    /**
     * @dev Assign a role to an address
     * @param account The address to assign the role to
     * @param role The role to assign (Manufacturer, Distributor, Retailer, Customer)
     */
    function assignRole(address account, string memory role) public onlyOwner {
        require(account != address(0), "Invalid address");
        
        bytes32 roleHash = keccak256(abi.encodePacked(role));
        
        if (roleHash == keccak256(abi.encodePacked("Manufacturer"))) {
            isManufacturer[account] = true;
        } else if (roleHash == keccak256(abi.encodePacked("Distributor"))) {
            isDistributor[account] = true;
        } else if (roleHash == keccak256(abi.encodePacked("Retailer"))) {
            isRetailer[account] = true;
        } else if (roleHash == keccak256(abi.encodePacked("Customer"))) {
            isCustomer[account] = true;
        } else {
            revert("Invalid role");
        }
        
        emit RoleAssigned(account, role);
    }

    /**
     * @dev Register a new product
     * @param name The name of the product
     * @param description The description of the product
     */
    function registerProduct(string memory name, string memory description) public onlyManufacturer returns (uint256) {
        require(bytes(name).length > 0, "Product name cannot be empty");
        require(bytes(description).length > 0, "Product description cannot be empty");
        
        uint256 productId = nextProductId;
        nextProductId++;
        
        Product storage newProduct = products[productId];
        newProduct.id = productId;
        newProduct.name = name;
        newProduct.description = description;
        newProduct.currentOwner = msg.sender;
        newProduct.status = Status.Manufactured;
        newProduct.exists = true;
        
        // Add initial history item
        newProduct.history.push(HistoryItem({
            actor: msg.sender,
            action: "Product manufactured",
            timestamp: block.timestamp
        }));
        
        emit ProductRegistered(productId, name, msg.sender);
        
        return productId;
    }

    /**
     * @dev Get product details with history length
     * @param productId The ID of the product
     */
    function getProduct(uint256 productId) public view returns (
        uint256 id,
        string memory name,
        string memory description,
        address currentOwner,
        Status status,
        bool exists,
        uint256 historyLength
    ) {
        require(products[productId].exists, "Product does not exist");
        Product storage product = products[productId];
        return (
            product.id,
            product.name,
            product.description,
            product.currentOwner,
            product.status,
            product.exists,
            product.history.length
        );
    }

    /**
     * @dev Transfer product to another party in the supply chain
     * @param productId The ID of the product to transfer
     * @param to The address to transfer the product to
     * @param roleTo The role of the recipient (Distributor, Retailer, Customer)
     * @param action The action description for the history
     */
    function transferProduct(uint256 productId, address to, string memory roleTo, string memory action) public {
        require(products[productId].exists, "Product does not exist");
        require(products[productId].currentOwner == msg.sender, "Only current owner can transfer");
        require(to != address(0), "Invalid recipient address");
        require(bytes(action).length > 0, "Action description cannot be empty");
        
        // Validate recipient role
        if (compareStrings(roleTo, "Distributor")) {
            require(isDistributor[to], "Recipient is not a registered distributor");
            products[productId].status = Status.InTransit;
        } else if (compareStrings(roleTo, "Retailer")) {
            require(isRetailer[to], "Recipient is not a registered retailer");
            products[productId].status = Status.InTransit;
        } else if (compareStrings(roleTo, "Customer")) {
            require(isCustomer[to], "Recipient is not a registered customer");
            products[productId].status = Status.Delivered;
        } else {
            revert("Invalid role specified");
        }
        
        // Update product owner
        address previousOwner = products[productId].currentOwner;
        products[productId].currentOwner = to;
        
        // Add history item
        products[productId].history.push(HistoryItem({
            actor: msg.sender,
            action: action,
            timestamp: block.timestamp
        }));
        
        emit ProductTransferred(productId, previousOwner, to, action);
    }

    /**
     * @dev Compare two strings for equality
     * @param a First string
     * @param b Second string
     * @return bool True if strings are equal
     */
    function compareStrings(string memory a, string memory b) internal pure returns (bool) {
        return keccak256(abi.encodePacked(a)) == keccak256(abi.encodePacked(b));
    }

    /**
     * @dev Get product history length
     * @param productId The ID of the product
     */
    function getProductHistoryLength(uint256 productId) public view returns (uint256) {
        require(products[productId].exists, "Product does not exist");
        return products[productId].history.length;
    }

    /**
     * @dev Get a specific history item for a product
     * @param productId The ID of the product
     * @param index The index of the history item
     */
    function getHistoryItem(uint256 productId, uint256 index) public view returns (
        address actor,
        string memory action,
        uint256 timestamp
    ) {
        require(products[productId].exists, "Product does not exist");
        require(index < products[productId].history.length, "Invalid history index");
        
        HistoryItem storage item = products[productId].history[index];
        return (item.actor, item.action, item.timestamp);
    }

    /**
     * @dev Transfer ownership to a new address
     * @param newOwner The address of the new owner
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be zero address");
        address previousOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(previousOwner, newOwner);
    }
}
