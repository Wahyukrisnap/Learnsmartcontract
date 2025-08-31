import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  console.log("🚀 Deploying and Testing Patent Smart Contract...");
  console.log("==================================================");
  
  try {
    // Setup provider and signer (using hardhat account #0)
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const deployer = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
    
    // Deploy the Patent contract
    console.log("📄 Deploying Patent contract...");
    const PatentArtifact = await hre.artifacts.readArtifact("Patent");
     const PatentFactory = new ethers.ContractFactory(PatentArtifact.abi, PatentArtifact.bytecode, deployer);
     const patent = await PatentFactory.deploy();
    
    await patent.waitForDeployment();
    const patentAddress = await patent.getAddress();
    
    console.log("✅ Patent contract deployed to:", patentAddress);
    
    // Get deployer info
    console.log("👤 Deployed by account:", deployer.address);
    
    // Verify initial state
    console.log("\n🔍 Verifying initial state...");
    const totalPatents = await patent.getTotalPatents();
    console.log("📊 Total patents:", totalPatents.toString());
    
    // Test 1: Register a patent
    console.log("\n📝 Test 1: Registering a patent...");
    const registerTx = await patent.registerPatent(
      "AI-Powered Patent System",
      "An innovative system for managing patents using artificial intelligence and blockchain technology",
      "John Doe",
      "Technology",
      "QmAIPatentHash123456789",
      15 // 15 years validity
    );
    
    await registerTx.wait();
    console.log("✅ Patent registered successfully!");
    
    // Test 2: Get patent details
    console.log("\n📋 Test 2: Getting patent details...");
    const patentData = await patent.getPatent(1);
    console.log("📊 Title:", patentData.title);
    console.log("📊 Inventor:", patentData.inventor);
    console.log("📊 Owner:", patentData.owner);
    console.log("📊 Category:", patentData.category);
    console.log("📊 Active:", patentData.isActive);
    console.log("📊 Timestamp:", new Date(Number(patentData.timestamp) * 1000).toLocaleString());
    console.log("📊 Expiry Date:", new Date(Number(patentData.expiryDate) * 1000).toLocaleString());
    
    // Test 3: Register another patent
    console.log("\n📝 Test 3: Registering second patent...");
    const registerTx2 = await patent.registerPatent(
      "Blockchain Patent Registry",
      "A decentralized patent registry system using blockchain technology",
      "Jane Smith",
      "Blockchain",
      "QmBlockchainPatentHash987654321",
      20 // 20 years validity
    );
    
    await registerTx2.wait();
    console.log("✅ Second patent registered successfully!");
    
    // Test 4: Get patents by owner
    console.log("\n👤 Test 4: Getting patents by owner...");
    const deployerAddress = deployer.address;
    const ownerPatents = await patent.getPatentsByOwner(deployerAddress);
    console.log("✅ Patents owned by deployer:", ownerPatents.map(id => id.toString()));
    
    // Test 5: Transfer patent
    console.log("\n🔄 Test 5: Transferring patent...");
    const user1 = new ethers.Wallet("0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d", provider);
    const user1Address = user1.address;
    const transferTx = await patent.transferPatent(1, user1Address);
    await transferTx.wait();
    console.log("✅ Patent transferred to:", user1Address);
    
    // Verify transfer
    const updatedPatentData = await patent.getPatent(1);
    console.log("📊 New owner:", updatedPatentData.owner);
    
    // Test 6: Update IPFS hash (as new owner)
    console.log("\n🔗 Test 6: Updating IPFS hash...");
    const patentAsUser1 = patent.connect(user1);
    const newIpfsHash = "QmUpdatedPatentHash987654321";
    const updateTx = await patentAsUser1.updatePatentIPFS(1, newIpfsHash);
    await updateTx.wait();
    console.log("✅ IPFS hash updated successfully!");
    
    // Verify update
    const updatedPatentData2 = await patent.getPatent(1);
    console.log("📊 Updated IPFS hash:", updatedPatentData2.ipfsHash);
    
    // Test 7: Deactivate patent
    console.log("\n🔒 Test 7: Deactivating patent...");
    const deactivateTx = await patentAsUser1.deactivatePatent(1);
    await deactivateTx.wait();
    console.log("✅ Patent deactivated successfully!");
    
    // Verify deactivation
    const deactivatedPatentData = await patent.getPatent(1);
    console.log("📊 Patent active status:", deactivatedPatentData.isActive);
    
    // Final summary
    console.log("\n📊 Final Summary:");
    const finalCount = await patent.getTotalPatents();
    console.log("📊 Total patents registered:", finalCount.toString());
    
    console.log("\n🎉 All Patent Smart Contract tests completed successfully!");
    console.log("==================================================");
    console.log("📍 Contract Address:", patentAddress);
    console.log("🔗 Network: Localhost (Hardhat)");
    console.log("✅ Ready for integration with frontend!");
    
    // Save contract address for future use
    console.log("\n💾 Contract address saved for future reference:");
    console.log("   Copy this address to use in other scripts:");
    console.log("   ", patentAddress);
    
  } catch (error) {
    console.error("❌ Deployment/Testing failed:");
    console.error(error);
    process.exitCode = 1;
  }
}

// Handle errors
main().catch((error) => {
  console.error("❌ Script failed:");
  console.error(error);
  process.exitCode = 1;
});

export default main;