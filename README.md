# 🔐 AI Context Vault - ChatGPT & Claude Long-Term Memory Extension

Give ChatGPT and Claude persistent memory across conversations using local vector embeddings and semantic search.

> **⚠️ CRITICAL SETUP REQUIRED:** You must configure CORS for Ollama or the extension won't connect. See [CORS_SETUP.md](CORS_SETUP.md) or Step 2 in Installation below.

## 🌟 Features

- **Automatic Message Capture**: Continuously monitors and saves ChatGPT conversations
- **Intelligent Chunking**: Breaks conversations into manageable pieces with overlap
- **AI Summarization**: Uses Ollama's llama3 to create concise summaries
- **Vector Embeddings**: Converts text to embeddings using nomic-embed-text
- **Semantic Search**: Find relevant past conversations using cosine similarity
- **Time Decay Ranking**: Recent memories weighted higher in search results
- **Topic Detection**: Automatically tags conversations with relevant topics
- **100% Local**: No external servers - all data stays on your machine
- **Privacy-First**: Uses IndexedDB for local storage

## 📋 Prerequisites

### 1. Install Ollama

Download and install Ollama from [ollama.ai](https://ollama.ai)

### 2. Download Required Models

**IMPORTANT: Configure CORS first!**

Allow browser access to Ollama:

**Windows (Command Prompt):**
```cmd
setx OLLAMA_ORIGINS "*"
```

**macOS/Linux (Terminal):**
```bash
export OLLAMA_ORIGINS="*"
# Make permanent:
echo 'export OLLAMA_ORIGINS="*"' >> ~/.bashrc
```

**Then download models:**

```bash
# Download embedding model (required)
ollama pull nomic-embed-text

# Download LLM model (required)
ollama pull llama3
```

Verify models are installed:
```bash
ollama list
```

You should see both `nomic-embed-text` and `llama3` in the list.

## 🚀 Installation

### Chrome/Edge

1. **Clone or download** this repository
2. **Open Chrome/Edge** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top-right corner)
4. **Click "Load unpacked"**
5. **Select** the `context-keeper` folder
6. **Pin the extension** to your toolbar for easy access

### Firefox (Optional - requires Manifest V2 conversion)

This extension uses Chrome Manifest V3. For Firefox, you'll need to convert it to Manifest V2.

## 🎯 Usage

### Step 1: Start Ollama

Make sure Ollama is running:
```bash
ollama serve
```

The extension will check Ollama status automatically.

### Step 2: Save Conversations

1. **Navigate to ChatGPT** (chat.openai.com or chatgpt.com)
2. **Have a conversation** with ChatGPT
3. **Click the extension icon** 
4. **Click "Save Current Chat"**

The extension will:
- Extract all messages from the page
- Chunk the text
- Generate summaries
- Create embeddings
- Store everything locally

> **Note**: The extension also auto-saves every 30 seconds while you're chatting.

### Step 3: Restore Context

1. **Open a new chat** in ChatGPT
2. **Click the extension icon**
3. **Enter a search query** (e.g., "python debugging tips")
4. **Click "Restore Context"**

The extension will:
- Search your stored memories
- Find the most relevant past conversations
- Inject them into ChatGPT's input box
- Include relevance scores and dates

### Step 4: Review and Send

Review the injected context in ChatGPT's input box, then send your message. ChatGPT will now have access to relevant information from your past conversations!

## 📊 Features Explained

### Automatic Saving
- Monitors ChatGPT for new messages every 30 seconds
- Saves conversations when you navigate away
- No manual intervention needed (but manual save available)

### Chunking Strategy
- Splits long conversations into 1000-character chunks
- 200-character overlap between chunks
- Preserves context across boundaries

### Summarization
- Each chunk gets an AI-generated summary
- Uses Ollama's llama3 model
- 3-5 key points per chunk

### Vector Embeddings
- Converts text to 768-dimensional vectors
- Uses `nomic-embed-text` model
- Enables semantic similarity search

