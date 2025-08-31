import hre from "hardhat";
import { ethers } from "ethers";
import readline from "readline";

// Setup readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Function to display form header
function displayHeader() {
  console.clear();
  console.log("\n" + "=".repeat(60));
  console.log("🏛️  PATENT REGISTRATION SYSTEM - BLOCKCHAIN");
  console.log("=".repeat(60));
  console.log("📋 Silakan isi form registrasi paten di bawah ini:\n");
}

// Function to display current patent info
function displayPatentInfo(patentData) {
  console.log("\n" + "-".repeat(50));
  console.log("📄 INFORMASI PATEN YANG AKAN DIDAFTARKAN:");
  console.log("-".repeat(50));
  console.log(`📝 Judul Paten    : ${patentData.title}`);
  console.log(`📖 Deskripsi      : ${patentData.description}`);
  console.log(`👤 Nama Inventor  : ${patentData.inventor}`);
  console.log(`🏷️  Kategori       : ${patentData.category}`);
  console.log(`🔗 IPFS Hash      : ${patentData.ipfsHash}`);
  console.log(`⏰ Masa Berlaku   : ${patentData.validityYears} tahun`);
  console.log("-".repeat(50));
}

// Function to validate input
function validateInput(field, value) {
  switch(field) {
    case 'title':
      return value.length >= 5 ? null : "Judul harus minimal 5 karakter";
    case 'description':
      return value.length >= 20 ? null : "Deskripsi harus minimal 20 karakter";
    case 'inventor':
      return value.length >= 2 ? null : "Nama inventor harus minimal 2 karakter";
    case 'category':
      return value.length >= 2 ? null : "Kategori harus minimal 2 karakter";
    case 'ipfsHash':
      return value.startsWith('Qm') && value.length >= 10 ? null : "IPFS hash harus dimulai dengan 'Qm' dan minimal 10 karakter";
    case 'validityYears':
      const years = parseInt(value);
      return (years >= 1 && years <= 50) ? null : "Masa berlaku harus antara 1-50 tahun";
    default:
      return null;
  }
}

