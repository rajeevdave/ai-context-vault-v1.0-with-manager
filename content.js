/**
 * Content Script - ChatGPT Message Extraction
 * Captures messages from ChatGPT DOM and sends to background
 */

(function() {
  'use strict';

  // Log immediately to confirm script is loading
  console.log('[AI Context Vault] Content script file loaded');

  // Detect platform
  const PLATFORM = detectPlatform();
  console.log('[AI Context Vault] Platform detected:', PLATFORM);

  /**
   * Detect which AI platform we're on
   */
  function detectPlatform() {
    const hostname = window.location.hostname;
    if (hostname.includes('chat.openai.com') || hostname.includes('chatgpt.com')) {
      return 'CHATGPT';
    } else if (hostname.includes('claude.ai')) {
      return 'CLAUDE';
    }
    return 'UNKNOWN';
  }

  // Configuration
  const CONFIG = {
    SEND_INTERVAL: 30000, // Check for new messages every 30 seconds
    AUTO_PROCESS_THRESHOLD: 6, // Auto-process after 6 messages (3 exchanges)
    AUTO_PROCESS_DELAY: 10000, // Wait 10 seconds after last message before processing
    MAX_MESSAGE_LENGTH: 5000, // Max chars per message
    
    // Platform-specific selectors
    SELECTORS: {
      CHATGPT: {
        messages: '[data-message-author-role]',
        userMessage: '[data-message-author-role="user"]',
        assistantMessage: '[data-message-author-role="assistant"]',
        messageText: '.markdown, .whitespace-pre-wrap',
        // Updated: ChatGPT now uses contenteditable div, not textarea
        inputBox: 'div[contenteditable="true"][data-id="root"],' + 
                  'div[contenteditable="true"]#prompt-textarea,' + 
                  '#prompt-textarea,' + 
                  'textarea[placeholder*="Message"],' + 
                  'textarea'
      },
      CLAUDE: {
        messages: '[data-testid*="message"], .font-claude-message, div[class*="Message"]',
        userMessage: '[data-is-user-message="true"], .font-user-message',
        assistantMessage: '[data-is-user-message="false"], .font-claude-message',
        messageText: '.font-claude-message, [class*="MessageContent"], p',
        inputBox: 'div[contenteditable="true"][role="textbox"], fieldset div[contenteditable="true"]'
      }
    }
  };

  // Get current platform selectors
  const SELECTORS = CONFIG.SELECTORS[PLATFORM] || CONFIG.SELECTORS.CHATGPT;

  // State
  let capturedMessages = [];
  let lastMessageCount = 0;
  let sendInterval = null;
  let observer = null;
  let autoProcessTimer = null;
  let lastProcessedCount = 0;

  /**
   * Extract text content from a message element
   */
  function extractMessageText(element) {
    // Try to find the text content in various possible containers
    const textElement = element.querySelector(SELECTORS.messageText) || element;
    let text = textElement.innerText || textElement.textContent || '';
    
    // Clean up text
    text = text.trim();
    
    // Truncate if too long
    if (text.length > CONFIG.MAX_MESSAGE_LENGTH) {
      text = text.substring(0, CONFIG.MAX_MESSAGE_LENGTH) + '...';
    }
    
    return text;
  }

  /**
   * Determine message role (user or assistant)
   */
  function getMessageRole(element) {
    if (PLATFORM === 'CHATGPT') {
      const role = element.getAttribute('data-message-author-role');
      return role || 'unknown';
    } else if (PLATFORM === 'CLAUDE') {
      // Check if it's a user message
      const isUser = element.getAttribute('data-is-user-message') === 'true' ||
                     element.classList.contains('font-user-message') ||
                     element.querySelector('.font-user-message');
      return isUser ? 'user' : 'assistant';
    }
    return 'unknown';
  }

  /**
   * Extract all messages from the current page
   */
  function extractMessages() {
    const messages = [];
    const messageElements = document.querySelectorAll(SELECTORS.messages);

    messageElements.forEach((element, index) => {
      const role = getMessageRole(element);
      const text = extractMessageText(element);

      if (text && text.length > 0 && role !== 'unknown') {
        messages.push({
          role: role,
          content: text,
          timestamp: Date.now(),
          index: index,
          platform: PLATFORM
        });
      }
    });

    return messages;
  }

  /**
   * Check for new messages and add to captured list
   */
  function checkForNewMessages() {
    const currentMessages = extractMessages();
    
    // If we have new messages beyond what we've captured
    if (currentMessages.length > lastMessageCount) {
      const newMessages = currentMessages.slice(lastMessageCount);
      capturedMessages.push(...newMessages);
      lastMessageCount = currentMessages.length;
      
      console.log(`[AI Context Vault] Captured ${newMessages.length} new message(s)`);
      
      // Auto-process logic
      scheduleAutoProcessing();
    }
  }

  /**
   * Schedule automatic processing after messages accumulate
   */
  function scheduleAutoProcessing() {
    // Clear existing timer
    if (autoProcessTimer) {
      clearTimeout(autoProcessTimer);
    }

    const unprocessedCount = capturedMessages.length - lastProcessedCount;

    // Auto-process if we have enough new messages
    if (unprocessedCount >= CONFIG.AUTO_PROCESS_THRESHOLD) {
      console.log(`[AI Context Vault] ${unprocessedCount} messages accumulated, scheduling auto-process...`);
      
      // Wait a bit to see if more messages come (debounce)
      autoProcessTimer = setTimeout(() => {
        console.log(`[AI Context Vault] Auto-processing conversation...`);
        sendMessagesToBackground(true); // true = auto-process
      }, CONFIG.AUTO_PROCESS_DELAY);
    }
  }

  /**
   * Send captured messages to background script
   */
  function sendMessagesToBackground(isAutoProcess = false) {
    if (capturedMessages.length === 0) {
      return;
    }

    // Get conversation URL and title
    const conversationUrl = window.location.href;
    const conversationTitle = document.title || 'Untitled Chat';

    const payload = {
      messages: [...capturedMessages],
      url: conversationUrl,
      title: conversationTitle,
      timestamp: Date.now(),
      isAutoProcess: isAutoProcess
    };

    // Send to background script
    chrome.runtime.sendMessage({
      type: 'SAVE_MESSAGES',
      data: payload
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[AI Context Vault] Error sending messages:', chrome.runtime.lastError);
      } else if (response && response.success) {
        const messageType = isAutoProcess ? 'Auto-processed' : 'Saved';
        console.log(`[AI Context Vault] ${messageType} ${capturedMessages.length} messages`);
        
        // Update processed count
        lastProcessedCount = capturedMessages.length;
        
        // Only clear if manually saved (keep for auto-processing)
        if (!isAutoProcess) {
          capturedMessages = [];
          lastProcessedCount = 0;
        }
      }
    });
  }

  /**
   * Set up MutationObserver to detect new messages
   */
  function setupObserver() {
    const targetNode = document.body;
    
    const config = {
      childList: true,
      subtree: true,
      characterData: false
    };

    observer = new MutationObserver((mutationsList) => {
      // Check if any mutations added message elements
      for (const mutation of mutationsList) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          // Debounce: only check after DOM settles
          setTimeout(checkForNewMessages, 500);
          break;
        }
      }
    });

    observer.observe(targetNode, config);
    console.log('[AI Context Vault] Message observer started');
  }

  /**
   * Initialize the content script
   */
  function init() {
    console.log(`[AI Context Vault] Content script initialized on ${PLATFORM}`);

    // Initial message extraction
    setTimeout(() => {
      const messages = extractMessages();
      lastMessageCount = messages.length;
      capturedMessages = [...messages];
      console.log(`[AI Context Vault] Initial capture on ${PLATFORM}: ${messages.length} messages`);
    }, 2000);

    // Set up observer for new messages
    setupObserver();

    // Send messages periodically
    sendInterval = setInterval(sendMessagesToBackground, CONFIG.SEND_INTERVAL);

    // Send messages before page unload
    window.addEventListener('beforeunload', () => {
      sendMessagesToBackground();
    });
  }

  /**
   * Listen for messages from popup/background
   */
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'GET_CURRENT_MESSAGES') {
      // Return current conversation messages
      const messages = extractMessages();
      sendResponse({ success: true, messages: messages });
    } else if (request.type === 'INJECT_CONTEXT') {
      // Inject context into input box
      const success = injectContext(request.context);
      sendResponse({ success: success });
    } else if (request.type === 'FORCE_SAVE') {
      // Immediately save current messages (manual save)
      checkForNewMessages();
      sendMessagesToBackground(false); // false = manual save, clears messages
      sendResponse({ success: true });
    }
    
    return true; // Keep channel open for async response
  });

  /**
   * Inject context text into input box
   */
  function injectContext(contextText) {
    console.log(`[AI Context Vault] Attempting to inject context on ${PLATFORM}`);
    console.log(`[AI Context Vault] Context length: ${contextText.length} characters`);
    console.log(`[AI Context Vault] Looking for selector: ${SELECTORS.inputBox}`);
    
    // Find the input element - try contenteditable first (new ChatGPT UI)
    let inputElement = null;
    
    // For ChatGPT: Try contenteditable div first (visible input)
    if (PLATFORM === 'CHATGPT') {
      // Try contenteditable divs first
      const contentEditables = document.querySelectorAll('div[contenteditable="true"]');
      for (const el of contentEditables) {
        // Check if element is visible
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.top >= 0) {
          inputElement = el;
          console.log('[AI Context Vault] Found visible contenteditable div');
          break;
        }
      }
      
      // Fallback to textarea if no contenteditable found
      if (!inputElement) {
        inputElement = document.querySelector(SELECTORS.inputBox);
      }
    } else {
      // For other platforms, use the selector directly
      inputElement = document.querySelector(SELECTORS.inputBox);
    }

    if (!inputElement) {
      console.error(`[AI Context Vault] Could not find input element on ${PLATFORM}`);
      console.error(`[AI Context Vault] Tried selector: ${SELECTORS.inputBox}`);
      
      // Try all possible selectors
      const allInputs = document.querySelectorAll('textarea, [contenteditable="true"]');
      console.log(`[AI Context Vault] Found ${allInputs.length} possible input elements:`, allInputs);
      
      alert(`Could not find ${PLATFORM === 'CHATGPT' ? 'ChatGPT' : 'Claude'} input box. Please try clicking in the input box first, then try again.`);
      return false;
    }

    console.log(`[AI Context Vault] Found input element:`, inputElement.tagName, inputElement.className);

    // Format context for injection
    const platformName = PLATFORM === 'CHATGPT' ? 'ChatGPT' : 'Claude';
    const formattedContext = `[Context from previous ${platformName} conversations]\n${contextText}\n\n[End context]\n\n`;

    try {
      // Inject based on element type
      if (inputElement.tagName === 'TEXTAREA') {
        // For textarea (older ChatGPT UI or fallback)
        console.log('[AI Context Vault] Injecting into TEXTAREA');
        
        // Set value
        inputElement.value = formattedContext;
        
        // Trigger events
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        inputElement.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Try to trigger React's onChange
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          'value'
        ).set;
        nativeInputValueSetter.call(inputElement, formattedContext);
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        
        inputElement.focus();
      } else if (inputElement.isContentEditable || inputElement.getAttribute('contenteditable') === 'true') {
        // For contenteditable div (new ChatGPT UI)
        console.log('[AI Context Vault] Injecting into contenteditable div');
        
        // Clear existing content
        inputElement.innerHTML = '';
        
        // Create a paragraph element with the text
        const p = document.createElement('p');
        p.textContent = formattedContext;
        inputElement.appendChild(p);
        
        // Trigger input events
        inputElement.dispatchEvent(new Event('input', { bubbles: true }));
        inputElement.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Move cursor to end
        const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(inputElement);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
        
        inputElement.focus();
        
        // Additional trigger for React
        inputElement.dispatchEvent(new InputEvent('input', { 
          bubbles: true, 
          cancelable: true,
          inputType: 'insertText'
        }));
      }

      console.log(`[AI Context Vault] ✅ Context injected successfully into ${PLATFORM}`);
      
      // Double-check the value was set
      const currentValue = inputElement.value || inputElement.textContent || inputElement.innerText;
      console.log(`[AI Context Vault] Current value length: ${currentValue.length}`);
      
      if (currentValue.length === 0) {
        console.warn('[AI Context Vault] ⚠️ Warning: Value appears empty after injection');
      }
      
      return true;
    } catch (error) {
      console.error(`[AI Context Vault] Error during injection:`, error);
      alert(`Error injecting context: ${error.message}`);
      return false;
    }
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Cleanup on extension unload
  window.addEventListener('unload', () => {
    if (observer) observer.disconnect();
    if (sendInterval) clearInterval(sendInterval);
  });

})();
