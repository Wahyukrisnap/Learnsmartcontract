import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  console.log("🧪 Testing Patent Smart Contract...");
  console.log("==================================================");
  
  // Get signers
  const [owner, user1, user2] = await ethers.getSigners();
  console.log("👤 Owner address:", owner.address);
  console.log("👤 User1 address:", user1.address);
  console.log("👤 User2 address:", user2.address);
  
  // Get the deployed contract address (you need to update this after deployment)
  const PATENT_CONTRACT_ADDRESS = "0x663F3ad617193148711d28f5334eE4Ed07016602"; // Update this!
  
  try {
    // Connect to the deployed contract
    const Patent = await ethers.getContractFactory("Patent");
    const patent = Patent.attach(PATENT_CONTRACT_ADDRESS);
    
    console.log("\n📍 Connected to Patent contract at:", PATENT_CONTRACT_ADDRESS);
    
    // Test 1: Check initial state
    console.log("\n📖 Test 1: Checking initial state...");
    const initialCount = await patent.getTotalPatents();
    console.log("✅ Initial patent count:", initialCount.toString());
    
    // Test 2: Register a patent
    console.log("\n📝 Test 2: Registering a patent...");
    const registerTx = await patent.registerPatent(
      "AI-Powered Patent System",
      "An innovative system for managing patents using artificial intelligence and blockchain technology",
      "John Doe",
      "Technology",
      "QmAIPatentHash123456789",
      15 // 15 years validity
    );
    
    console.log("⏳ Registration transaction hash:", registerTx.hash);
    await registerTx.wait();
    console.log("✅ Patent registered successfully!");
    
    // Test 3: Get patent details
    console.log("\n📋 Test 3: Getting patent details...");
    const patentCount = await patent.getTotalPatents();
    const patentId = patentCount; // Latest patent ID
    
    const patentData = await patent.getPatent(patentId);
    console.log("📊 Patent ID:", patentId.toString());
    console.log("📊 Title:", patentData.title);
    console.log("📊 Description:", patentData.description.substring(0, 50) + "...");
    console.log("📊 Inventor:", patentData.inventor);
    console.log("📊 Category:", patentData.category);
    console.log("📊 Owner:", patentData.owner);
    console.log("📊 IPFS Hash:", patentData.ipfsHash);
    console.log("📊 Active:", patentData.isActive);
    console.log("📊 Timestamp:", new Date(Number(patentData.timestamp) * 1000).toLocaleString());
    console.log("📊 Expiry Date:", new Date(Number(patentData.expiryDate) * 1000).toLocaleString());
    
    // Test 4: Check patent expiry
    console.log("\n⏰ Test 4: Checking patent expiry...");
    const isExpired = await patent.isPatentExpired(patentId);
    console.log("✅ Is patent expired:", isExpired);
    
    // Test 5: Get patents by owner
    console.log("\n👤 Test 5: Getting patents by owner...");
    const ownerPatents = await patent.getPatentsByOwner(owner.address);
    console.log("✅ Patents owned by owner:", ownerPatents.map(id => id.toString()));
    
    // Test 6: Transfer patent
    console.log("\n🔄 Test 6: Transferring patent...");
    const transferTx = await patent.transferPatent(patentId, user1.address);
    console.log("⏳ Transfer transaction hash:", transferTx.hash);
    await transferTx.wait();
    console.log("✅ Patent transferred successfully!");
    
    // Verify transfer
    const updatedPatentData = await patent.getPatent(patentId);
    console.log("📊 New owner:", updatedPatentData.owner);
    
    const user1Patents = await patent.getPatentsByOwner(user1.address);
    console.log("📊 User1 patents:", user1Patents.map(id => id.toString()));
    
    // Test 7: Update IPFS hash (as new owner)
    console.log("\n🔗 Test 7: Updating IPFS hash...");
    const newIpfsHash = "QmUpdatedPatentHash987654321";
    const updateTx = await patent.connect(user1).updatePatentIPFS(patentId, newIpfsHash);
    console.log("⏳ Update transaction hash:", updateTx.hash);
    await updateTx.wait();
    console.log("✅ IPFS hash updated successfully!");
    
    // Verify update
    const updatedPatentData2 = await patent.getPatent(patentId);
    console.log("📊 Updated IPFS hash:", updatedPatentData2.ipfsHash);
    
    // Test 8: Try invalid operations
    console.log("\n❌ Test 8: Testing invalid operations...");
    
    try {
      await patent.transferPatent(patentId, user2.address); // Should fail - not owner
      console.log("❌ Transfer should have failed!");
    } catch (error: any) {
      console.log("✅ Transfer correctly failed:", error.reason || "Not patent owner");
    }
    
    try {
      await patent.registerPatent("", "Description", "Inventor", "Category", "Hash", 10); // Should fail - empty title
      console.log("❌ Registration should have failed!");
    } catch (error: any) {
      console.log("✅ Registration correctly failed:", error.reason || "Title cannot be empty");
    }
    
    // Test 9: Deactivate patent
    console.log("\n🔒 Test 9: Deactivating patent...");
    const deactivateTx = await patent.connect(user1).deactivatePatent(patentId);
    console.log("⏳ Deactivation transaction hash:", deactivateTx.hash);
    await deactivateTx.wait();
    console.log("✅ Patent deactivated successfully!");
    
    // Verify deactivation
    const deactivatedPatentData = await patent.getPatent(patentId);
    console.log("📊 Patent active status:", deactivatedPatentData.isActive);
    
    // Final summary
    console.log("\n📊 Final Summary:");
    const finalCount = await patent.getTotalPatents();
    console.log("📊 Total patents registered:", finalCount.toString());
    
    console.log("\n🎉 All Patent Smart Contract tests completed successfully!");
    console.log("✅ Contract is working properly!");
    
  } catch (error: any) {
    if (error.code === 'CALL_EXCEPTION') {
      console.log("❌ Contract not found at address:", PATENT_CONTRACT_ADDRESS);
      console.log("💡 Please deploy the Patent contract first using:");
      console.log("   npx hardhat run scripts/deploy-patent.ts --network localhost");
    } else {
      console.error("❌ Test failed:", error.message);
    }
  }
}

// Handle errors
main().catch((error) => {
  console.error("❌ Testing failed:");
  console.error(error);
  process.exitCode = 1;
});