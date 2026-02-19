/**
 * Popup Script
 * Handles UI interactions and communication with background/content scripts
 */

// Configuration
const CONFIG = {
  OLLAMA_URL: 'http://localhost:11434/api/tags',
  TOP_K_RESULTS: 5,
  MIN_SIMILARITY: 0.3
};

// UI Elements
const elements = {
  saveBtn: document.getElementById('saveBtn'),
  restoreBtn: document.getElementById('restoreBtn'),
  clearBtn: document.getElementById('clearBtn'),
  manageBtn: document.getElementById('manageBtn'),
  queryInput: document.getElementById('queryInput'),
  statusMessage: document.getElementById('statusMessage'),
  loading: document.getElementById('loading'),
  memoryCount: document.getElementById('memoryCount'),
  topicCount: document.getElementById('topicCount'),
  topTags: document.getElementById('topTags'),
  ollamaStatusDot: document.getElementById('ollamaStatusDot'),
  ollamaStatusText: document.getElementById('ollamaStatusText'),
  processingStatus: document.getElementById('processingStatus'),
  processingText: document.getElementById('processingText')
};

/**
 * Show status message
 */
function showStatus(message, type = 'info') {
  elements.statusMessage.textContent = message;
  elements.statusMessage.className = `status ${type} show`;
  
  setTimeout(() => {
    elements.statusMessage.classList.remove('show');
  }, 5000);
}

/**
 * Show/hide loading indicator
 */
function setLoading(isLoading) {
  if (isLoading) {
    elements.loading.classList.add('show');
    elements.saveBtn.disabled = true;
    elements.restoreBtn.disabled = true;
    elements.clearBtn.disabled = true;
  } else {
    elements.loading.classList.remove('show');
    elements.saveBtn.disabled = false;
    elements.restoreBtn.disabled = false;
    elements.clearBtn.disabled = false;
  }
}

/**
 * Check if background processing is active
 */
async function checkProcessingStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_PROCESSING_STATUS' });
    
    if (response && response.isProcessing) {
      // Show processing indicator
      elements.processingStatus.style.display = 'flex';
      elements.processingText.textContent = response.statusText || 'Processing conversation in background...';
      
      // Disable save button
      elements.saveBtn.disabled = true;
      elements.saveBtn.textContent = '⏳ Processing...';
    } else {
      // Hide processing indicator
      elements.processingStatus.style.display = 'none';
      
      // Enable save button
      elements.saveBtn.disabled = false;
      elements.saveBtn.textContent = '💾 Save Current Chat';
    }
  } catch (error) {
    console.error('Error checking processing status:', error);
  }
}

/**
 * Check Ollama connection
 */
async function checkOllamaStatus() {
  try {
    const response = await fetch(CONFIG.OLLAMA_URL);
    
    if (response.ok) {
      elements.ollamaStatusDot.classList.add('connected');
      elements.ollamaStatusText.textContent = 'Ollama Connected';
      return true;
    } else {
      throw new Error('Ollama not responding');
    }
  } catch (error) {
    elements.ollamaStatusDot.classList.remove('connected');
    elements.ollamaStatusText.textContent = 'Ollama Not Connected';
    return false;
  }
}

/**
 * Load and display stats
 */
async function loadStats() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
    
    if (response.success && response.stats) {
      const stats = response.stats;
      
      // Update counts
      elements.memoryCount.textContent = stats.totalMemories || 0;
      elements.topicCount.textContent = stats.topTags?.length || 0;
      
      // Display top tags
      elements.topTags.innerHTML = '';
      if (stats.topTags && stats.topTags.length > 0) {
        stats.topTags.slice(0, 5).forEach(({ tag, count }) => {
          const tagEl = document.createElement('div');
          tagEl.className = 'tag';
          tagEl.textContent = `${tag} (${count})`;
          elements.topTags.appendChild(tagEl);
        });
      } else {
        elements.topTags.innerHTML = '<span style="font-size: 12px; color: #9ca3af;">No tags yet</span>';
      }
    }
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

/**
 * Save current conversation
 */