### Search Algorithm
- **Cosine similarity** for semantic matching
- **Time decay** - recent memories rank higher
- **Top-K search** - returns best 5 matches
- **Minimum threshold** - filters low-relevance results

### Topic Detection
- Automatically extracts 3-5 keywords per conversation
- Creates searchable tags
- Displayed in stats view

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        ChatGPT Page                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                    content.js                         │  │
│  │  • Observes DOM for new messages                     │  │
│  │  • Extracts conversation text                        │  │
│  │  • Sends to background every 30s                     │  │
│  │  • Injects restored context into input               │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                   background.js (Service Worker)            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  • Receives messages from content script             │  │
│  │  • Chunks text (1000 chars, 200 overlap)            │  │
│  │  • Calls Ollama for summaries (llama3)              │  │
│  │  • Calls Ollama for embeddings (nomic-embed-text)   │  │
│  │  • Extracts topics/tags                              │  │
│  │  • Stores in IndexedDB                               │  │
│  │  • Performs vector search                            │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                     IndexedDB Storage                        │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Memory Object:                                       │  │
│  │  {                                                    │  │
│  │    id: auto-increment                                │  │
│  │    text: "original chunk"                            │  │
│  │    summary: "AI-generated summary"                   │  │
│  │    embedding: Float32Array[768]                      │  │
│  │    timestamp: 1234567890                             │  │
│  │    tags: ["python", "debugging"]                     │  │
│  │    source: { url, title }                            │  │
│  │  }                                                    │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                        vector.js                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  • cosineSimilarity(a, b)                            │  │
│  │  • normalize(vector)                                 │  │
│  │  • topKSearch(query, memories, k)                    │  │
│  │  • Time decay: score × (0.7 + 0.3 × e^(-0.1×days))  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────┐
│                  Ollama (Local LLM Server)                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  POST /api/embeddings                                │  │
│  │  { model: "nomic-embed-text", prompt: "..." }       │  │
│  │  → Returns: { embedding: [768 floats] }             │  │
│  │                                                       │  │
│  │  POST /api/generate                                  │  │
│  │  { model: "llama3", prompt: "Summarize..." }        │  │
│  │  → Returns: { response: "summary text" }            │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
context-keeper/
├── manifest.json          # Chrome extension configuration
├── background.js          # Service worker - handles storage & Ollama calls
├── content.js            # Extracts messages from ChatGPT DOM
├── vector.js             # Vector operations (cosine similarity, search)
├── popup.html            # Extension popup UI
├── popup.js              # Popup logic and event handlers
├── icon16.png            # Extension icon (16x16)
├── icon48.png            # Extension icon (48x48)
├── icon128.png           # Extension icon (128x128)
└── README.md             # This file
```

## 🔧 Configuration

You can modify these constants in the respective files:

### content.js
```javascript
const CONFIG = {
  SEND_INTERVAL: 30000,        // Auto-save interval (ms)
  MAX_MESSAGE_LENGTH: 5000     // Max chars per message
};
```

### background.js
```javascript
const CONFIG = {
  OLLAMA_BASE_URL: 'http://localhost:11434',
  EMBEDDING_MODEL: 'nomic-embed-text',
  LLM_MODEL: 'llama3',
  CHUNK_SIZE: 1000,            // Characters per chunk
  CHUNK_OVERLAP: 200           // Overlap between chunks
};
```

### popup.js
```javascript
const CONFIG = {
  TOP_K_RESULTS: 5,            // Number of memories to restore
  MIN_SIMILARITY: 0.3          // Minimum similarity threshold
};
```

## 🐛 Troubleshooting

### "Ollama Not Connected"

**Solution**: 

1. **Configure CORS (CRITICAL STEP):**

   **Windows:**
   ```cmd
   setx OLLAMA_ORIGINS "*"
   ```
   Then close and reopen terminal.

   **macOS/Linux:**
   ```bash
   export OLLAMA_ORIGINS="*"
   ```
   Add to `~/.bashrc` or `~/.zshrc` to make permanent.

2. **Start Ollama:**
   ```bash
   ollama serve
   ```

3. **Verify connection:**
   Open browser to `http://localhost:11434/api/tags`
   Should see JSON with your models.

