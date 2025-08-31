// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Patent {
    struct PatentData {
        string title;
        string description;
        string inventor;
        string category;
        string ipfsHash; // Hash untuk file di IPFS
        address owner;
        uint256 timestamp;
        bool isActive;
        uint256 expiryDate;
    }
    
    // Mapping dari patent ID ke patent data
    mapping(uint256 => PatentData) public patents;
    
    // Mapping dari owner ke array patent IDs
    mapping(address => uint256[]) public ownerPatents;
    
    // Counter untuk patent ID
    uint256 public patentCounter;
    
    // Events
    event PatentRegistered(
        uint256 indexed patentId,
        string title,
        address indexed owner,
        uint256 timestamp
    );
    
    event PatentTransferred(
        uint256 indexed patentId,
        address indexed from,
        address indexed to,
        uint256 timestamp
    );
    
    event PatentDeactivated(
        uint256 indexed patentId,
        address indexed owner,
        uint256 timestamp
    );
    
    // Modifiers
    modifier onlyPatentOwner(uint256 _patentId) {
        require(patents[_patentId].owner == msg.sender, "Not the patent owner");
        require(patents[_patentId].isActive, "Patent not active");
        _;
    }
    
    modifier patentExists(uint256 _patentId) {
        require(_patentId > 0 && _patentId <= patentCounter, "Patent does not exist");
        _;
    }
    
    constructor() {
        patentCounter = 0;
    }
    
    /**
     * @dev Register a new patent
     * @param _title Patent title
     * @param _description Patent description
     * @param _inventor Inventor name
     * @param _category Patent category
     * @param _ipfsHash IPFS hash for patent files
     * @param _validityYears Validity period in years
     * @return patentId The ID of the registered patent
     */
    function registerPatent(
        string memory _title,
        string memory _description,
        string memory _inventor,
        string memory _category,
        string memory _ipfsHash,
        uint256 _validityYears
    ) public returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        require(bytes(_inventor).length > 0, "Inventor cannot be empty");
        require(_validityYears > 0 && _validityYears <= 50, "Validity period must be between 1 and 50 years");
        
        patentCounter++;
        uint256 newPatentId = patentCounter;
        
        uint256 expiryTimestamp = block.timestamp + (_validityYears * 365 days);
        
        patents[newPatentId] = PatentData({
            title: _title,
            description: _description,
            inventor: _inventor,
            category: _category,
            ipfsHash: _ipfsHash,
            owner: msg.sender,
            timestamp: block.timestamp,
            isActive: true,
            expiryDate: expiryTimestamp
        });
        
        ownerPatents[msg.sender].push(newPatentId);
        
        emit PatentRegistered(newPatentId, _title, msg.sender, block.timestamp);
        
        return newPatentId;
    }
    
    /**
     * @dev Transfer patent ownership
     * @param _patentId Patent ID to transfer
     * @param _newOwner New owner address
     */
    function transferPatent(uint256 _patentId, address _newOwner) 
        public 
        patentExists(_patentId) 
        onlyPatentOwner(_patentId) 
    {
        require(_newOwner != address(0), "Cannot transfer to zero address");
        require(_newOwner != msg.sender, "Cannot transfer to yourself");
        
        address oldOwner = patents[_patentId].owner;
        patents[_patentId].owner = _newOwner;
        
        // Remove from old owner's list
        _removePatentFromOwner(oldOwner, _patentId);
        
        // Add to new owner's list
        ownerPatents[_newOwner].push(_patentId);
        
        emit PatentTransferred(_patentId, oldOwner, _newOwner, block.timestamp);
    }
    
    /**
     * @dev Deactivate a patent
     * @param _patentId Patent ID to deactivate
     */
    function deactivatePatent(uint256 _patentId) 
        public 
        patentExists(_patentId) 
        onlyPatentOwner(_patentId) 
    {
        patents[_patentId].isActive = false;
        
        emit PatentDeactivated(_patentId, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Get patent details
     * @param _patentId Patent ID
     * @return Patent data
     */
    function getPatent(uint256 _patentId) 
        public 
        view 
        patentExists(_patentId) 
        returns (PatentData memory) 
    {
        return patents[_patentId];
    }
    
    /**
     * @dev Get patents owned by an address
     * @param _owner Owner address
     * @return Array of patent IDs
     */
    function getPatentsByOwner(address _owner) 
        public 
        view 
        returns (uint256[] memory) 
    {
        return ownerPatents[_owner];
    }
    
    /**
     * @dev Check if patent is expired
     * @param _patentId Patent ID
     * @return True if expired
     */
    function isPatentExpired(uint256 _patentId) 
        public 
        view 
        patentExists(_patentId) 
        returns (bool) 
    {
        return block.timestamp > patents[_patentId].expiryDate;
    }
    
    /**
     * @dev Get total number of patents
     * @return Total patent count
     */
    function getTotalPatents() public view returns (uint256) {
        return patentCounter;
    }
    
    /**
     * @dev Internal function to remove patent from owner's list
     * @param _owner Owner address
     * @param _patentId Patent ID to remove
     */
    function _removePatentFromOwner(address _owner, uint256 _patentId) internal {
        uint256[] storage patents_list = ownerPatents[_owner];
        for (uint256 i = 0; i < patents_list.length; i++) {
            if (patents_list[i] == _patentId) {
                patents_list[i] = patents_list[patents_list.length - 1];
                patents_list.pop();
                break;
            }
        }
    }
    
    /**
     * @dev Update IPFS hash for a patent
     * @param _patentId Patent ID
     * @param _newIpfsHash New IPFS hash
     */
    function updatePatentIPFS(uint256 _patentId, string memory _newIpfsHash) 
        public 
        patentExists(_patentId) 
        onlyPatentOwner(_patentId) 
    {
        require(bytes(_newIpfsHash).length > 0, "IPFS hash cannot be empty");
        patents[_patentId].ipfsHash = _newIpfsHash;
    }
}