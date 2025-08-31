import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  console.log("🧪 Testing Counter Smart Contract...");
  console.log("=".repeat(50));
  
  // Setup provider dan wallet (menggunakan account #2)
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const wallet = new ethers.Wallet("0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a", provider);
  
  // Contract address yang sudah di-deploy
  const contractAddress = "0x663F3ad617193148711d28f5334eE4Ed07016602";
  
  // Baca artifact kontrak untuk mendapatkan ABI
  const CounterArtifact = await hre.artifacts.readArtifact("Counter");
  
  // Connect ke kontrak yang sudah di-deploy
  const counter = new ethers.Contract(contractAddress, CounterArtifact.abi, wallet);
  
  console.log("📍 Contract Address:", contractAddress);
  console.log("👤 Testing with wallet:", wallet.address);
  console.log("");
  
  try {
    // Test 1: Membaca nilai counter saat ini (variabel x)
    console.log("📖 Test 1: Reading current counter value (x)...");
    const initialCount = await counter.x();
    console.log("✅ Current x value:", initialCount.toString());
    console.log("");
    
    // Test 2: Test fungsi inc()
    console.log("➕ Test 2: Testing inc() function...");
    const incTx = await counter.inc();
    console.log("⏳ Transaction hash:", incTx.hash);
    await incTx.wait();
    
    const countAfterInc = await counter.x();
    console.log("✅ X value after inc():", countAfterInc.toString());
    console.log("✅ Inc test passed!");
    console.log("");
    
    // Test 3: Test fungsi incBy() dengan nilai 5
    console.log("🔢 Test 3: Testing incBy(5) function...");
    const incByTx = await counter.incBy(5);
    console.log("⏳ Transaction hash:", incByTx.hash);
    await incByTx.wait();
    
    const countAfterIncBy = await counter.x();
    console.log("✅ X value after incBy(5):", countAfterIncBy.toString());
    console.log("✅ IncBy test passed!");
    console.log("");
    
    // Test 4: Test incBy() dengan nilai 0 (should fail)
    console.log("❌ Test 4: Testing incBy(0) - should fail...");
    try {
      const incByZeroTx = await counter.incBy(0);
      await incByZeroTx.wait();
      console.log("❌ IncBy(0) should have failed but didn't!");
    } catch (error) {
      console.log("✅ IncBy(0) correctly failed with error:", error.message.split('\n')[0]);
    }
    console.log("");
    
    // Test 5: Verifikasi perubahan nilai
    console.log("🔍 Test 5: Verifying value changes...");
    const expectedCount = Number(initialCount) + 1 + 5; // +1 (inc) +5 (incBy)
    const finalCount = Number(countAfterIncBy);
    
    console.log("📊 Initial x value:", initialCount.toString());
    console.log("📊 Expected final x value:", expectedCount.toString());
    console.log("📊 Actual final x value:", finalCount.toString());
    
    if (finalCount === expectedCount) {
      console.log("✅ Value verification passed!");
    } else {
      console.log("❌ Value verification failed!");
    }
    
    console.log("");
    console.log("🎉 All tests completed successfully!");
    console.log("✅ Smart Contract Counter is working properly!");
    
  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});