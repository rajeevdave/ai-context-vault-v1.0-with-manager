# 🏗️ Technical Architecture

## System Overview

Context Keeper is a Chrome Manifest V3 extension that provides ChatGPT with long-term memory through local vector embeddings and semantic search.

## Core Components

### 1. Content Script (content.js)

**Purpose**: Extract and observe ChatGPT messages

**Responsibilities**:
- DOM observation using MutationObserver
- Message extraction from ChatGPT's React components
- Periodic message batching (30s intervals)
- Context injection into input elements

**Key Functions**:
```javascript
extractMessages()        // Parse DOM for messages
checkForNewMessages()   // Detect new messages via observer
sendMessagesToBackground() // Batch send to service worker
injectContext(text)     // Inject restored context
```

**DOM Selectors**:
- Messages: `[data-message-author-role]`
- User: `[data-message-author-role="user"]`
- Assistant: `[data-message-author-role="assistant"]`
- Text: `.markdown, .whitespace-pre-wrap`

**Communication**:
- Sends: `SAVE_MESSAGES` to background
- Receives: `GET_CURRENT_MESSAGES`, `INJECT_CONTEXT`, `FORCE_SAVE`

---

### 2. Background Service Worker (background.js)

**Purpose**: Process, store, and search memories

**Responsibilities**:
- IndexedDB management
- Text chunking with overlap
- Ollama API integration (embeddings + summarization)
- Topic/tag extraction
- Vector similarity search
- Memory statistics

**Key Functions**:
```javascript
initDB()               // Initialize IndexedDB
chunkText(text)        // Split into overlapping chunks
getEmbedding(text)     // Call Ollama embeddings API
summarizeText(text)    // Call Ollama generate API
extractTopics(text)    // Extract tags via LLM
processMessages(payload) // Full processing pipeline
searchMemories(query)  // Vector similarity search
```

**Database Schema**:
```javascript
{
  id: auto-increment,
  text: string,           // Original chunk
  summary: string,        // AI summary
  embedding: Array(768),  // Float32Array → Array for storage
  timestamp: number,      // Unix timestamp
  tags: string[],         // Auto-extracted topics
  source: {
    url: string,
    title: string
  }
}
```

**Indexes**:
- Primary: `id` (auto-increment)
- Secondary: `timestamp`
- Multi-entry: `tags`

**Processing Pipeline**:
```
1. Receive messages from content script
2. Concatenate into conversation text
3. Chunk text (1000 chars, 200 overlap)
4. For each chunk:
   a. Generate summary (Ollama llama3)
   b. Extract topics (Ollama llama3)
   c. Generate embedding (Ollama nomic-embed-text)
   d. Save to IndexedDB
```

---

### 3. Vector Operations (vector.js)

**Purpose**: Provide mathematical operations for embeddings

**Key Functions**:

```javascript
cosineSimilarity(a, b)
```
- Calculates similarity between two vectors
- Returns value in [-1, 1] where 1 = identical
- Formula: `(a·b) / (||a|| × ||b||)`

```javascript
normalize(vector)
```
- Converts vector to unit length
- Useful for distance calculations

```javascript
topKSearch(queryVector, memories, k, timeDecayFactor)
```
- Finds K most similar memories
- Applies time decay weighting
- Formula: `finalScore = similarity × (0.7 + 0.3 × e^(-decay × days))`
- Returns sorted array with scores

**Time Decay Algorithm**:
```javascript
const daysSince = (now - memory.timestamp) / DAY_MS;
const timeFactor = Math.exp(-timeDecayFactor × daysSince);
const finalScore = similarity × (0.7 + 0.3 × timeFactor);
```

**Why Time Decay?**
- Recent memories more relevant
- Prevents old, high-similarity results dominating
- Configurable via `timeDecayFactor` (0 = no decay)

---

### 4. Popup Interface (popup.html + popup.js)

**Purpose**: User interaction layer

**Features**:
- Ollama connection status indicator
- Memory statistics display (count, topics, tags)
- Action buttons (Save, Restore, Clear)
- Search query input
- Status messages (success/error/info)
- Loading indicators

**User Flows**:

**Save Current Chat**:
```
1. Click "Save Current Chat"
2. Check Ollama connection
3. Send FORCE_SAVE to content script
4. Content script extracts & sends messages
5. Background processes & stores
6. Update stats display
7. Show success message
```

