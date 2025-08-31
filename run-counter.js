// Script sederhana untuk menjalankan Counter contract
// Jalankan dengan: node run-counter.js

const { execSync } = require('child_process');

console.log('🚀 Starting Counter Contract Demo...');
console.log('=' .repeat(50));

try {
  // Compile contracts
  console.log('📦 Compiling contracts...');
  execSync('npx hardhat compile', { stdio: 'inherit' });
  
  // Deploy and interact
  console.log('\n🔄 Deploying and interacting with contract...');
  execSync('npx hardhat run scripts/deploy-and-interact.ts', { stdio: 'inherit' });
  
  console.log('\n✅ Demo completed successfully!');
} catch (error) {
  console.error('❌ Error running demo:', error.message);
  process.exit(1);
}