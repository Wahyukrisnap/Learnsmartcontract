import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  console.log("Deploying Counter contract...");
  
  // Setup provider dan wallet (menggunakan account #2)
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const wallet = new ethers.Wallet("0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a", provider);
  
  // Baca artifact kontrak
  const CounterArtifact = await hre.artifacts.readArtifact("Counter");
  
  // Deploy kontrak
  const CounterFactory = new ethers.ContractFactory(CounterArtifact.abi, CounterArtifact.bytecode, wallet);
  const counter = await CounterFactory.deploy();
  
  await counter.waitForDeployment();
  const contractAddress = await counter.getAddress();
  
  console.log("✅ Counter contract deployed to:", contractAddress);
  console.log("📋 Contract deployed successfully!");
}

main().catch((error) => {
  console.error("❌ Error:", error);
  process.exitCode = 1;
});