**Restore Context**:
```
1. Enter search query
2. Click "Restore Context"
3. Check Ollama connection
4. Send SEARCH_MEMORIES to background
5. Background performs vector search
6. Format results with relevance scores
7. Send INJECT_CONTEXT to content script
8. Content script injects into ChatGPT input
9. Close popup
```

**Clear Memory**:
```
1. Click "Clear All Memory"
2. Confirm dialog
3. Send CLEAR_MEMORIES to background
4. Background clears IndexedDB
5. Update stats (0 memories)
6. Show success message
```

---

## Data Flow

### Save Flow
```
ChatGPT Page
    ↓ (user types messages)
content.js observes DOM
    ↓ (every 30s or on FORCE_SAVE)
background.js receives messages
    ↓
Chunk into pieces (1000 chars)
    ↓
For each chunk:
    ↓
    ├→ Ollama /api/generate (summary)
    ├→ Ollama /api/generate (topics)
    └→ Ollama /api/embeddings (vector)
    ↓
IndexedDB stores memory object
```

### Restore Flow
```
User enters query in popup
    ↓
popup.js sends SEARCH_MEMORIES
    ↓
background.js receives query
    ↓
Ollama /api/embeddings (query vector)
    ↓
Load all memories from IndexedDB
    ↓
vector.js calculates similarities
    ↓
Apply time decay & sort
    ↓
Return top K results
    ↓
popup.js formats context text
    ↓
Send INJECT_CONTEXT to content.js
    ↓
content.js inserts into ChatGPT input
```

---

## API Contracts

### Ollama Embeddings API

**Endpoint**: `POST http://localhost:11434/api/embeddings`

**Request**:
```json
{
  "model": "nomic-embed-text",
  "prompt": "text to embed"
}
```

**Response**:
```json
{
  "embedding": [0.123, -0.456, ...],  // 768 floats
  "model": "nomic-embed-text",
  "total_duration": 123456,
  "load_duration": 12345,
  "prompt_eval_count": 10
}
```

### Ollama Generate API

**Endpoint**: `POST http://localhost:11434/api/generate`

**Request**:
```json
{
  "model": "llama3",
  "prompt": "Summarize this text: ...",
  "stream": false
}
```

**Response**:
```json
{
  "model": "llama3",
  "created_at": "2024-02-15T12:00:00Z",
  "response": "Generated text here...",
  "done": true,
  "total_duration": 5000000000,
  "eval_count": 50
}
```

---

## Chrome Extension Messages

### content.js → background.js

**SAVE_MESSAGES**:
```javascript
{
  type: 'SAVE_MESSAGES',
  data: {
    messages: [
      { role: 'user', content: '...', timestamp: 123 },
      { role: 'assistant', content: '...', timestamp: 124 }
    ],
    url: 'https://chat.openai.com/c/abc',
    title: 'Chat Title',
    timestamp: 123456789
  }
}
```

### popup.js → background.js

**SEARCH_MEMORIES**:
```javascript
{
  type: 'SEARCH_MEMORIES',
  query: 'python debugging',
  topK: 5
}

Response: {
  success: true,
  results: [
    {
      text: '...',
      summary: '...',
      embedding: Float32Array(768),
      timestamp: 123,
      tags: ['python', 'debugging'],
      similarityScore: 0.87,
      finalScore: 0.85,
      daysSince: 3.2
    }
  ]
}
```

**GET_STATS**:
```javascript
{
  type: 'GET_STATS'
}

Response: {
  success: true,
  stats: {
    totalMemories: 42,
    totalChunks: 42,
    topTags: [
      { tag: 'python', count: 15 },
      { tag: 'javascript', count: 12 }
    ],
    oldestMemory: Date,
    newestMemory: Date
  }
}
```

**CLEAR_MEMORIES**:
```javascript
{
  type: 'CLEAR_MEMORIES'
}

Response: {
  success: true
}
```

### popup.js → content.js

**FORCE_SAVE**:
```javascript
{
  type: 'FORCE_SAVE'
}

Response: {
  success: true
}
```

**INJECT_CONTEXT**:
```javascript
{
  type: 'INJECT_CONTEXT',
  context: '[Context from previous conversations]\n...'
}

Response: {
  success: true
}
```

**GET_CURRENT_MESSAGES**:
```javascript
{
  type: 'GET_CURRENT_MESSAGES'
}

Response: {
  success: true,
  messages: [...]
}
```

---

## Performance Considerations