Check if models are installed:
```bash
ollama list
```

### "No relevant memories found"

**Possible causes**:
1. No conversations saved yet - click "Save Current Chat" first
2. Search query too specific - try broader terms
3. Similarity threshold too high - decrease MIN_SIMILARITY in popup.js

### Extension not capturing messages

**Possible causes**:
1. ChatGPT UI changed - check console for errors
2. Content script not injected - reload the ChatGPT tab
3. Check if you're on the correct URL (chat.openai.com or chatgpt.com)

### Slow processing

**Explanation**: 
- Ollama processing is CPU-intensive
- Each chunk requires 2 API calls (summary + embedding)
- Larger conversations take longer

**Tips**:
- Use a faster machine or GPU-enabled Ollama
- Reduce CHUNK_SIZE in background.js
- Be patient - processing happens in background

## 🚀 Advanced Usage

### Custom Ollama Models

You can use different models by changing the configuration:

```javascript
// In background.js
const CONFIG = {
  EMBEDDING_MODEL: 'nomic-embed-text',  // Try: mxbai-embed-large
  LLM_MODEL: 'llama3'                   // Try: llama3:70b, mixtral, etc.
};
```

### Adjust Time Decay

Modify the time decay factor in vector.js:

```javascript
// Lower value = more weight on recent memories
const timeFactor = Math.exp(-timeDecayFactor * daysSince);

// In topKSearch call:
VectorOps.topKSearch(queryVector, memories, topK, 0.1);  // 0.1 = decay factor
```

### Export/Import Memories

Add these functions to background.js:

```javascript
// Export all memories
async function exportMemories() {
  const memories = await getAllMemories();
  const json = JSON.stringify(memories, null, 2);
  // Download or copy json
}

// Import memories
async function importMemories(jsonData) {
  const memories = JSON.parse(jsonData);
  for (const memory of memories) {
    await saveMemory(memory);
  }
}
```

## 🎯 Use Cases

### 1. Learning & Study
- Save educational conversations
- Retrieve specific concepts later
- Build a personal knowledge base

### 2. Coding Projects
- Remember debugging solutions
- Recall API discussions
- Reference past code explanations

### 3. Research
- Track research conversations
- Connect related topics
- Build literature understanding

### 4. Creative Writing
- Remember character discussions
- Recall plot ideas
- Maintain story continuity

## 🔐 Privacy & Security

- **100% Local**: All data stored in browser's IndexedDB
- **No Cloud**: No external servers or APIs (except local Ollama)
- **No Tracking**: No analytics or telemetry
- **Your Data**: You control everything

To delete all data:
1. Click "Clear All Memory" in extension
2. Or manually: Chrome DevTools → Application → IndexedDB → Delete ContextKeeperDB

## 🤝 Contributing

Ideas for contributions:
- [ ] Add export/import functionality
- [ ] Support for other LLM providers (OpenAI API, Anthropic, etc.)
- [ ] Advanced filtering (by date, tags, source)
- [ ] Visual memory timeline
- [ ] Memory clustering and organization
- [ ] Support for other chat platforms (Claude, Bard, etc.)

## 📝 License

MIT License - Feel free to use and modify!

## 🙏 Acknowledgments

- **Ollama** - Local LLM inference
- **nomic-embed-text** - High-quality embeddings
- **Meta's Llama 3** - Summarization model

## 📧 Support

If you encounter issues:
1. Check console logs (F12 in Chrome)
2. Verify Ollama is running and models are installed
3. Check IndexedDB in Chrome DevTools
4. Review this README's troubleshooting section

---

**Made with 🧠 by AI Engineers, for AI Users**

*Version 1.0.0*
