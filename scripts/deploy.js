async function main() {
    console.log("Deploying Counter contract...");
    
    // Get the ContractFactory and Signers here.
    const Counter = await ethers.getContractFactory("Counter");
    const [deployer] = await ethers.getSigners();
    
    console.log("Deploying contracts with the account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());
    
    // Deploy the contract
    const counter = await Counter.deploy();
    await counter.deployed();
    
    console.log("Counter contract deployed to:", counter.address);
    console.log("Transaction hash:", counter.deployTransaction.hash);
    
    // Verify the deployment
    const currentCount = await counter.count();
    console.log("Initial count:", currentCount.toString());
    
    // Save deployment info
    const deploymentInfo = {
        contractAddress: counter.address,
        transactionHash: counter.deployTransaction.hash,
        deployer: deployer.address,
        network: "localhost",
        timestamp: new Date().toISOString()
    };
    
    console.log("\n=== DEPLOYMENT INFO ===");
    console.log(JSON.stringify(deploymentInfo, null, 2));
    console.log("========================\n");
    
    console.log("\n🎉 Deployment completed successfully!");
    console.log("📝 Please update the CONTRACT_ADDRESS in blockchain.js with:", counter.address);
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });