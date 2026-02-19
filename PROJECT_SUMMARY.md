# 🧠 AI Context Vault - Project Summary

## What It Does

AI Context Vault is a Chrome extension that gives ChatGPT long-term memory by automatically saving conversations, converting them to vector embeddings, and retrieving relevant past context when needed.

## Key Features

✅ **Automatic Capture** - Monitors ChatGPT and saves conversations every 30 seconds  
✅ **Intelligent Chunking** - Splits long conversations with overlap  
✅ **AI Summarization** - Uses Ollama's llama3 to create summaries  
✅ **Vector Embeddings** - Converts text to 768-dimensional vectors  
✅ **Semantic Search** - Finds relevant memories using cosine similarity  
✅ **Time Decay** - Recent memories ranked higher  
✅ **Topic Tagging** - Auto-extracts 3-5 topics per conversation  
✅ **100% Local** - No cloud, no external servers, complete privacy  

## Technology Stack

| Component | Technology |
|-----------|------------|
| Extension | Chrome Manifest V3 |
| Storage | IndexedDB |
| Embeddings | Ollama + nomic-embed-text |
| LLM | Ollama + llama3 |
| Vector Ops | Custom JavaScript |
| UI | HTML/CSS/JavaScript |

## Project Structure

```
context-keeper/
├── manifest.json          # Extension config
├── background.js         # Service worker (storage, Ollama, search)
├── content.js           # Message extraction and injection
├── vector.js            # Cosine similarity, search
├── popup.html           # User interface
├── popup.js             # UI logic
├── icon*.png            # Extension icons
├── README.md            # User documentation
├── SETUP.md             # Quick start guide
├── ARCHITECTURE.md      # Technical deep-dive
└── PROJECT_SUMMARY.md   # This file
```

## How It Works (Simple)

1. **You chat** with ChatGPT normally
2. **Extension captures** messages automatically
3. **Ollama processes** them (chunk, summarize, embed)
4. **IndexedDB stores** the vectors locally
5. **You search** when you want to remember something
6. **Extension finds** similar past conversations
7. **Context injected** into ChatGPT input box
8. **ChatGPT responds** with knowledge of past chats

## How It Works (Technical)

```mermaid
graph TD
    A[ChatGPT Page] -->|Extract Messages| B[content.js]
    B -->|Send Every 30s| C[background.js]
    C -->|Chunk Text| D[Text Chunks]
    D -->|Summarize| E[Ollama llama3]
    D -->|Embed| F[Ollama nomic-embed-text]
    E -->|Summary| G[Memory Object]
    F -->|Vector| G
    G -->|Store| H[IndexedDB]
    I[User Query] -->|Search| C
    C -->|Load| H
    H -->|Vectors| J[vector.js]
    J -->|Cosine Similarity| K[Top Results]
    K -->|Inject| B
    B -->|Insert| A
```

## Memory Object Structure

```javascript
{
  id: 1,
  text: "USER: How do I debug async code?\nASSISTANT: Here are 5 ways...",
  summary: "Discussion of async debugging techniques including...",
  embedding: Float32Array(768) [0.123, -0.456, ...],
  timestamp: 1707998400000,
  tags: ["javascript", "debugging", "async"],
  source: {
    url: "https://chat.openai.com/c/abc123",
    title: "JavaScript Debugging Help"
  }
}
```

## Search Algorithm

```javascript
// 1. Convert query to vector
queryVector = await getEmbedding(query);

// 2. Calculate similarity for each memory
for (memory of memories) {
  similarity = cosineSimilarity(queryVector, memory.embedding);
  
  // 3. Apply time decay
  daysSince = (now - memory.timestamp) / DAY_MS;
  timeFactor = exp(-0.1 * daysSince);
  
  // 4. Final score = 70% similarity + 30% recency
  finalScore = similarity * (0.7 + 0.3 * timeFactor);
}

// 5. Sort by final score and return top 5
return topK(memories, 5);
```

## Installation Time

- **Ollama Install**: 5 minutes
- **Model Download**: 10-20 minutes (5 GB total)
- **Extension Load**: 1 minute
- **Total**: ~30 minutes

## Performance Metrics

| Operation | Time |
|-----------|------|
| Save 20-message chat | 1-2 minutes |
| Search memories | 1-3 seconds |
| Inject context | Instant |
| Process 1 chunk | 10-15 seconds |

## Use Cases

### 1. Learning Assistant
- Save educational conversations
- Retrieve specific concepts when needed
- Build personal knowledge base

### 2. Coding Companion
- Remember debugging solutions
- Recall API discussions
- Reference past explanations

### 3. Research Tool
- Track research conversations
- Connect related topics
- Build literature understanding

### 4. Creative Partner
- Remember character discussions
- Recall plot ideas
- Maintain story continuity

## Privacy & Security

- ✅ 100% local processing
- ✅ No cloud storage
- ✅ No external APIs (except local Ollama)
- ✅ No tracking or analytics
- ✅ User owns all data
- ✅ Easy data deletion (Clear button)

## Requirements

### System
- **OS**: macOS, Linux, or Windows
- **Browser**: Chrome, Edge, Brave (Manifest V3)
- **RAM**: 8 GB minimum (16 GB recommended)
- **Storage**: 10 GB free space

### Software
- **Ollama**: Latest version
- **Models**: 
  - nomic-embed-text (274 MB)
  - llama3 (4.7 GB)

### Optional
- **GPU**: NVIDIA GPU for faster processing
- **CUDA**: For GPU acceleration

## Configuration Options

### content.js
```javascript
SEND_INTERVAL: 30000,        // How often to auto-save (ms)
MAX_MESSAGE_LENGTH: 5000     // Max chars per message
```

### background.js
```javascript
CHUNK_SIZE: 1000,            // Characters per chunk
CHUNK_OVERLAP: 200,          // Overlap between chunks
EMBEDDING_MODEL: 'nomic-embed-text',
LLM_MODEL: 'llama3'
```

### popup.js
```javascript
TOP_K_RESULTS: 5,            // Number of memories to restore
MIN_SIMILARITY: 0.3          // Minimum similarity threshold
```

## Limitations

1. **Processing Speed**: CPU-intensive, takes 1-2 minutes per conversation
2. **ChatGPT UI**: Brittle DOM selectors, may break with UI updates
3. **Single Device**: No sync between machines
4. **Memory Growth**: No automatic cleanup (manual clear only)
5. **Text Only**: Doesn't capture images, files, or code execution results

## Future Roadmap

### Short Term (v1.1)
- [ ] Parallel chunk processing
- [ ] Better error handling
- [ ] Progress indicators
- [ ] Deduplication

### Medium Term (v1.5)
- [ ] Export/import memories
- [ ] Advanced filters (date, tag, similarity)
- [ ] Memory editing
- [ ] Dark mode

### Long Term (v2.0)
- [ ] Support for Claude, Bard, etc.
- [ ] Cloud sync (optional)
- [ ] Mobile companion app
- [ ] Memory clustering and visualization

## Testing

### Manual Test Checklist
1. ✅ Extension loads without errors
2. ✅ Ollama connection status works
3. ✅ Auto-save captures messages
4. ✅ Manual save button works
5. ✅ Chunking handles long conversations
6. ✅ Summaries are coherent
7. ✅ Topics are relevant
8. ✅ Search finds similar memories
9. ✅ Context injection works
10. ✅ Clear memory works
11. ✅ Stats update correctly
12. ✅ Error messages are helpful

### Test Scenarios

**Scenario 1: First Use**
1. Install extension
2. Start Ollama
3. Chat with ChatGPT (20 messages)
4. Click "Save Current Chat"
5. Wait for processing
6. Verify stats show 1+ memories

**Scenario 2: Context Restore**
1. Open new ChatGPT chat
2. Enter query: "python debugging"
3. Click "Restore Context"
4. Verify context appears in input
5. Send message and verify ChatGPT uses context

**Scenario 3: Memory Management**
1. Save multiple conversations
2. Check stats for topic counts
3. Clear all memories
4. Verify stats reset to 0

## Troubleshooting Guide

### Problem: "Ollama Not Connected"
**Solution**: Start Ollama with `ollama serve`

### Problem: "No relevant memories found"
**Solution**: 
- Save more conversations first
- Use broader search terms
- Reduce MIN_SIMILARITY threshold

### Problem: Extension not capturing messages
**Solution**:
- Reload ChatGPT tab
- Check console for errors
- Verify on correct URL

### Problem: Slow processing
**Solution**:
- Use faster machine
- Reduce CHUNK_SIZE
- Enable GPU acceleration
- Be patient (it's CPU-intensive)

## Support & Resources

- **Documentation**: README.md
- **Quick Start**: SETUP.md
- **Technical Details**: ARCHITECTURE.md
- **Console Logs**: F12 → Console (for debugging)
- **Extension Logs**: chrome://extensions → Context Keeper → service worker

## File Sizes

| File | Size | Purpose |
|------|------|---------|
| manifest.json | 1 KB | Extension config |
| background.js | 11 KB | Core logic |
| content.js | 7 KB | Message extraction |
| vector.js | 4 KB | Math operations |
| popup.html | 7 KB | UI markup |
| popup.js | 8 KB | UI logic |
| README.md | 16 KB | User docs |
| SETUP.md | 4 KB | Quick start |
| ARCHITECTURE.md | 15 KB | Technical docs |
| icons | 5 KB | Extension icons |
| **Total** | **~80 KB** | Full extension |

## Success Metrics

### For Users
- Time saved retrieving past context
- Quality of restored conversations
- Reduction in repeated questions

### For System
- Number of memories stored
- Search accuracy (relevance scores)
- Processing speed

## License

MIT License - Free to use, modify, and distribute

## Credits

- **Ollama** - Local LLM inference engine
- **nomic-embed-text** - High-quality text embeddings
- **Meta Llama 3** - Summarization and topic extraction
- **Chrome Extensions API** - Platform
- **IndexedDB** - Local storage

## Version History

### v1.0.0 (February 15, 2026)
- Initial release
- Core functionality: save, search, restore
- Automatic capturing
- Topic tagging
- Time decay ranking
- Local-only processing

---

## Quick Links

📖 [Full Documentation](README.md)  
🚀 [Setup Guide](SETUP.md)  
🏗️ [Architecture Details](ARCHITECTURE.md)  
💻 [GitHub Repository](#) (TBD)  
🌐 [Ollama Website](https://ollama.ai)  

---

**Built with 🧠 for AI power users**

*Give your AI the memory it deserves*
