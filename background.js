/**
 * Background Service Worker
 * Handles storage, chunking, summarization, embeddings, and search
 */

// Import vector operations
importScripts('vector.js');

// Configuration
const CONFIG = {
  OLLAMA_BASE_URL: 'http://localhost:11434',
  EMBEDDING_MODEL: 'nomic-embed-text',
  LLM_MODEL: 'llama3',
  CHUNK_SIZE: 1000, // Characters per chunk
  CHUNK_OVERLAP: 200, // Overlap between chunks
  DB_NAME: 'ContextKeeperDB',
  DB_VERSION: 1,
  STORE_NAME: 'memories'
};

// Database instance
let db = null;

// Processing lock to prevent duplicate saves
let isProcessing = false;
let processingQueue = [];
let currentChunk = 0;
let totalChunks = 0;
let processingStartTime = 0;

// Processing timeout (5 minutes)
const PROCESSING_TIMEOUT = 5 * 60 * 1000;

/**
 * Open onboarding on first install
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    console.log('[Background] First install - opening onboarding wizard');
    
    // Open onboarding in new tab
    chrome.tabs.create({
      url: chrome.runtime.getURL('onboarding.html')
    });
  } else if (details.reason === 'update') {
    console.log('[Background] Updated to version', chrome.runtime.getManifest().version);
  }
});

/**
 * Check if processing is stuck and recover
 */
function checkProcessingTimeout() {
  if (isProcessing && processingStartTime > 0) {
    const elapsed = Date.now() - processingStartTime;
    if (elapsed > PROCESSING_TIMEOUT) {
      console.warn('[Background] Processing timeout detected! Recovering...');
      isProcessing = false;
      currentChunk = 0;
      totalChunks = 0;
      processingStartTime = 0;
      processingQueue = [];
    }
  }
}

// Check for stuck processing every minute
setInterval(checkProcessingTimeout, 60000);

/**
 * Initialize IndexedDB
 */
async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(CONFIG.DB_NAME, CONFIG.DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      console.log('[Background] IndexedDB initialized');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      
      // Create object store
      if (!database.objectStoreNames.contains(CONFIG.STORE_NAME)) {
        const objectStore = database.createObjectStore(CONFIG.STORE_NAME, { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        
        // Create indexes
        objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        objectStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        
        console.log('[Background] Object store created');
      }
    };
  });
}

/**
 * Chunk text into smaller pieces with overlap
 */
function chunkText(text, chunkSize = CONFIG.CHUNK_SIZE, overlap = CONFIG.CHUNK_OVERLAP) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.substring(start, end));
    start += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Call Ollama API for embeddings
 */
async function getEmbedding(text) {
  try {
    console.log('[Background] Requesting embedding...');
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60 second timeout

    const response = await fetch(`${CONFIG.OLLAMA_BASE_URL}/api/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CONFIG.EMBEDDING_MODEL,
        prompt: text
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Background] Ollama embedding API error:', response.status, errorText);
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('[Background] Embedding received:', data.embedding.length, 'dimensions');
    return new Float32Array(data.embedding);
  } catch (error) {
    console.error('[Background] Error getting embedding:', error);
    if (error.name === 'AbortError') {
      throw new Error('Embedding request timed out after 60 seconds');
    }
    throw error;
  }
}

/**
 * Call Ollama API for summarization
 */
async function summarizeText(text) {
  try {
    console.log('[Background] Requesting summary...');
    
    const prompt = `Summarize the following conversation into 3-5 key points. Be concise and capture the main ideas:\n\n${text}`;
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120000); // 120 second timeout for generation

    const response = await fetch(`${CONFIG.OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CONFIG.LLM_MODEL,
        prompt: prompt,
        stream: false
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Background] Ollama generate API error:', response.status, errorText);
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('[Background] Summary received:', data.response.length, 'chars');
    return data.response.trim();
  } catch (error) {
    console.error('[Background] Error summarizing:', error);
    if (error.name === 'AbortError') {
      console.log('[Background] Summary timed out, using truncated text as fallback');
      return text.substring(0, 500) + '...';
    }
    // Return truncated text as fallback
    return text.substring(0, 500) + '...';
  }
}

/**
 * Extract topics/tags from conversation text (simplified - no LLM)
 */
async function extractTopics(text) {
  try {
    console.log('[Background] Extracting topics (keyword-based)...');
    
    // Common programming/tech keywords
    const keywords = [
      'javascript', 'python', 'java', 'react', 'node', 'typescript', 'css', 'html',
      'api', 'database', 'sql', 'mongodb', 'docker', 'kubernetes', 'aws',
      'debugging', 'error', 'bug', 'fix', 'code', 'function', 'class',
      'machine learning', 'ai', 'data', 'algorithm', 'optimization',
      'security', 'authentication', 'authorization', 'encryption',
      'testing', 'deployment', 'performance', 'async', 'promise', 'callback'
    ];
    
    const lowerText = text.toLowerCase();
    const foundKeywords = keywords.filter(keyword => lowerText.includes(keyword));
    
    // If we found keywords, use them
    if (foundKeywords.length > 0) {
      const topics = foundKeywords.slice(0, 5);
      console.log('[Background] Topics extracted (keyword-based):', topics);
      return topics;
    }
    
    // Fallback: try to extract any capitalized words (likely important terms)
    const words = text.match(/\b[A-Z][a-z]+\b/g) || [];
    const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))]
      .filter(w => w.length > 3)
      .slice(0, 5);
    
    if (uniqueWords.length > 0) {
      console.log('[Background] Topics extracted (capitalized words):', uniqueWords);
      return uniqueWords;
    }
    
    // Final fallback
    console.log('[Background] No topics found, using default');
    return ['general'];
  } catch (error) {
    console.error('[Background] Error extracting topics:', error);
    return ['general'];
  }
}