### Bottlenecks

1. **Ollama API Calls**
   - Summarization: ~5-10s per chunk
   - Embeddings: ~2-5s per chunk
   - Sequential processing (no parallel for now)

2. **IndexedDB Operations**
   - Fast for individual operations
   - Slower for large getAllMemories() calls
   - Consider pagination for 1000+ memories

3. **Vector Search**
   - O(n) for similarity calculation
   - Acceptable for <10,000 memories
   - Consider HNSW/FAISS for larger scale

### Optimization Strategies

**Chunking**:
- Larger chunks = fewer API calls, less precision
- Smaller chunks = more API calls, better granularity
- Current: 1000 chars = good balance

**Caching**:
- Could cache embeddings for repeated text
- Not implemented (conversational uniqueness)

**Parallel Processing**:
- Could process multiple chunks simultaneously
- Requires Promise.all() coordination
- Tradeoff: Speed vs API rate limits

**Lazy Loading**:
- Could implement virtual scrolling for large memory lists
- Pagination for search results

---

## Security Considerations

### Privacy
- All data stored locally (IndexedDB)
- No external API calls (except local Ollama)
- No telemetry or analytics
- User controls all data

### Permissions
- `storage`: Chrome local storage (minimal use)
- `activeTab`: Access to current ChatGPT tab
- `scripting`: Inject content script
- `host_permissions`: Only chat.openai.com and chatgpt.com

### Data Protection
- No encryption (assumes trusted local machine)
- Could add IndexedDB encryption layer
- Clear memory feature for data deletion

---

## Testing Strategy

### Unit Tests (Not Implemented)

**vector.js**:
```javascript
describe('cosineSimilarity', () => {
  it('should return 1 for identical vectors', () => {
    expect(cosineSimilarity([1,0,0], [1,0,0])).toBe(1);
  });
  
  it('should return 0 for orthogonal vectors', () => {
    expect(cosineSimilarity([1,0,0], [0,1,0])).toBe(0);
  });
});
```

### Integration Tests

**Save Flow**:
1. Load extension
2. Navigate to ChatGPT
3. Send messages
4. Click "Save Current Chat"
5. Verify IndexedDB contains memory

**Restore Flow**:
1. With memories in DB
2. Enter query
3. Click "Restore Context"
4. Verify input box contains context

### Manual Testing Checklist

- [ ] Extension loads without errors
- [ ] Ollama status shows green when running
- [ ] Messages capture automatically
- [ ] Manual save works
- [ ] Chunking works for long conversations
- [ ] Summaries are coherent
- [ ] Embeddings are generated
- [ ] Topics are relevant
- [ ] Search returns similar memories
- [ ] Time decay affects ranking
- [ ] Context injection works
- [ ] Clear memory works
- [ ] Stats update correctly

---

## Future Enhancements

### Performance
- [ ] Parallel chunk processing
- [ ] Embedding caching
- [ ] HNSW index for large-scale search
- [ ] Incremental indexing

### Features
- [ ] Export/import memories
- [ ] Memory editing
- [ ] Tag management
- [ ] Advanced search filters (date, tag, similarity)
- [ ] Memory visualization (graph, timeline)
- [ ] Multi-conversation clustering

### Integrations
- [ ] Support for Claude, Bard, etc.
- [ ] Alternative embedding models
- [ ] Cloud sync (optional)
- [ ] Mobile companion app

### UX
- [ ] Keyboard shortcuts
- [ ] Dark mode
- [ ] Customizable themes
- [ ] Preview before injection
- [ ] Relevance explanations

---

## Known Limitations

1. **ChatGPT UI Changes**: Brittle DOM selectors
2. **Processing Time**: Slow for very long conversations
3. **Memory Growth**: No automatic cleanup
4. **Single Device**: No sync between machines
5. **No Deduplication**: Repeated saves create duplicates
6. **Limited Context**: Only text, no images/files

---

## Deployment Checklist

Before release:
- [ ] Test on Chrome, Edge, Brave
- [ ] Verify all icons present
- [ ] Test with various Ollama models
- [ ] Handle API errors gracefully
- [ ] Add rate limiting for Ollama calls
- [ ] Implement proper error boundaries
- [ ] Add version update mechanism
- [ ] Create video demo
- [ ] Write blog post
- [ ] Submit to Chrome Web Store

---

**Architecture Version**: 1.0.0  
**Last Updated**: February 15, 2026
