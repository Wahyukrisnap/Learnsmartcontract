// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "./Patent.sol";

contract PatentTest is Test {
    Patent public patent;
    address public owner;
    address public user1;
    address public user2;
    
    function setUp() public {
        patent = new Patent();
        owner = address(this);
        user1 = address(0x1);
        user2 = address(0x2);
    }
    
    function test_InitialState() public {
        assertEq(patent.patentCounter(), 0);
        assertEq(patent.getTotalPatents(), 0);
    }
    
    function test_RegisterPatent() public {
        string memory title = "Test Patent";
        string memory description = "Test Description";
        string memory inventor = "Test Inventor";
        string memory category = "Technology";
        string memory ipfsHash = "QmTest123";
        uint256 validityYears = 10;
        
        uint256 patentId = patent.registerPatent(
            title,
            description,
            inventor,
            category,
            ipfsHash,
            validityYears
        );
        
        assertEq(patentId, 1);
        assertEq(patent.getTotalPatents(), 1);
        
        Patent.PatentData memory patentData = patent.getPatent(patentId);
        assertEq(patentData.title, title);
        assertEq(patentData.description, description);
        assertEq(patentData.inventor, inventor);
        assertEq(patentData.category, category);
        assertEq(patentData.ipfsHash, ipfsHash);
        assertEq(patentData.owner, owner);
        assertTrue(patentData.isActive);
        assertGt(patentData.timestamp, 0);
        assertGt(patentData.expiryDate, block.timestamp);
    }
    
    function test_RegisterPatentEmptyTitle() public {
        vm.expectRevert("Title cannot be empty");
        patent.registerPatent(
            "",
            "Description",
            "Inventor",
            "Category",
            "QmTest123",
            10
        );
    }
    
    function test_RegisterPatentEmptyDescription() public {
        vm.expectRevert("Description cannot be empty");
        patent.registerPatent(
            "Title",
            "",
            "Inventor",
            "Category",
            "QmTest123",
            10
        );
    }
    
    function test_RegisterPatentEmptyInventor() public {
        vm.expectRevert("Inventor cannot be empty");
        patent.registerPatent(
            "Title",
            "Description",
            "",
            "Category",
            "QmTest123",
            10
        );
    }
    
    function test_RegisterPatentInvalidValidity() public {
        vm.expectRevert("Invalid validity period");
        patent.registerPatent(
            "Title",
            "Description",
            "Inventor",
            "Category",
            "QmTest123",
            0
        );
        
        vm.expectRevert("Invalid validity period");
        patent.registerPatent(
            "Title",
            "Description",
            "Inventor",
            "Category",
            "QmTest123",
            21
        );
    }
    
    function test_TransferPatent() public {
        // Register patent first
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        // Transfer to user1
        patent.transferPatent(patentId, user1);
        
        Patent.PatentData memory patentData = patent.getPatent(patentId);
        assertEq(patentData.owner, user1);
        
        uint256[] memory user1Patents = patent.getPatentsByOwner(user1);
        assertEq(user1Patents.length, 1);
        assertEq(user1Patents[0], patentId);
        
        uint256[] memory ownerPatents = patent.getPatentsByOwner(owner);
        assertEq(ownerPatents.length, 0);
    }
    
    function test_TransferPatentInvalidOwner() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        vm.prank(user1);
        vm.expectRevert("Not patent owner");
        patent.transferPatent(patentId, user2);
    }
    
    function test_TransferPatentToZeroAddress() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        vm.expectRevert("Invalid new owner address");
        patent.transferPatent(patentId, address(0));
    }
    
    function test_TransferPatentToSelf() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        vm.expectRevert("Cannot transfer to yourself");
        patent.transferPatent(patentId, owner);
    }
    
    function test_DeactivatePatent() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        patent.deactivatePatent(patentId);
        
        Patent.PatentData memory patentData = patent.getPatent(patentId);
        assertFalse(patentData.isActive);
    }
    
    function test_DeactivatePatentNotOwner() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        vm.prank(user1);
        vm.expectRevert("Not patent owner");
        patent.deactivatePatent(patentId);
    }
    
    function test_GetPatentNonExistent() public {
        vm.expectRevert("Patent does not exist");
        patent.getPatent(999);
    }
    
    function test_IsPatentExpired() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        // Patent should not be expired initially
        assertFalse(patent.isPatentExpired(patentId));
        
        // Fast forward time to after expiry
        vm.warp(block.timestamp + 11 * 365 days);
        assertTrue(patent.isPatentExpired(patentId));
    }
    
    function test_UpdatePatentIPFS() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        string memory newHash = "QmNewHash456";
        patent.updatePatentIPFS(patentId, newHash);
        
        Patent.PatentData memory patentData = patent.getPatent(patentId);
        assertEq(patentData.ipfsHash, newHash);
    }
    
    function test_UpdatePatentIPFSEmptyHash() public {
        uint256 patentId = patent.registerPatent(
            "Test Patent",
            "Test Description",
            "Test Inventor",
            "Technology",
            "QmTest123",
            10
        );
        
        vm.expectRevert("IPFS hash cannot be empty");
        patent.updatePatentIPFS(patentId, "");
    }
    
    function test_MultiplePatents() public {
        // Register multiple patents
        uint256 patent1 = patent.registerPatent(
            "Patent 1",
            "Description 1",
            "Inventor 1",
            "Tech",
            "QmHash1",
            5
        );
        
        uint256 patent2 = patent.registerPatent(
            "Patent 2",
            "Description 2",
            "Inventor 2",
            "Bio",
            "QmHash2",
            8
        );
        
        assertEq(patent.getTotalPatents(), 2);
        assertEq(patent1, 1);
        assertEq(patent2, 2);
        
        uint256[] memory ownerPatents = patent.getPatentsByOwner(owner);
        assertEq(ownerPatents.length, 2);
    }
    
    function testFuzz_RegisterPatent(uint256 validityYears) public {
        vm.assume(validityYears > 0 && validityYears <= 20);
        
        uint256 patentId = patent.registerPatent(
            "Fuzz Patent",
            "Fuzz Description",
            "Fuzz Inventor",
            "Fuzz Category",
            "QmFuzzHash",
            validityYears
        );
        
        Patent.PatentData memory patentData = patent.getPatent(patentId);
        assertEq(patentData.owner, owner);
        assertTrue(patentData.isActive);
        assertEq(patentData.expiryDate, block.timestamp + (validityYears * 365 days));
    }
}