// Main function
async function main() {
  try {
    displayHeader();
    
    // Setup blockchain connection
    console.log("🔗 Menghubungkan ke blockchain...");
    const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
    const deployer = new ethers.Wallet("0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", provider);
    
    // Load contract
    const PatentArtifact = await hre.artifacts.readArtifact("Patent");
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // From previous deployment
    const patent = new ethers.Contract(contractAddress, PatentArtifact.abi, deployer);
    
    console.log("✅ Terhubung ke Patent Smart Contract!");
    console.log(`📍 Contract Address: ${contractAddress}`);
    console.log(`👤 Your Address: ${deployer.address}\n`);
    
    // Collect patent information
    const patentData = {};
    
    // Title
    while (true) {
      patentData.title = await askQuestion("📝 Masukkan judul paten: ");
      const error = validateInput('title', patentData.title);
      if (!error) break;
      console.log(`❌ ${error}\n`);
    }
    
    // Description
    while (true) {
      patentData.description = await askQuestion("📖 Masukkan deskripsi paten: ");
      const error = validateInput('description', patentData.description);
      if (!error) break;
      console.log(`❌ ${error}\n`);
    }
    
    // Inventor
    while (true) {
      patentData.inventor = await askQuestion("👤 Masukkan nama inventor: ");
      const error = validateInput('inventor', patentData.inventor);
      if (!error) break;
      console.log(`❌ ${error}\n`);
    }
    
    // Category
    while (true) {
      patentData.category = await askQuestion("🏷️  Masukkan kategori paten: ");
      const error = validateInput('category', patentData.category);
      if (!error) break;
      console.log(`❌ ${error}\n`);
    }
    
    // IPFS Hash
    console.log("\n💡 IPFS Hash adalah identifier unik untuk dokumen yang disimpan di IPFS.");
    console.log("📄 Contoh IPFS hash: QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG");
    console.log("🔗 Jika Anda belum memiliki IPFS hash, gunakan contoh di atas atau upload dokumen ke IPFS terlebih dahulu.\n");
    
    while (true) {
      patentData.ipfsHash = await askQuestion("🔗 Masukkan IPFS hash dokumen (atau tekan Enter untuk menggunakan contoh): ");
      
      // If empty, use example hash
      if (patentData.ipfsHash.trim() === "") {
        patentData.ipfsHash = "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG";
        console.log(`✅ Menggunakan contoh IPFS hash: ${patentData.ipfsHash}\n`);
        break;
      }
      
      const error = validateInput('ipfsHash', patentData.ipfsHash);
      if (!error) break;
      console.log(`❌ ${error}\n`);
    }
    
    // Validity Years
    while (true) {
      const validityInput = await askQuestion("⏰ Masukkan masa berlaku (tahun, 1-50): ");
      const error = validateInput('validityYears', validityInput);
      if (!error) {
        patentData.validityYears = parseInt(validityInput);
        break;
      }
      console.log(`❌ ${error}\n`);
    }
    
    // Display summary
    displayPatentInfo(patentData);
    
    // Confirmation
    const confirm = await askQuestion("\n✅ Apakah data sudah benar? (y/n): ");
    
    if (confirm.toLowerCase() !== 'y' && confirm.toLowerCase() !== 'yes') {
      console.log("❌ Registrasi dibatalkan.");
      rl.close();
      return;
    }
    
    // Register patent
    console.log("\n🚀 Mendaftarkan paten ke blockchain...");
    console.log("⏳ Mohon tunggu, transaksi sedang diproses...");
    
    const tx = await patent.registerPatent(
      patentData.title,
      patentData.description,
      patentData.inventor,
      patentData.category,
      patentData.ipfsHash,
      patentData.validityYears
    );
    
    console.log(`📝 Transaction Hash: ${tx.hash}`);
    console.log("⏳ Menunggu konfirmasi...");
    
    const receipt = await tx.wait();
    
    // Get patent ID from events
    const patentRegisteredEvent = receipt.logs.find(log => {
      try {
        const parsed = patent.interface.parseLog(log);
        return parsed.name === 'PatentRegistered';
      } catch {
        return false;
      }
    });
    
    let patentId = null;
    if (patentRegisteredEvent) {
      const parsed = patent.interface.parseLog(patentRegisteredEvent);
      patentId = parsed.args.patentId.toString();
    }
    
    // Success message
    console.log("\n" + "=".repeat(60));
    console.log("🎉 PATEN BERHASIL DIDAFTARKAN!");
    console.log("=".repeat(60));
    if (patentId) {
      console.log(`🆔 Patent ID: ${patentId}`);
    }
    console.log(`📝 Transaction Hash: ${tx.hash}`);
    console.log(`⛽ Gas Used: ${receipt.gasUsed.toString()}`);
    console.log(`📍 Block Number: ${receipt.blockNumber}`);
    
    // Get total patents
    const totalPatents = await patent.getTotalPatents();
    console.log(`📊 Total Patents Registered: ${totalPatents.toString()}`);
    
    // Show patent details
    if (patentId) {
      console.log("\n📋 DETAIL PATEN YANG TERDAFTAR:");
      const registeredPatent = await patent.getPatent(patentId);
      console.log(`📝 Title: ${registeredPatent.title}`);
      console.log(`👤 Owner: ${registeredPatent.owner}`);
      console.log(`📅 Registered: ${new Date(Number(registeredPatent.timestamp) * 1000).toLocaleString()}`);
      console.log(`📅 Expires: ${new Date(Number(registeredPatent.expiryDate) * 1000).toLocaleString()}`);
      console.log(`✅ Status: ${registeredPatent.isActive ? 'Active' : 'Inactive'}`);
    }
    
    console.log("\n🔗 Paten Anda telah tersimpan secara permanen di blockchain!");
    console.log("📱 Anda dapat menggunakan Patent ID untuk referensi di masa depan.");
    
  } catch (error) {
    console.error("\n❌ Error occurred:");
    console.error(error.message);
    
    if (error.message.includes("user rejected")) {
      console.log("\n💡 Tip: Pastikan Anda menyetujui transaksi di wallet.");
    } else if (error.message.includes("insufficient funds")) {
      console.log("\n💡 Tip: Pastikan akun Anda memiliki ETH yang cukup untuk gas fee.");
    } else if (error.message.includes("network")) {
      console.log("\n💡 Tip: Pastikan Hardhat node sedang berjalan di localhost:8545.");
    }
  } finally {
    rl.close();
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log("\n\n👋 Terima kasih telah menggunakan Patent Registration System!");
  rl.close();
  process.exit(0);
});

// Run the application
main().catch((error) => {
  console.error("❌ Application failed:");
  console.error(error);
  rl.close();
  process.exitCode = 1;
});