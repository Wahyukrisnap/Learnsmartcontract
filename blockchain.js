// Blockchain Integration for Patent Registration
// Smart Contract Integration with Counter.sol

class BlockchainManager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.contract = null;
        this.isConnected = false;
        
        // Contract details (update these with your deployed contract)
        this.contractAddress = '0x663F3ad617193148711d28f5334eE4Ed07016602'; // Deployed contract address
        this.contractABI = [
            {
                "inputs": [],
                "name": "count",
                "outputs": [{
                    "internalType": "uint256",
                    "name": "",
                    "type": "uint256"
                }],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [],
                "name": "increment",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            },
            {
                "inputs": [{
                    "internalType": "uint256",
                    "name": "_count",
                    "type": "uint256"
                }],
                "name": "setCount",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            }
        ];
        
        this.init();
    }
    
    async init() {
        // Check if MetaMask is installed
        if (typeof window.ethereum !== 'undefined') {
            console.log('MetaMask detected!');
            this.setupEventListeners();
        } else {
            console.log('MetaMask not detected');
            this.showInstallMetaMaskMessage();
        }
    }
    
    setupEventListeners() {
        // Listen for account changes
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length === 0) {
                    this.disconnect();
                } else {
                    this.updateWalletInfo(accounts[0]);
                }
            });
            
            window.ethereum.on('chainChanged', (chainId) => {
                window.location.reload();
            });
        }
    }
    
    async connectWallet() {
        try {
            if (typeof window.ethereum === 'undefined') {
                throw new Error('MetaMask tidak terdeteksi. Silakan install MetaMask terlebih dahulu.');
            }
            
            // Request account access
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });
            
            if (accounts.length === 0) {
                throw new Error('Tidak ada akun yang dipilih');
            }
            
            // Create provider and signer
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            
            // Get network info
            const network = await this.provider.getNetwork();
            
            // Check if we're on localhost network
            if (network.chainId !== 31337) {
                const switchToLocalhost = confirm(
                    'Aplikasi ini dikonfigurasi untuk jaringan localhost (Hardhat). ' +
                    'Apakah Anda ingin beralih ke jaringan localhost?'
                );
                
                if (switchToLocalhost) {
                    await this.switchToLocalhost();
                }
            }
            
            // Initialize contract
            this.contract = new ethers.Contract(
                this.contractAddress,
                this.contractABI,
                this.signer
            );
            
            this.isConnected = true;
            this.updateWalletInfo(accounts[0]);
            
            console.log('Wallet connected successfully!');
            return true;
            
        } catch (error) {
            console.error('Error connecting wallet:', error);
            this.showError('Gagal menghubungkan wallet: ' + error.message);
            return false;
        }
    }
    
    async switchToLocalhost() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: '0x7a69' }], // 31337 in hex
            });
        } catch (switchError) {
            // This error code indicates that the chain has not been added to MetaMask
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: '0x7a69',
                            chainName: 'Hardhat Local',
                            nativeCurrency: {
                                name: 'ETH',
                                symbol: 'ETH',
                                decimals: 18
                            },
                            rpcUrls: ['http://127.0.0.1:8545'],
                            blockExplorerUrls: null
                        }]
                    });
                } catch (addError) {
                    console.error('Error adding localhost network:', addError);
                }
            }
        }
    }
    
    async updateWalletInfo(address) {
        try {
            const walletStatus = document.getElementById('walletStatus');
            const walletAddress = document.getElementById('walletAddress');
            const networkInfo = document.getElementById('networkInfo');
            const connectButton = document.getElementById('connectWallet');
            
            if (walletStatus && walletAddress && networkInfo) {
                walletStatus.style.display = 'block';
                walletAddress.textContent = `Alamat: ${address}`;
                
                if (this.provider) {
                    const network = await this.provider.getNetwork();
                    const balance = await this.provider.getBalance(address);
                    
                    networkInfo.innerHTML = `
                        <strong>Jaringan:</strong> ${network.name} (Chain ID: ${network.chainId})<br>
                        <strong>Saldo:</strong> ${ethers.utils.formatEther(balance)} ETH
                    `;
                }
                
                connectButton.textContent = 'Wallet Terhubung';
                connectButton.disabled = true;
            }
        } catch (error) {
            console.error('Error updating wallet info:', error);
        }
    }
    
    disconnect() {
        this.provider = null;
        this.signer = null;
        this.contract = null;
        this.isConnected = false;
        
        const walletStatus = document.getElementById('walletStatus');
        const connectButton = document.getElementById('connectWallet');
        
        if (walletStatus) walletStatus.style.display = 'none';
        if (connectButton) {
            connectButton.textContent = 'Hubungkan Wallet';
            connectButton.disabled = false;
        }
    }
    
    async registerPatentOnBlockchain(patentData) {
        try {
            if (!this.isConnected || !this.contract) {
                throw new Error('Wallet belum terhubung atau contract tidak tersedia');
            }
            
            // For demonstration, we'll increment the counter for each patent registration
            // In a real implementation, you would store patent data hash or reference
            console.log('Registering patent on blockchain:', patentData);
            
            // Show loading state
            this.showTransactionPending();
            
            // Call increment function on the smart contract
            const tx = await this.contract.increment();
            console.log('Transaction sent:', tx.hash);
            
            // Wait for transaction confirmation
            const receipt = await tx.wait();
            console.log('Transaction confirmed:', receipt);
            
            // Get the new counter value
            const newCount = await this.contract.count();
            
            // Store blockchain transaction info
            const blockchainData = {
                success: true,
                status: 'Confirmed',
                transactionHash: tx.hash,
                blockNumber: receipt.blockNumber,
                patentId: newCount.toString(),
                timestamp: new Date().toISOString(),
                gasUsed: receipt.gasUsed.toString()
            };
            
            // Update localStorage with blockchain info
            if (patentData.referenceNumber) {
                const existingData = JSON.parse(localStorage.getItem(patentData.referenceNumber) || '{}');
                existingData.blockchain = blockchainData;
                localStorage.setItem(patentData.referenceNumber, JSON.stringify(existingData));
            }
            
            this.hideTransactionPending();
            
            return {
                success: true,
                blockchainData: blockchainData,
                message: `Patent berhasil didaftarkan di blockchain! Patent ID: ${newCount.toString()}`
            };
            
        } catch (error) {
            console.error('Error registering patent on blockchain:', error);
            this.hideTransactionPending();
            
            return {
                success: false,
                error: error.message,
                message: 'Gagal mendaftarkan patent di blockchain: ' + error.message
            };
        }
    }
    
    async getPatentCount() {
        try {
            if (!this.contract) {
                throw new Error('Contract tidak tersedia');
            }
            
            const count = await this.contract.count();
            return count.toString();
        } catch (error) {
            console.error('Error getting patent count:', error);
            return '0';
        }
    }
    
    showTransactionPending() {
        // Create or show loading overlay
        let overlay = document.getElementById('transactionOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'transactionOverlay';
            overlay.innerHTML = `
                <div class="transaction-modal">
                    <div class="transaction-content">
                        <div class="spinner"></div>
                        <h3>Memproses Transaksi Blockchain</h3>
                        <p>Mohon tunggu, transaksi sedang diproses...</p>
                        <p><small>Jangan tutup halaman ini</small></p>
                    </div>
                </div>
            `;
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
            `;
            document.body.appendChild(overlay);
        }
        overlay.style.display = 'flex';
    }
    
    hideTransactionPending() {
        const overlay = document.getElementById('transactionOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }
    
    showError(message) {
        alert('Error: ' + message);
    }
    
    showInstallMetaMaskMessage() {
        const walletSection = document.querySelector('.wallet-section');
        if (walletSection) {
            walletSection.innerHTML = `
                <h2>🔗 Koneksi Blockchain</h2>
                <div class="wallet-info">
                    <p>⚠️ MetaMask tidak terdeteksi</p>
                    <p>Untuk menggunakan fitur blockchain, silakan install MetaMask terlebih dahulu.</p>
                    <a href="https://metamask.io/download/" target="_blank" class="btn-primary">
                        Download MetaMask
                    </a>
                </div>
            `;
        }
    }
}

// Initialize blockchain manager when DOM is loaded
let blockchainManager;

document.addEventListener('DOMContentLoaded', function() {
    blockchainManager = new BlockchainManager();
    
    // Setup connect wallet button
    const connectButton = document.getElementById('connectWallet');
    if (connectButton) {
        connectButton.addEventListener('click', async () => {
            await blockchainManager.connectWallet();
        });
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BlockchainManager;
}