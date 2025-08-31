import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  // Ganti dengan alamat kontrak yang sudah di-deploy
  const contractAddress = "0x663F3ad617193148711d28f5334eE4Ed07016602";
  
  // Setup provider dan wallet (menggunakan account #3)
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  const wallet = new ethers.Wallet("0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6", provider);
  
  // Baca artifact kontrak
  const CounterArtifact = await hre.artifacts.readArtifact("Counter");
  
  // Dapatkan instance kontrak
  const counter = new ethers.Contract(contractAddress, CounterArtifact.abi, wallet);

  // Ambil value awal
  const initialValue = await counter.x();
  console.log("🔢 Initial counter value:", initialValue.toString());

  // Increment counter
  console.log("\n⬆️  Incrementing counter...");
  const tx1 = await counter.inc();
  await tx1.wait();
  const newValue = await counter.x();
  console.log("✅ Counter incremented! New value:", newValue.toString());

  // Increment by 5
  console.log("\n⬆️  Incrementing counter by 5...");
  const tx2 = await counter.incBy(5);
  await tx2.wait();
  const finalValue = await counter.x();
  console.log("✅ Counter incremented by 5! Final value:", finalValue.toString());
}

main().catch((error) => {
  console.error("❌ Error interacting with contract:", error);
  process.exitCode = 1;
});
