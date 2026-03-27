document.addEventListener('DOMContentLoaded', () => {
  const emailForm = document.getElementById('email-form');
  const emailInput = document.getElementById('email-input');
  
  const stepEmail = document.getElementById('email-step');
  const stepVote = document.getElementById('vote-step');
  const stepSuccess = document.getElementById('success-step');
  
  const optionCards = document.querySelectorAll('.option-card');
  const userDisplay = document.getElementById('user-display');
  const resetBtn = document.getElementById('reset-btn');

  let userEmail = '';

  // Function to show a temporary error message
  function showError(message) {
    const existingError = document.querySelector('.error-msg');
    if (existingError) existingError.remove();
    
    const errorEl = document.createElement('div');
    errorEl.className = 'error-msg';
    errorEl.style.color = '#ef4444';
    errorEl.style.fontSize = '14px';
    errorEl.style.marginTop = '8px';
    errorEl.style.fontWeight = '600';
    errorEl.textContent = message;
    
    emailForm.appendChild(errorEl);
    
    emailInput.style.animation = 'shake 0.4s ease';
    emailInput.style.borderColor = '#ef4444';
    setTimeout(() => {
      emailInput.style.animation = '';
      emailInput.style.borderColor = 'var(--panel-border)';
    }, 400);
  }

  emailForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    if (email) {
      userEmail = email;
      userDisplay.textContent = email;
      
      const existingError = document.querySelector('.error-msg');
      if (existingError) existingError.remove();

      goToStep(stepEmail, stepVote);
    }
  });

  // Handle voting
  optionCards.forEach(card => {
    card.addEventListener('click', async () => {
      const voteValue = card.getAttribute('data-value');
      
      try {
        const API_URL = import.meta.env.VITE_API_URL || '';
        const res = await fetch(API_URL + '/api/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail, vote: voteValue })
        });
        const data = await res.json();
        
        if (!res.ok) {
          // If error occurs (mail invalid, or already voted), we go back and show error
          goToStep(stepVote, stepEmail);
          showError(data.error || 'Erreur inconnue');
          return;
        }

        // Give visual feedback before transitioning
        card.style.background = 'rgba(16, 185, 129, 0.2)';
        card.style.borderColor = 'var(--success)';
        
        setTimeout(() => {
          goToStep(stepVote, stepSuccess);
          setTimeout(() => {
            card.style.background = '';
            card.style.borderColor = '';
          }, 500);
        }, 300);
        
      } catch (err) {
        alert('Erreur réseau. Impossible de voter.');
      }
    });
  });

  resetBtn.addEventListener('click', () => {
    emailInput.value = '';
    userEmail = '';
    goToStep(stepSuccess, stepEmail);
  });

  function goToStep(currentStep, nextStep) {
    currentStep.classList.remove('active');
    setTimeout(() => {
      nextStep.classList.add('active');
    }, 300);
  }
});

const style = document.createElement('style');
style.textContent = `
@keyframes shake {
  0% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  50% { transform: translateX(5px); }
  75% { transform: translateX(-5px); }
  100% { transform: translateX(0); }
}
`;
document.head.appendChild(style);