/**
 * Process and store messages
 */
async function processMessages(payload) {
  // Prevent duplicate processing
  if (isProcessing) {
    console.log('[Background] Already processing, queuing request...');
    processingQueue.push(payload);
    return;
  }

  isProcessing = true;
  currentChunk = 0;
  totalChunks = 0;
  processingStartTime = Date.now();

  try {
    // Combine messages into conversation text
    const conversationText = payload.messages
      .map(m => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n\n');

    if (conversationText.length < 50) {
      console.log('[Background] Conversation too short, skipping');
      return;
    }

    console.log('[Background] Processing conversation:', conversationText.length, 'chars');

    // Chunk the conversation
    const chunks = chunkText(conversationText);
    totalChunks = chunks.length;
    console.log(`[Background] Created ${chunks.length} chunks`);

    // Process each chunk
    for (let i = 0; i < chunks.length; i++) {
      currentChunk = i + 1;
      const chunk = chunks[i];
      
      console.log(`[Background] Processing chunk ${i + 1}/${chunks.length}`);

      try {
        // Generate summary
        console.log(`[Background] Step 1/${i + 1}: Generating summary...`);
        const summary = await summarizeText(chunk);
        console.log(`[Background] Step 1/${i + 1}: Summary complete`);
        
        // Extract topics
        console.log(`[Background] Step 2/${i + 1}: Extracting topics...`);
        const tags = await extractTopics(chunk);
        console.log(`[Background] Step 2/${i + 1}: Topics extracted:`, tags);
        
        // Generate embedding
        console.log(`[Background] Step 3/${i + 1}: Generating embedding...`);
        const embedding = await getEmbedding(chunk);
        console.log(`[Background] Step 3/${i + 1}: Embedding complete`);

        // Create memory object
        const memory = {
          text: chunk,
          summary: summary,
          embedding: Array.from(embedding), // Convert to array for storage
          timestamp: Date.now(),
          tags: tags,
          source: {
            url: payload.url,
            title: payload.title
          }
        };

        // Save to IndexedDB
        console.log(`[Background] Step 4/${i + 1}: Saving to database...`);
        await saveMemory(memory);
        
        console.log(`[Background] ✅ Chunk ${i + 1}/${chunks.length} saved with tags:`, tags);
      } catch (chunkError) {
        console.error(`[Background] ❌ Error processing chunk ${i + 1}:`, chunkError);
        // Continue with next chunk instead of failing entirely
      }
    }

    console.log('[Background] ✅ All chunks processed and saved');
  } catch (error) {
    console.error('[Background] Error processing messages:', error);
    throw error;
  } finally {
    isProcessing = false;
    currentChunk = 0;
    totalChunks = 0;
    processingStartTime = 0;
    
    // Process next item in queue if any
    if (processingQueue.length > 0) {
      console.log('[Background] Processing queued request...');
      const nextPayload = processingQueue.shift();
      // Small delay before processing next
      setTimeout(() => processMessages(nextPayload), 1000);
    }
  }
}

/**
 * Save memory to IndexedDB
 */
async function saveMemory(memory) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONFIG.STORE_NAME], 'readwrite');
    const store = transaction.objectStore(CONFIG.STORE_NAME);
    const request = store.add(memory);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Get all memories from IndexedDB
 */
async function getAllMemories() {
  // Ensure DB is initialized
  if (!db) {
    console.log('[Background] DB not initialized in getAllMemories, initializing...');
    await initDB();
  }

  return new Promise((resolve, reject) => {
    try {
      const transaction = db.transaction([CONFIG.STORE_NAME], 'readonly');
      const store = transaction.objectStore(CONFIG.STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const memories = request.result.map(m => ({
          ...m,
          embedding: new Float32Array(m.embedding) // Convert back to Float32Array
        }));
        resolve(memories);
      };
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error('[Background] Error in getAllMemories:', error);
      reject(error);
    }
  });
}

/**
 * Delete a specific memory by ID
 */
