// Form handling and validation
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('patentForm');
    const submitBtn = form.querySelector('.btn-primary');
    
    // Make blockchainManager globally accessible
    if (typeof blockchainManager !== 'undefined') {
        window.blockchainManager = blockchainManager;
    }
    
    // Auto-generate code identifikasi
    const varietasInput = document.getElementById('varietas');
    const codeInput = document.getElementById('codeIdentifikasi');
    
    varietasInput.addEventListener('input', function() {
        if (this.value) {
            const currentYear = new Date().getFullYear();
            const varietasCode = this.value.replace(/\s+/g, '').substring(0, 3).toUpperCase();
            const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
            codeInput.value = `AGL-${varietasCode}-${currentYear}-${randomNum}`;
        }
    });
    
    // Form validation
    function validateForm() {
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        
        requiredFields.forEach(field => {
            const errorMsg = field.parentNode.querySelector('.error-message');
            
            if (!field.value.trim()) {
                showError(field, 'Field ini wajib diisi');
                isValid = false;
            } else {
                clearError(field);
                
                // Specific validations
                if (field.type === 'email' && !isValidEmail(field.value)) {
                    showError(field, 'Format email tidak valid');
                    isValid = false;
                }
                
                if (field.type === 'tel' && !isValidPhone(field.value)) {
                    showError(field, 'Format nomor telepon tidak valid');
                    isValid = false;
                }
                
                if (field.name === 'nomorIdentitas' && !isValidID(field.value)) {
                    showError(field, 'Nomor identitas harus 16 digit untuk KTP');
                    isValid = false;
                }
            }
        });
        
        return isValid;
    }
    
    function showError(field, message) {
        field.classList.add('error');
        let errorMsg = field.parentNode.querySelector('.error-message');
        
        if (!errorMsg) {
            errorMsg = document.createElement('div');
            errorMsg.className = 'error-message';
            field.parentNode.appendChild(errorMsg);
        }
        
        errorMsg.textContent = message;
        errorMsg.classList.add('show');
    }
    
    function clearError(field) {
        field.classList.remove('error');
        const errorMsg = field.parentNode.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.classList.remove('show');
        }
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function isValidPhone(phone) {
        const phoneRegex = /^[\+]?[0-9]{10,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }
    
    function isValidID(id) {
        return /^\d{16}$/.test(id) || /^[A-Z]\d{8}$/.test(id); // KTP or Passport format
    }
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required')) {
                validateField(this);
            }
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
        });
    });
    
    function validateField(field) {
        if (!field.value.trim()) {
            showError(field, 'Field ini wajib diisi');
            return false;
        } else {
            clearError(field);
            
            if (field.type === 'email' && !isValidEmail(field.value)) {
                showError(field, 'Format email tidak valid');
                return false;
            }
            
            if (field.type === 'tel' && !isValidPhone(field.value)) {
                showError(field, 'Format nomor telepon tidak valid');
                return false;
            }
            
            if (field.name === 'nomorIdentitas' && !isValidID(field.value)) {
                showError(field, 'Nomor identitas harus 16 digit untuk KTP');
                return false;
            }
            
            return true;
        }
    }
    
    // File upload handling
    const fileInputs = form.querySelectorAll('input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            const files = this.files;
            const maxSize = 5 * 1024 * 1024; // 5MB
            
            for (let file of files) {
                if (file.size > maxSize) {
                    alert(`File ${file.name} terlalu besar. Maksimal 5MB per file.`);
                    this.value = '';
                    return;
                }
            }
            
            if (this.name === 'gambar' && files.length > 5) {
                alert('Maksimal 5 foto yang dapat diupload.');
                this.value = '';
                return;
            }
            
            // Show file names
            showSelectedFiles(this);
        });
    });
    
    function showSelectedFiles(input) {
        const files = input.files;
        let fileList = input.parentNode.querySelector('.file-list');
        
        if (!fileList) {
            fileList = document.createElement('div');
            fileList.className = 'file-list';
            input.parentNode.appendChild(fileList);
        }
        
        fileList.innerHTML = '';
        
        for (let file of files) {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <span>📎 ${file.name}</span>
                <small>(${(file.size / 1024 / 1024).toFixed(2)} MB)</small>
            `;
            fileList.appendChild(fileItem);
        }
    }
    
    // Form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Memproses...';
            
            try {
                // Collect form data
                const formData = collectFormData();
                
                // Check if blockchain is connected
                if (window.blockchainManager && window.blockchainManager.isConnected) {
                    submitBtn.textContent = 'Mendaftarkan ke Blockchain...';
                    
                    // Register on blockchain
                    const blockchainResult = await window.blockchainManager.registerPatentOnBlockchain(formData);
                    
                    if (blockchainResult.success) {
                        // Add blockchain data to form data
                        formData.blockchain = blockchainResult.blockchainData;
                        formData.blockchainRegistered = true;
                        
                        // Show success message
                        alert(blockchainResult.message);
                    } else {
                        // Blockchain registration failed, but continue with local storage
                        formData.blockchainRegistered = false;
                        formData.blockchainError = blockchainResult.error;
                        
                        const continueWithoutBlockchain = confirm(
                            'Pendaftaran blockchain gagal: ' + blockchainResult.message + 
                            '\n\nApakah Anda ingin melanjutkan dengan penyimpanan lokal saja?'
                        );
                        
                        if (!continueWithoutBlockchain) {
                            submitBtn.disabled = false;
                            submitBtn.textContent = 'Daftar Hak Paten';
                            return;
                        }
                    }
                } else {
                    // No blockchain connection, save locally only
                    formData.blockchainRegistered = false;
                    formData.blockchainError = 'Wallet tidak terhubung';
                }
                
                submitBtn.textContent = 'Menyimpan Data...';
                
                // Save to localStorage
                saveToDatabase(formData);
                
                // Simulate processing time
                setTimeout(() => {
                    // Redirect to confirmation page
                    window.location.href = `confirmation.html?ref=${formData.referenceNumber}`;
                }, 1000);
                
            } catch (error) {
                console.error('Error during form submission:', error);
                alert('Terjadi kesalahan: ' + error.message);
                submitBtn.disabled = false;
                submitBtn.textContent = 'Daftar Hak Paten';
            }
        } else {
            // Scroll to first error
            const firstError = form.querySelector('.error');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    });
    
    // Collect all form data
    function collectFormData() {
        const formData = new FormData(form);
        const data = {
            referenceNumber: generateReferenceNumber(),
            submissionDate: new Date().toISOString(),
            status: 'Pending Review',
            pemohon: {
                nama: formData.get('nama'),
                nomorIdentitas: formData.get('nomorIdentitas'),
                alamat: formData.get('alamat'),
                noTelpon: formData.get('noTelpon'),
                email: formData.get('gmail'),
                typePemohon: formData.get('typePemohon')
            },
            tanaman: {
                namaTanaman: formData.get('namaTanaman'),
                varietas: formData.get('varietas'),
                codeIdentifikasi: formData.get('codeIdentifikasi'),
                deskripsi: formData.get('deskripsi'),
                gambarCount: document.getElementById('gambar').files.length
            },
            penemuan: {
                lokasiPenemuan: formData.get('lokasiPenemuan'),
                tanggalPenemuan: formData.get('tanggalPenemuan'),
                metodePengembangan: formData.get('metodePengembangan'),
                keunggulanTanaman: formData.get('keunggulanTanaman')
            },
            kepemilikan: {
                hakKepemilikan: formData.get('hakKepemilikan'),
                nomorDokumen: formData.get('nomorDokumen'),
                dokumenCount: document.getElementById('dokumenPendukung').files.length
            }
        };
        
        return data;
    }
    
    // Save data to localStorage (simulating database)
    function saveToDatabase(data) {
        let applications = JSON.parse(localStorage.getItem('patentApplications')) || [];
        applications.push(data);
        localStorage.setItem('patentApplications', JSON.stringify(applications));
        
        // Also save current application for confirmation page
        localStorage.setItem('currentApplication', JSON.stringify(data));
        
        console.log('Data saved to database:', data);
    }
    
    function showSuccessMessage() {
        let successMsg = document.querySelector('.success-message');
        
        if (!successMsg) {
            successMsg = document.createElement('div');
            successMsg.className = 'success-message';
            successMsg.innerHTML = `
                <h3>✅ Pendaftaran Berhasil!</h3>
                <p>Terima kasih! Pendaftaran hak paten tanaman Aglonema Anda telah berhasil disubmit.</p>
                <p><strong>Nomor Referensi:</strong> ${generateReferenceNumber()}</p>
                <p>Tim kami akan meninjau aplikasi Anda dalam 7-14 hari kerja.</p>
            `;
            form.insertBefore(successMsg, form.firstChild);
        }
        
        successMsg.classList.add('show');
        successMsg.scrollIntoView({ behavior: 'smooth' });
    }
    
    function generateReferenceNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        return `AGL-${year}${month}${day}-${random}`;
    }
    
    // Progress indicator
    function updateProgress() {
        const requiredFields = form.querySelectorAll('[required]');
        const filledFields = Array.from(requiredFields).filter(field => field.value.trim());
        const progress = (filledFields.length / requiredFields.length) * 100;
        
        let progressBar = document.querySelector('.progress-bar');
        if (!progressBar) {
            const progressContainer = document.createElement('div');
            progressContainer.className = 'progress-container';
            progressContainer.innerHTML = `
                <div class="progress-label">Progress Pengisian: <span class="progress-text">0%</span></div>
                <div class="progress-bar-bg">
                    <div class="progress-bar" style="width: 0%"></div>
                </div>
            `;
            form.insertBefore(progressContainer, form.firstChild);
            progressBar = progressContainer.querySelector('.progress-bar');
        }
        
        progressBar.style.width = progress + '%';
        document.querySelector('.progress-text').textContent = Math.round(progress) + '%';
    }
    
    // Update progress on input
    inputs.forEach(input => {
        input.addEventListener('input', updateProgress);
        input.addEventListener('change', updateProgress);
    });
    
    // Initial progress update
    updateProgress();
});

// Reset form function
function resetForm() {
    if (confirm('Apakah Anda yakin ingin mereset semua data? Semua informasi yang telah diisi akan hilang.')) {
        document.getElementById('patentForm').reset();
        
        // Clear all errors
        const errors = document.querySelectorAll('.error');
        errors.forEach(error => error.classList.remove('error'));
        
        const errorMessages = document.querySelectorAll('.error-message.show');
        errorMessages.forEach(msg => msg.classList.remove('show'));
        
        // Clear file lists
        const fileLists = document.querySelectorAll('.file-list');
        fileLists.forEach(list => list.remove());
        
        // Hide success message
        const successMsg = document.querySelector('.success-message.show');
        if (successMsg) {
            successMsg.classList.remove('show');
        }
        
        // Reset progress
        const progressBar = document.querySelector('.progress-bar');
        if (progressBar) {
            progressBar.style.width = '0%';
            document.querySelector('.progress-text').textContent = '0%';
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Print form data (for testing)
function printFormData() {
    const form = document.getElementById('patentForm');
    const formData = new FormData(form);
    
    console.log('=== DATA FORM PENDAFTARAN PATEN ===');
    for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
            console.log(`${key}: ${value.name} (${value.size} bytes)`);
        } else {
            console.log(`${key}: ${value}`);
        }
    }
}