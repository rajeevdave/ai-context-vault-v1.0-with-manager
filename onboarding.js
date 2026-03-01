// Onboarding Wizard Logic
// AI Context Vault - Intelligent Setup Assistant

let currentStep = 1;
let selectedPlatform = null;
let ollamaCheckInterval = null;
let modelDownloadInterval = null;

// Detect user's OS automatically
function detectOS() {
  const userAgent = window.navigator.userAgent;
  const platform = window.navigator.platform;
  
  if (platform.indexOf('Win') !== -1) return 'windows';
  if (platform.indexOf('Mac') !== -1) return 'mac';
  if (platform.indexOf('Linux') !== -1) return 'linux';
  
  // Fallback detection
  if (userAgent.indexOf('Windows') !== -1) return 'windows';
  if (userAgent.indexOf('Mac') !== -1) return 'mac';
  if (userAgent.indexOf('Linux') !== -1) return 'linux';
  
  return 'windows'; // Default fallback
}

// Check if Ollama is installed and running
async function checkOllamaInstallation() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch('http://localhost:11434/api/tags', {
      method: 'GET',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      return {
        installed: true,
        running: true,
        models: data.models || []
      };
    }
    
    return { installed: false, running: false, models: [] };
  } catch (error) {
    console.log('Ollama check error:', error.message);
    return { installed: false, running: false, models: [] };
  }
}

// Check if specific model is installed
function hasModel(models, modelName) {
  return models.some(m => m.name && m.name.includes(modelName));
}

// Navigate to next step
function nextStep() {
  const steps = document.querySelectorAll('.step');
  steps[currentStep - 1].classList.remove('active');
  currentStep++;
  
  if (currentStep === 2) {
    // Auto-run system check
    performSystemCheck();
  }
  
  steps[currentStep - 1].classList.add('active');
}

// Navigate to specific step
function goToStep(stepNumber) {
  const steps = document.querySelectorAll('.step');
  steps[currentStep - 1].classList.remove('active');
  currentStep = stepNumber;
  steps[currentStep - 1].classList.add('active');
}

// Perform system check
async function performSystemCheck() {
  const statusBox = document.getElementById('system-status');
  
  // Check 1: Ollama installation
  statusBox.innerHTML = `
    <div class="status-item">
      <div class="status-icon"><div class="spinner"></div></div>
      <div class="status-text">
        <div class="status-label">Checking for Ollama...</div>
        <div class="status-detail">Detecting local installation</div>
      </div>
    </div>
  `;
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const ollamaStatus = await checkOllamaInstallation();
  
  if (ollamaStatus.running) {
    // Ollama is installed and running!
    statusBox.innerHTML = `
      <div class="status-item">
        <div class="status-icon">✅</div>
        <div class="status-text">
          <div class="status-label">Ollama is installed and running!</div>
          <div class="status-detail">Found at http://localhost:11434</div>
        </div>
      </div>
    `;
    
    // Check models
    const hasLlama = hasModel(ollamaStatus.models, 'llama3');
    const hasEmbed = hasModel(ollamaStatus.models, 'nomic-embed');
    
    statusBox.innerHTML += `
      <div class="status-item">
        <div class="status-icon">${hasLlama ? '✅' : '⏳'}</div>
        <div class="status-text">
          <div class="status-label">Llama 3 Model</div>
          <div class="status-detail">${hasLlama ? 'Installed' : 'Not installed'}</div>
        </div>
      </div>
      <div class="status-item">
        <div class="status-icon">${hasEmbed ? '✅' : '⏳'}</div>
        <div class="status-text">
          <div class="status-label">Embedding Model</div>
          <div class="status-detail">${hasEmbed ? 'Installed' : 'Not installed'}</div>
        </div>
      </div>
    `;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (hasLlama && hasEmbed) {
      // Everything ready!
      statusBox.innerHTML += `
        <div class="success-box" style="margin-top: 20px;">
          <strong>🎉 You're all set!</strong><br>
          Ollama is configured and models are ready.
        </div>
      `;
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      goToStep(6); // Skip to completion
    } else {
      // Need to download models
      statusBox.innerHTML += `
        <button class="btn btn-primary mt-20" id="btn-goto-models">
          Download Missing Models →
        </button>
      `;
      // Add event listener after DOM update
      setTimeout(() => {
        const btn = document.getElementById('btn-goto-models');
        if (btn) btn.addEventListener('click', () => goToStep(5));
      }, 0);
    }
  } else {
    // Ollama not installed
    statusBox.innerHTML = `
      <div class="status-item">
        <div class="status-icon">❌</div>
        <div class="status-text">
          <div class="status-label">Ollama is not installed</div>
          <div class="status-detail">Let's install it together (5 minutes)</div>
        </div>
      </div>
      <button class="btn btn-primary mt-20" id="btn-goto-install">
        Install Ollama →
      </button>
    `;
    // Add event listener after DOM update
    setTimeout(() => {
      const btn = document.getElementById('btn-goto-install');
      if (btn) btn.addEventListener('click', () => goToStep(3));
    }, 0);
  }
}