async function deleteMemory(id) {
  // Ensure DB is initialized
  if (!db) {
    await initDB();
  }

  return new Promise((resolve, reject) => {
    try {
      const transaction = db.transaction([CONFIG.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(CONFIG.STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        console.log(`[Background] Memory ${id} deleted`);
        resolve(true);
      };
      request.onerror = () => reject(request.error);
    } catch (error) {
      console.error('[Background] Error deleting memory:', error);
      reject(error);
    }
  });
}

/**
 * Delete multiple memories by IDs
 */
async function deleteMemories(ids) {
  // Ensure DB is initialized
  if (!db) {
    await initDB();
  }

  const results = [];
  for (const id of ids) {
    try {
      await deleteMemory(id);
      results.push({ id, success: true });
    } catch (error) {
      results.push({ id, success: false, error: error.message });
    }
  }
  
  console.log(`[Background] Deleted ${results.filter(r => r.success).length}/${ids.length} memories`);
  return results;
}

/**
 * Clear all memories
 */
async function clearAllMemories() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([CONFIG.STORE_NAME], 'readwrite');
    const store = transaction.objectStore(CONFIG.STORE_NAME);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Search memories by query
 */
async function searchMemories(query, topK = 5) {
  try {
    console.log('[Background] Searching memories for:', query);

    // Generate embedding for query
    const queryEmbedding = await getEmbedding(query);

    // Get all memories
    const memories = await getAllMemories();
    
    console.log(`[Background] Searching through ${memories.length} memories`);

    if (memories.length === 0) {
      return [];
    }

    // Use vector search with time decay
    const results = VectorOps.topKSearch(queryEmbedding, memories, topK, 0.1);

    console.log('[Background] Top results:', results.map(r => ({
      score: r.finalScore.toFixed(3),
      similarity: r.similarityScore.toFixed(3),
      days: r.daysSince.toFixed(1),
      tags: r.tags
    })));

    return results;
  } catch (error) {
    console.error('[Background] Error searching memories:', error);
    throw error;
  }
}

/**
 * Get memory statistics
 */
async function getStats() {
  try {
    const memories = await getAllMemories();
    
    const allTags = memories.flatMap(m => m.tags);
    const tagCounts = {};
    allTags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });

    return {
      totalMemories: memories.length,
      totalChunks: memories.length,
      topTags: Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count })),
      oldestMemory: memories.length > 0 
        ? new Date(Math.min(...memories.map(m => m.timestamp)))
        : null,
      newestMemory: memories.length > 0
        ? new Date(Math.max(...memories.map(m => m.timestamp)))
        : null
    };
  } catch (error) {
    console.error('[Background] Error getting stats:', error);
    return null;
  }
}

/**
 * Message handler
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      // Ensure DB is initialized before processing any request
      if (!db) {
        console.log('[Background] DB not ready, initializing...');
        await initDB();
      }

      switch (request.type) {
        case 'SAVE_MESSAGES':
          await processMessages(request.data);
          sendResponse({ success: true });
          break;

        case 'SEARCH_MEMORIES':
          const results = await searchMemories(request.query, request.topK || 5);
          sendResponse({ success: true, results: results });
          break;

        case 'GET_STATS':
          const stats = await getStats();
          sendResponse({ success: true, stats: stats });
          break;

        case 'CLEAR_MEMORIES':
          await clearAllMemories();
          sendResponse({ success: true });
          break;

        case 'DELETE_MEMORY':
          await deleteMemory(request.id);
          sendResponse({ success: true });
          break;

        case 'DELETE_MEMORIES':
          const deleteResults = await deleteMemories(request.ids);
          sendResponse({ success: true, results: deleteResults });
          break;

        case 'GET_PROCESSING_STATUS':
          let statusText = 'Ready';
          if (isProcessing && totalChunks > 0) {
            statusText = `Processing chunk ${currentChunk} of ${totalChunks}... (${Math.round((currentChunk / totalChunks) * 100)}%)`;
          } else if (processingQueue.length > 0) {
            statusText = `${processingQueue.length} conversation(s) in queue`;
          }
          sendResponse({ 
            success: true, 
            isProcessing: isProcessing,
            currentChunk: currentChunk,
            totalChunks: totalChunks,
            queueLength: processingQueue.length,
            statusText: statusText
          });
          break;

        case 'PING':
          sendResponse({ success: true, message: 'pong' });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('[Background] Error handling message:', error);
      sendResponse({ 
        success: false, 
        error: error.message || 'Unknown error' 
      });
    }
  })();

  return true; // Keep channel open for async response
});

/**
 * Initialize on startup
 */
initDB().catch(error => {
  console.error('[Background] Failed to initialize DB:', error);
});

console.log('[Background] Service worker started');

// Check for stuck processing from previous session
setTimeout(() => {
  if (isProcessing) {
    console.warn('[Background] Found stuck processing state from previous session. Recovering...');
    isProcessing = false;
    currentChunk = 0;
    totalChunks = 0;
    processingStartTime = 0;
    processingQueue = [];
  }
}, 1000);
