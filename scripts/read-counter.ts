import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  // Alamat kontrak yang sudah di-deploy
  const contractAddress = "0x663F3ad617193148711d28f5334eE4Ed07016602";
  
  // Setup provider (read-only, tidak perlu wallet)
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  
  // Baca artifact kontrak
  const CounterArtifact = await hre.artifacts.readArtifact("Counter");
  
  // Dapatkan instance kontrak (read-only)
  const counter = new ethers.Contract(contractAddress, CounterArtifact.abi, provider);
  
  console.log("📋 Reading Counter contract at:", contractAddress);
  console.log("=" .repeat(50));
  
  try {
    // Baca nilai counter
    const currentValue = await counter.x();
    console.log("🔢 Current counter value:", currentValue.toString());
    console.log("✅ Successfully read counter value!");
  } catch (error) {
    console.error("❌ Error reading counter:", error);
  }
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});