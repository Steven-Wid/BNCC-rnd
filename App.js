const API_URL = 'http://localhost:5000/api/feedback';
let currentSection = 1;
const totalSections = 3;

// Project Info Modal Functions
function toggleProjectInfo() {
    const modal = document.getElementById('projectInfoModal');
    modal.classList.toggle('active');
}

function openAPIDocs() {
    window.open('http://localhost:5000/api/feedback', '_blank');
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('projectInfoModal');
    if (event.target === modal) {
        modal.classList.remove('active');
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('projectInfoModal');
        modal.classList.remove('active');
    }
});

// Form Navigation Functions
function updateProgress() {
    const progress = ((currentSection - 1) / (totalSections - 1)) * 100;
    document.querySelector('.progress-fill').style.width = progress + '%';

    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.remove('active', 'completed');
        if (index + 1 < currentSection) step.classList.add('completed');
        if (index + 1 === currentSection) step.classList.add('active');
    });
}

function showSection(num) {
    document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
    document.querySelector(`[data-section="${num}"]`).classList.add('active');
    currentSection = num;
    updateProgress();
}

function nextSection() {
    if (validateCurrentSection()) {
        if (currentSection < totalSections) {
            showSection(currentSection + 1);
        }
    }
}

function prevSection() {
    if (currentSection > 1) {
        showSection(currentSection - 1);
    }
}

function validateCurrentSection() {
    const currentSectionEl = document.querySelector(`[data-section="${currentSection}"]`);
    const requiredInputs = currentSectionEl.querySelectorAll('[required]');
    
    for (let input of requiredInputs) {
        if (!input.value.trim()) {
            alert(`Please fill in the ${input.name} field`);
            input.focus();
            return false;
        }
        
        if (input.type === 'email' && !isValidEmail(input.value)) {
            alert('Please enter a valid email address');
            input.focus();
            return false;
        }
    }
    
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Confetti Animation
function createConfetti() {
    const colors = ['#13356d', '#1e4a8f', '#2a5faa', '#10b981', '#f59e0b', '#3b7dd8'];
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 3000);
    }
}

function resetForm() {
    document.getElementById('feedbackForm').reset();
    document.querySelector('.success-state').style.display = 'none';
    showSection(1);
}

function showSuccess() {
    document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
    document.querySelector('.success-state').style.display = 'block';
    document.querySelector('.progress-fill').style.width = '100%';
    createConfetti();
}

// Form Submission
document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateCurrentSection()) {
        return;
    }

    const form = e.target;
    const formData = new FormData(form);
    
    const data = {};
    formData.forEach((value, key) => (data[key] = value));

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            showSuccess();
        } else {
            const errorData = await response.json();
            alert('❌ Failed to submit feedback: ' + (errorData.message || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Network error. Please check if the server is running.');
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateProgress();
    
    // Add input validation
    document.querySelectorAll('input, select, textarea').forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') && !this.value.trim()) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '';
            }
        });
    });
});