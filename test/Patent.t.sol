// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "../contracts/Patent.sol";

contract PatentTest is Test {
    Patent public patent;
    address public owner;
    address public user1;
    address public user2;
    
    function setUp() public {
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);
        patent = new Patent();
    }
    
    function test_InitialState() public {
        assertEq(patent.getTotalPatents(), 0);
        assertEq(patent.patentCounter(), 0);
    }
    
    function test_RegisterPatent() public {
        string memory title = "Test Patent";
        string memory description = "A test patent description";
        string memory inventor = "John Doe";
        string memory category = "Technology";
        string memory ipfsHash = "QmTestHash123";
        uint256 validityYears = 10;
        
        patent.registerPatent(title, description, inventor, category, ipfsHash, validityYears);
        
        assertEq(patent.getTotalPatents(), 1);
        assertEq(patent.patentCounter(), 1);
        
        Patent.PatentData memory patentData = patent.getPatent(1);
        assertEq(patentData.title, title);
        assertEq(patentData.description, description);
        assertEq(patentData.inventor, inventor);
        assertEq(patentData.category, category);
        assertEq(patentData.ipfsHash, ipfsHash);
        assertEq(patentData.owner, owner);
        assertTrue(patentData.isActive);
        assertTrue(patentData.timestamp > 0);
        assertTrue(patentData.expiryDate > patentData.timestamp);
    }
    
    function test_RegisterPatentEmptyTitle() public {
        vm.expectRevert("Title cannot be empty");
        patent.registerPatent("", "Description", "Inventor", "Category", "Hash", 10);
    }
    
    function test_RegisterPatentEmptyDescription() public {
        vm.expectRevert("Description cannot be empty");
        patent.registerPatent("Title", "", "Inventor", "Category", "Hash", 10);
    }
    
    function test_RegisterPatentEmptyInventor() public {
        vm.expectRevert("Inventor cannot be empty");
        patent.registerPatent("Title", "Description", "", "Category", "Hash", 10);
    }
    
    function test_RegisterPatentInvalidValidity() public {
        vm.expectRevert("Validity period must be between 1 and 50 years");
        patent.registerPatent("Title", "Description", "Inventor", "Category", "Hash", 0);
        
        vm.expectRevert("Validity period must be between 1 and 50 years");
        patent.registerPatent("Title", "Description", "Inventor", "Category", "Hash", 51);
    }
    
    function test_TransferPatent() public {
        // Register a patent first
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        // Transfer to user1
        patent.transferPatent(1, user1);
        
        Patent.PatentData memory patentData = patent.getPatent(1);
        assertEq(patentData.owner, user1);
        
        // Check owner patents
        uint256[] memory ownerPatents = patent.getPatentsByOwner(owner);
        assertEq(ownerPatents.length, 0);
        
        uint256[] memory user1Patents = patent.getPatentsByOwner(user1);
        assertEq(user1Patents.length, 1);
        assertEq(user1Patents[0], 1);
    }
    
    function test_TransferPatentNotOwner() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.prank(user1);
        vm.expectRevert("Not the patent owner");
        patent.transferPatent(1, user2);
    }
    
    function test_TransferPatentToZeroAddress() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.expectRevert("Cannot transfer to zero address");
        patent.transferPatent(1, address(0));
    }
    
    function test_TransferPatentToSelf() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.expectRevert("Cannot transfer to yourself");
        patent.transferPatent(1, owner);
    }
    
    function test_DeactivatePatent() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        patent.deactivatePatent(1);
        
        Patent.PatentData memory patentData = patent.getPatent(1);
        assertFalse(patentData.isActive);
    }
    
    function test_DeactivatePatentNotOwner() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.prank(user1);
        vm.expectRevert("Not the patent owner");
        patent.deactivatePatent(1);
    }
    
    function test_GetNonExistentPatent() public {
        vm.expectRevert("Patent does not exist");
        patent.getPatent(1);
    }
    
    function test_IsPatentExpired() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        // Patent should not be expired immediately
        assertFalse(patent.isPatentExpired(1));
        
        // Fast forward time to after expiry
        vm.warp(block.timestamp + 11 * 365 days);
        assertTrue(patent.isPatentExpired(1));
    }
    
    function test_UpdatePatentIPFS() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        string memory newHash = "QmNewHash456";
        patent.updatePatentIPFS(1, newHash);
        
        Patent.PatentData memory patentData = patent.getPatent(1);
        assertEq(patentData.ipfsHash, newHash);
    }
    
    function test_UpdatePatentIPFSNotOwner() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.prank(user1);
        vm.expectRevert("Not the patent owner");
        patent.updatePatentIPFS(1, "NewHash");
    }
    
    function test_UpdatePatentIPFSEmptyHash() public {
        patent.registerPatent("Test Patent", "Description", "Inventor", "Category", "Hash", 10);
        
        vm.expectRevert("IPFS hash cannot be empty");
        patent.updatePatentIPFS(1, "");
    }
    
    function test_MultiplePatentRegistration() public {
        // Register multiple patents
        patent.registerPatent("Patent 1", "Description 1", "Inventor 1", "Tech", "Hash1", 10);
        patent.registerPatent("Patent 2", "Description 2", "Inventor 2", "Bio", "Hash2", 15);
        patent.registerPatent("Patent 3", "Description 3", "Inventor 3", "Chem", "Hash3", 20);
        
        assertEq(patent.getTotalPatents(), 3);
        
        uint256[] memory ownerPatents = patent.getPatentsByOwner(owner);
        assertEq(ownerPatents.length, 3);
        assertEq(ownerPatents[0], 1);
        assertEq(ownerPatents[1], 2);
        assertEq(ownerPatents[2], 3);
    }
    
    function testFuzz_RegisterPatentValidityPeriod(uint8 validityYears) public {
        vm.assume(validityYears >= 1 && validityYears <= 50);
        
        patent.registerPatent("Fuzz Patent", "Description", "Inventor", "Category", "Hash", validityYears);
        
        Patent.PatentData memory patentData = patent.getPatent(1);
        uint256 expectedExpiry = patentData.timestamp + (validityYears * 365 days);
        assertEq(patentData.expiryDate, expectedExpiry);
    }
}