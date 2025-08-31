// Script sederhana untuk deploy Counter contract menggunakan JavaScript
import hre from "hardhat";

async function main() {
  console.log("🚀 Deploying Counter contract...");
  
  try {
    // Get contract factory
    const Counter = await hre.ethers.getContractFactory("Counter");
    
    // Deploy contract
    const counter = await Counter.deploy();
    
    // Wait for deployment
    await counter.waitForDeployment();
    
    const contractAddress = await counter.getAddress();
    
    console.log("✅ Counter contract deployed to:", contractAddress);
    console.log("\n" + "=".repeat(50));
    console.log("📋 Contract Address:", contractAddress);
    console.log("📋 Copy this address to interact.ts");
    console.log("=".repeat(50) + "\n");
    
    // Test basic functionality
    console.log("🔄 Testing basic functionality...");
    
    // Get initial value
    const initialValue = await counter.x();
    console.log("🔢 Initial count:", initialValue.toString());
    
    // Increment by 1
    console.log("\n➕ Calling inc() function...");
    const tx1 = await counter.inc();
    await tx1.wait();
    
    const valueAfterInc = await counter.x();
    console.log("✅ Count after inc():", valueAfterInc.toString());
    
    // Increment by 5
    console.log("\n📈 Calling incBy(5) function...");
    const tx2 = await counter.incBy(5);
    await tx2.wait();
    
    const finalValue = await counter.x();
    console.log("🎯 Final count:", finalValue.toString());
    
    console.log("\n🎉 All operations completed successfully!");
    console.log("📝 Summary:");
    console.log("   - Contract Address:", contractAddress);
    console.log("   - Initial value:", initialValue.toString());
    console.log("   - After inc():", valueAfterInc.toString());
    console.log("   - After incBy(5):", finalValue.toString());
    
    return contractAddress;
    
  } catch (error) {
    console.error("❌ Error:", error.message);
    throw error;
  }
}

// Execute if run directly
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

export default main;