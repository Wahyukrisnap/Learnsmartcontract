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

// Function to display header
function displayHeader() {
  console.clear();
  console.log("\n" + "=".repeat(60));
  console.log("🔍 PATENT DATA VIEWER - BLOCKCHAIN");
  console.log("=".repeat(60));
  console.log("📋 Lihat data paten dan informasi owner\n");
}

// Function to display patent details
function displayPatentDetails(patent, patentId) {
  console.log("\n" + "=".repeat(60));
  console.log(`📄 DETAIL PATEN ID: ${patentId}`);
  console.log("=".repeat(60));
  console.log(`📝 Judul Paten     : ${patent.title}`);
  console.log(`📖 Deskripsi       : ${patent.description}`);
  console.log(`👤 Nama Inventor   : ${patent.inventor}`);
  console.log(`🏷️  Kategori        : ${patent.category}`);
  console.log(`👑 Owner Address   : ${patent.owner}`);
  console.log(`🔗 IPFS Hash       : ${patent.ipfsHash}`);
  console.log(`📅 Tanggal Daftar  : ${new Date(Number(patent.timestamp) * 1000).toLocaleString()}`);
  console.log(`📅 Tanggal Expired : ${new Date(Number(patent.expiryDate) * 1000).toLocaleString()}`);
  console.log(`✅ Status          : ${patent.isActive ? 'Active' : 'Inactive'}`);
  console.log("=".repeat(60));
  
  // Display IPFS link for viewing the document/image
  console.log(`\n🌐 AKSES DOKUMEN/FOTO TANAMAN:`);
  console.log(`🔗 IPFS Gateway 1  : https://ipfs.io/ipfs/${patent.ipfsHash}`);
  console.log(`🔗 IPFS Gateway 2  : https://gateway.pinata.cloud/ipfs/${patent.ipfsHash}`);
  console.log(`🔗 IPFS Gateway 3  : https://cloudflare-ipfs.com/ipfs/${patent.ipfsHash}`);
  console.log(`\n💡 Tip: Salin salah satu link di atas ke browser untuk melihat foto tanaman!`);
}

// Function to display owner's patents
function displayOwnerPatents(patents, ownerAddress) {
  console.log(`\n👤 PATEN MILIK: ${ownerAddress}`);
  console.log("-".repeat(50));
  if (patents.length === 0) {
    console.log("❌ Tidak ada paten yang dimiliki oleh address ini.");
  } else {
    console.log(`📊 Total Paten: ${patents.length}`);
    patents.forEach((patentId, index) => {
      console.log(`${index + 1}. Patent ID: ${patentId}`);
    });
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
    console.log(`📍 Contract Address: ${contractAddress}\n`);
    
    // Get total patents
    const totalPatents = await patent.getTotalPatents();
    console.log(`📊 Total Paten Terdaftar: ${totalPatents.toString()}\n`);
    
    while (true) {
      console.log("\n🔍 PILIH OPSI:");
      console.log("1. Lihat detail paten berdasarkan ID");
      console.log("2. Lihat semua paten milik address tertentu");
      console.log("3. Lihat semua paten yang terdaftar");
      console.log("4. Keluar");
      
      const choice = await askQuestion("\nMasukkan pilihan (1-4): ");
      
      switch(choice) {
        case '1':
          const patentId = await askQuestion("Masukkan Patent ID: ");
          try {
            const patentData = await patent.getPatent(patentId);
            displayPatentDetails(patentData, patentId);
            
            // Check if expired
            const isExpired = await patent.isPatentExpired(patentId);
            if (isExpired) {
              console.log("\n⚠️  PERINGATAN: Paten ini sudah EXPIRED!");
            }
          } catch (error) {
            console.log(`\n❌ Error: ${error.message}`);
          }
          break;
          
        case '2':
          const ownerAddress = await askQuestion("Masukkan owner address: ");
          try {
            const ownerPatents = await patent.getPatentsByOwner(ownerAddress);
            displayOwnerPatents(ownerPatents, ownerAddress);
            
            // Show details of each patent
            if (ownerPatents.length > 0) {
              const showDetails = await askQuestion("\nTampilkan detail semua paten? (y/n): ");
              if (showDetails.toLowerCase() === 'y' || showDetails.toLowerCase() === 'yes') {
                for (let i = 0; i < ownerPatents.length; i++) {
                  const patentData = await patent.getPatent(ownerPatents[i]);
                  displayPatentDetails(patentData, ownerPatents[i]);
                  
                  if (i < ownerPatents.length - 1) {
                    await askQuestion("\nTekan Enter untuk lanjut ke paten berikutnya...");
                  }
                }
              }
            }
          } catch (error) {
            console.log(`\n❌ Error: ${error.message}`);
          }
          break;
          
        case '3':
          console.log("\n📋 SEMUA PATEN TERDAFTAR:");
          console.log("=".repeat(50));
          
          for (let i = 1; i <= totalPatents; i++) {
            try {
              const patentData = await patent.getPatent(i);
              console.log(`\n${i}. ${patentData.title}`);
              console.log(`   👤 Owner: ${patentData.owner}`);
              console.log(`   👨‍🔬 Inventor: ${patentData.inventor}`);
              console.log(`   🏷️  Kategori: ${patentData.category}`);
              console.log(`   📅 Terdaftar: ${new Date(Number(patentData.timestamp) * 1000).toLocaleDateString()}`);
              console.log(`   ✅ Status: ${patentData.isActive ? 'Active' : 'Inactive'}`);
              console.log(`   🔗 IPFS: https://ipfs.io/ipfs/${patentData.ipfsHash}`);
            } catch (error) {
              console.log(`   ❌ Error loading patent ${i}: ${error.message}`);
            }
          }
          
          const viewDetail = await askQuestion("\nLihat detail paten tertentu? Masukkan ID (atau tekan Enter untuk skip): ");
          if (viewDetail.trim() !== "") {
            try {
              const patentData = await patent.getPatent(viewDetail);
              displayPatentDetails(patentData, viewDetail);
            } catch (error) {
              console.log(`\n❌ Error: ${error.message}`);
            }
          }
          break;
          
        case '4':
          console.log("\n👋 Terima kasih telah menggunakan Patent Data Viewer!");
          rl.close();
          return;
          
        default:
          console.log("\n❌ Pilihan tidak valid. Silakan pilih 1-4.");
          break;
      }
      
      await askQuestion("\nTekan Enter untuk kembali ke menu utama...");
    }
    
  } catch (error) {
    console.error("\n❌ Error occurred:");
    console.error(error.message);
    
    if (error.message.includes("network")) {
      console.log("\n💡 Tip: Pastikan Hardhat node sedang berjalan di localhost:8545.");
    } else if (error.message.includes("contract")) {
      console.log("\n💡 Tip: Pastikan contract sudah di-deploy dengan benar.");
    }
  } finally {
    rl.close();
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log("\n\n👋 Terima kasih telah menggunakan Patent Data Viewer!");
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

// Additional information about the smart contract capabilities
console.log("\n📚 INFORMASI SMART CONTRACT:");
console.log("✅ Data yang dapat diakses dari smart contract:");
console.log("   • Owner address (siapa yang mematenkan)");
console.log("   • Nama inventor (pembuat tanaman)");
console.log("   • Judul dan deskripsi paten");
console.log("   • Kategori paten");
console.log("   • IPFS hash (link ke foto/dokumen tanaman)");
console.log("   • Timestamp pendaftaran");
console.log("   • Tanggal expired");
console.log("   • Status aktif/tidak aktif");
console.log("\n🔗 Foto tanaman dapat dilihat melalui IPFS hash di browser!");