// Select platform
function selectPlatform(platform) {
  selectedPlatform = platform;
  
  // Update button states
  document.querySelectorAll('.platform-btn').forEach(btn => {
    if (btn.getAttribute('data-platform') === platform) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  });
  
  // Show download link
  const downloadLink = document.getElementById('download-link');
  const instructions = document.getElementById('install-instructions');
  
  const urls = {
    windows: 'https://ollama.ai/download/OllamaSetup.exe',
    mac: 'https://ollama.ai/download/Ollama-darwin.zip',
    linux: 'https://ollama.ai/install.sh'
  };
  
  downloadLink.href = urls[platform];
  instructions.classList.remove('hidden');
  
  // Show appropriate CORS command for step 4
  const windowsCmd = document.getElementById('cors-command-windows');
  const unixCmd = document.getElementById('cors-command-unix');
  
  if (platform === 'windows') {
    windowsCmd.classList.remove('hidden');
    unixCmd.classList.add('hidden');
  } else {
    windowsCmd.classList.add('hidden');
    unixCmd.classList.remove('hidden');
  }
}

// Verify Ollama installation
async function verifyOllamaInstalled() {
  const btn = document.getElementById('btn-verify-ollama');
  btn.disabled = true;
  btn.textContent = 'Checking...';
  
  const status = await checkOllamaInstallation();
  
  if (status.installed && status.running) {
    btn.textContent = '✓ Verified!';
    await new Promise(resolve => setTimeout(resolve, 1000));
    goToStep(5); // Go to model download
  } else {
    // Not running yet, go to configuration step
    btn.textContent = 'Not detected - Configure CORS';
    await new Promise(resolve => setTimeout(resolve, 1500));
    goToStep(4); // Go to CORS configuration
  }
}

// Recheck Ollama connection
async function recheckOllama() {
  const statusBox = document.getElementById('ollama-status');
  const btn = document.getElementById('btn-recheck-ollama');
  
  btn.disabled = true;
  btn.textContent = 'Checking...';
  
  statusBox.innerHTML = `
    <div class="status-item">
      <div class="status-icon"><div class="spinner"></div></div>
      <div class="status-text">
        <div class="status-label">Checking connection...</div>
        <div class="status-detail">Connecting to http://localhost:11434</div>
      </div>
    </div>
  `;
  
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const status = await checkOllamaInstallation();
  
  if (status.running) {
    statusBox.innerHTML = `
      <div class="status-item">
        <div class="status-icon">✅</div>
        <div class="status-text">
          <div class="status-label">Connected to Ollama!</div>
          <div class="status-detail">CORS configured successfully</div>
        </div>
      </div>
    `;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    goToStep(5); // Go to model download
  } else {
    statusBox.innerHTML = `
      <div class="status-item">
        <div class="status-icon">❌</div>
        <div class="status-text">
          <div class="status-label">Still not connected</div>
          <div class="status-detail">Make sure you ran the command and restarted terminal</div>
        </div>
      </div>
    `;
    
    btn.disabled = false;
    btn.textContent = '↻ Check Again';
  }
}

// Download models with progress tracking
async function downloadModels() {
  const btn = document.getElementById('btn-download-models');
  btn.disabled = true;
  btn.textContent = 'Downloading...';
  
  console.log('[Onboarding] Starting model downloads...');
  
  try {
    // Start downloading llama3
    console.log('[Onboarding] Downloading llama3...');
    updateModelStatus('model1', 'downloading', 'Starting download...', 0);
    await downloadModelWithTracking('llama3', 'model1');
    updateModelStatus('model1', 'complete', 'Downloaded ✓', 100);
    console.log('[Onboarding] llama3 complete');
    
    // Small delay between downloads
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Now download nomic-embed-text
    console.log('[Onboarding] Downloading nomic-embed-text...');
    updateModelStatus('model2', 'downloading', 'Starting download...', 0);
    await downloadModelWithTracking('nomic-embed-text', 'model2');
    updateModelStatus('model2', 'complete', 'Downloaded ✓', 100);
    console.log('[Onboarding] nomic-embed-text complete');
    
    // All done!
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('[Onboarding] All models downloaded, going to completion');
    goToStep(6); // Go to completion
  } catch (error) {
    console.error('[Onboarding] Model download error:', error);
    alert('Error downloading models. Please run these commands manually:\n\nollama pull llama3\nollama pull nomic-embed-text');
    // Still go to completion so user isn't stuck
    goToStep(6);
  }
}

