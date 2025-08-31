import hre from "hardhat";

async function main() {
  console.log("🚀 Deploying Patent Smart Contract...");
  console.log("==================================================");
  
  // Deploy the Patent contract
  console.log("📄 Deploying Patent contract...");
  const Patent = await hre.ethers.getContractFactory("Patent");
  const patent = await Patent.deploy();
  
  await patent.waitForDeployment();
  const patentAddress = await patent.getAddress();
  
  console.log("✅ Patent contract deployed to:", patentAddress);
  
  // Get deployer info
  const [deployer] = await hre.ethers.getSigners();
  console.log("👤 Deployed by account:", deployer.address);
  
  // Verify initial state
  console.log("\n🔍 Verifying initial state...");
  const totalPatents = await patent.getTotalPatents();
  const patentCounter = await patent.patentCounter();
  
  console.log("📊 Total patents:", totalPatents.toString());
  console.log("🔢 Patent counter:", patentCounter.toString());
  
  // Test registration
  console.log("\n🧪 Testing patent registration...");
  const tx = await patent.registerPatent(
    "Test Blockchain Patent",
    "A revolutionary blockchain-based patent system for secure and transparent patent management",
    "Blockchain Developer",
    "Technology",
    "QmTestHash123456789",
    10 // 10 years validity
  );
  
  console.log("⏳ Transaction hash:", tx.hash);
  await tx.wait();
  
  // Verify registration
  const newTotalPatents = await patent.getTotalPatents();
  console.log("✅ Patents after registration:", newTotalPatents.toString());
  
  // Get patent details
  const patentData = await patent.getPatent(1);
  console.log("\n📋 Patent Details:");
  console.log("   Title:", patentData.title);
  console.log("   Inventor:", patentData.inventor);
  console.log("   Owner:", patentData.owner);
  console.log("   Category:", patentData.category);
  console.log("   IPFS Hash:", patentData.ipfsHash);
  console.log("   Active:", patentData.isActive);
  console.log("   Timestamp:", new Date(Number(patentData.timestamp) * 1000).toLocaleString());
  console.log("   Expiry Date:", new Date(Number(patentData.expiryDate) * 1000).toLocaleString());
  
  // Get patents by owner
  const ownerPatents = await patent.getPatentsByOwner(deployer.address);
  console.log("\n👤 Patents owned by deployer:", ownerPatents.map(id => id.toString()));
  
  console.log("\n🎉 Patent Smart Contract deployment completed successfully!");
  console.log("==================================================");
  console.log("📍 Contract Address:", patentAddress);
  console.log("🔗 Network: Localhost (Hardhat)");
  console.log("✅ Ready for integration with frontend!");
}

// Handle errors
main().catch((error) => {
  console.error("❌ Deployment failed:");
  console.error(error);
  process.exitCode = 1;
});