async function saveCurrentConversation() {
  try {
    // Check if already processing
    const statusCheck = await chrome.runtime.sendMessage({ type: 'GET_PROCESSING_STATUS' });
    if (statusCheck && statusCheck.isProcessing) {
      showStatus('⏳ Already processing a conversation. Please wait...', 'info');
      return;
    }

    setLoading(true);
    showStatus('Saving current conversation...', 'info');

    // Check Ollama first
    const ollamaOk = await checkOllamaStatus();
    if (!ollamaOk) {
      showStatus('❌ Ollama is not running. Please start Ollama first.', 'error');
      setLoading(false);
      return;
    }

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url || (!tab.url.includes('chat.openai.com') && !tab.url.includes('chatgpt.com'))) {
      showStatus('❌ Please navigate to ChatGPT or Claude first', 'error');
      setLoading(false);
      return;
    }

    // Send message to content script to force save
    console.log('[Popup] Sending FORCE_SAVE to tab:', tab.id);
    
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { 
        type: 'FORCE_SAVE' 
      });

      console.log('[Popup] FORCE_SAVE response:', response);

      if (response && response.success) {
        showStatus('✅ Processing started! Check back in 2-3 minutes.', 'success');
        
        // Start polling for completion
        const checkInterval = setInterval(async () => {
          const status = await chrome.runtime.sendMessage({ type: 'GET_PROCESSING_STATUS' });
          if (status && !status.isProcessing) {
            clearInterval(checkInterval);
            showStatus('✅ Conversation saved successfully!', 'success');
            await loadStats();
          }
        }, 5000); // Check every 5 seconds
        
        // Stop checking after 5 minutes
        setTimeout(() => clearInterval(checkInterval), 300000);
      } else {
        showStatus('❌ Failed to save conversation', 'error');
      }
    } catch (error) {
      console.error('[Popup] Error sending FORCE_SAVE:', error);
      
      if (error.message && error.message.includes('Receiving end does not exist')) {
        showStatus('❌ Content script not loaded. Please refresh the page and try again.', 'error');
      } else {
        showStatus(`❌ Error: ${error.message}`, 'error');
      }
    }
  } catch (error) {
    console.error('Error saving conversation:', error);
    showStatus(`❌ Error: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
}

/**
 * Restore context from memory
 */
async function restoreContext() {
  try {
    const query = elements.queryInput.value.trim();
    
    if (!query) {
      showStatus('❌ Please enter a search query', 'error');
      elements.queryInput.focus();
      return;
    }

    setLoading(true);
    showStatus('Searching memory...', 'info');

    // Check Ollama first
    const ollamaOk = await checkOllamaStatus();
    if (!ollamaOk) {
      showStatus('❌ Ollama is not running. Please start Ollama first.', 'error');
      setLoading(false);
      return;
    }

    // Search memories
    console.log('[Popup] Searching for:', query);
    const response = await chrome.runtime.sendMessage({
      type: 'SEARCH_MEMORIES',
      query: query,
      topK: CONFIG.TOP_K_RESULTS
    });

    console.log('[Popup] Search response:', response);

    if (!response.success) {
      showStatus('❌ Failed to search memories', 'error');
      setLoading(false);
      return;
    }

    const results = response.results;
    console.log('[Popup] Found results:', results.length);

    if (!results || results.length === 0) {
      showStatus('❌ No relevant memories found', 'error');
      setLoading(false);
      return;
    }

    // Filter by minimum similarity
    const relevantResults = results.filter(r => r.similarityScore >= CONFIG.MIN_SIMILARITY);
    console.log('[Popup] Relevant results after filtering:', relevantResults.length);

    if (relevantResults.length === 0) {
      showStatus(`❌ No memories above ${(CONFIG.MIN_SIMILARITY * 100).toFixed(0)}% similarity threshold`, 'error');
      setLoading(false);
      return;
    }

    // Format context from results
    const contextParts = relevantResults.map((result, index) => {
      const date = new Date(result.timestamp).toLocaleDateString();
      const platform = result.platform || 'ChatGPT';
      return `[Memory ${index + 1} - ${platform} - ${date} - Relevance: ${(result.similarityScore * 100).toFixed(0)}%]\n${result.summary || result.text}`;
    });

    const contextText = contextParts.join('\n\n---\n\n');
    console.log('[Popup] Context text length:', contextText.length);

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    console.log('[Popup] Current tab URL:', tab.url);
    
    const isChatGPT = tab.url && (tab.url.includes('chat.openai.com') || tab.url.includes('chatgpt.com'));
    const isClaude = tab.url && tab.url.includes('claude.ai');
    
    if (!isChatGPT && !isClaude) {
      showStatus('❌ Please navigate to ChatGPT or Claude first', 'error');
      setLoading(false);
      return;
    }

    // Inject context
    console.log('[Popup] Injecting context into tab:', tab.id);
    const injectResponse = await chrome.tabs.sendMessage(tab.id, {
      type: 'INJECT_CONTEXT',
      context: contextText
    });

    console.log('[Popup] Injection response:', injectResponse);

    if (injectResponse && injectResponse.success) {
      showStatus(`✅ Injected ${relevantResults.length} relevant memories!`, 'success');
      
      // Close popup after successful injection
      setTimeout(() => window.close(), 1500);
    } else {
      showStatus('❌ Failed to inject context. Please try again.', 'error');
    }

  } catch (error) {
    console.error('[Popup] Error restoring context:', error);
    showStatus(`❌ Error: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
}

/**
 * Clear all memories
 */
async function clearAllMemories() {
  const confirmed = confirm(
    'Are you sure you want to delete ALL stored memories? This cannot be undone.'
  );

  if (!confirmed) return;

  try {
    setLoading(true);
    showStatus('Clearing all memories...', 'info');

    const response = await chrome.runtime.sendMessage({ type: 'CLEAR_MEMORIES' });

    if (response.success) {
      showStatus('✅ All memories cleared', 'success');
      await loadStats();
    } else {
      showStatus('❌ Failed to clear memories', 'error');
    }
  } catch (error) {
    console.error('Error clearing memories:', error);
    showStatus(`❌ Error: ${error.message}`, 'error');
  } finally {
    setLoading(false);
  }
}

/**
 * Event Listeners
 */
elements.saveBtn.addEventListener('click', saveCurrentConversation);
elements.restoreBtn.addEventListener('click', restoreContext);
elements.clearBtn.addEventListener('click', clearAllMemories);

// Submit on Enter (with Shift+Enter for newline)
elements.queryInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    restoreContext();
  }
});

/**
 * Initialize popup
 */
async function init() {
  console.log('[Popup] Initializing...');
  
  // Check Ollama status
  await checkOllamaStatus();
  
  // Check if processing is active
  await checkProcessingStatus();
  
  // Load stats
  await loadStats();
  
  // Set focus on query input
  elements.queryInput.focus();
  
  // Poll for processing status every 3 seconds
  setInterval(checkProcessingStatus, 3000);
  
  console.log('[Popup] Initialized');
}

// Initialize when popup opens
init();

// Open Memory Manager
elements.manageBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('manager.html') });
});