// Download a model with simulated progress
async function downloadModelWithTracking(modelName, elementPrefix) {
  const icon = document.getElementById(`${elementPrefix}-icon`);
  const status = document.getElementById(`${elementPrefix}-status`);
  const progress = document.getElementById(`${elementPrefix}-progress`);
  
  // Trigger download via Ollama API
  try {
    const response = await fetch('http://localhost:11434/api/pull', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: modelName })
    });
    
    if (!response.ok) {
      throw new Error('Failed to start download');
    }
    
    // Stream the response to track progress
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const data = JSON.parse(line);
          
          if (data.status) {
            status.textContent = data.status;
          }
          
          if (data.completed && data.total) {
            const percent = (data.completed / data.total) * 100;
            progress.style.width = percent + '%';
          }
        } catch (e) {
          // Ignore JSON parse errors
        }
      }
    }
  } catch (error) {
    console.error('Download error:', error);
    throw error;
  }
}

// Update model status display
function updateModelStatus(modelId, state, statusText, progressPercent) {
  const icon = document.getElementById(`${modelId}-icon`);
  const status = document.getElementById(`${modelId}-status`);
  const progress = document.getElementById(`${modelId}-progress`);
  
  const icons = {
    waiting: '⏳',
    downloading: '<div class="spinner"></div>',
    complete: '✅',
    error: '❌'
  };
  
  if (icon) icon.innerHTML = icons[state] || '⏳';
  if (status) status.textContent = statusText;
  if (progress) {
    progress.style.width = progressPercent + '%';
    progress.style.transition = 'width 0.3s ease';
  }
  
  console.log(`[Onboarding] Model ${modelId}: ${state} - ${statusText} (${progressPercent}%)`);
}

// Copy command to clipboard
function copyCommand(command, buttonElement) {
  navigator.clipboard.writeText(command).then(() => {
    const originalText = buttonElement.textContent;
    buttonElement.textContent = 'Copied!';
    setTimeout(() => {
      buttonElement.textContent = originalText;
    }, 2000);
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy. Please copy manually: ' + command);
  });
}

// Skip setup
function skipSetup() {
  if (confirm('Are you sure? The extension will not work without Ollama.')) {
    window.close();
  }
}

// Close onboarding and open ChatGPT
function closeOnboarding() {
  // Open ChatGPT in a new tab
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.create) {
    chrome.tabs.create({ url: 'https://chat.openai.com' }).catch(() => {
      // If chrome.tabs fails, fallback to window.open
      window.open('https://chat.openai.com', '_blank');
    });
  } else {
    // Fallback if chrome.tabs not available
    window.open('https://chat.openai.com', '_blank');
  }
  
  // Close this tab (may not work due to browser restrictions)
  try {
    window.close();
  } catch (e) {
    // If close fails, just navigate away
    window.location.href = 'https://chat.openai.com';
  }
}

// Auto-detect platform on load
window.addEventListener('DOMContentLoaded', () => {
  const platform = detectOS();
  console.log('Detected platform:', platform);
  
  // Set up all event listeners
  setupEventListeners();
});

/**
 * Setup all event listeners (CSP compliant)
 */
function setupEventListeners() {
  // Step 1: Get Started button
  const btnGetStarted = document.getElementById('btn-get-started');
  if (btnGetStarted) {
    btnGetStarted.addEventListener('click', nextStep);
  }
  
  // Step 3: Platform selection buttons
  document.querySelectorAll('.platform-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const platform = this.getAttribute('data-platform');
      selectPlatform(platform);
    });
  });
  
  // Step 3: Verify Ollama button
  const btnVerify = document.getElementById('btn-verify-ollama');
  if (btnVerify) {
    btnVerify.addEventListener('click', verifyOllamaInstalled);
  }
  
  // Step 3: Skip button
  const btnSkip = document.getElementById('btn-skip-setup');
  if (btnSkip) {
    btnSkip.addEventListener('click', skipSetup);
  }
  
  // Step 4: Recheck Ollama button
  const btnRecheck = document.getElementById('btn-recheck-ollama');
  if (btnRecheck) {
    btnRecheck.addEventListener('click', recheckOllama);
  }
  
  // Step 5: Download models button
  const btnDownload = document.getElementById('btn-download-models');
  if (btnDownload) {
    btnDownload.addEventListener('click', downloadModels);
  }
  
  // Step 6: Close onboarding button
  const btnClose = document.getElementById('btn-close-onboarding');
  if (btnClose) {
    btnClose.addEventListener('click', closeOnboarding);
  }
  
  // Copy buttons (dynamic, use delegation)
  document.addEventListener('click', function(e) {
    if (e.target.classList.contains('copy-btn')) {
      const command = e.target.getAttribute('data-command');
      copyCommand(command, e.target);
    }
  });
}
