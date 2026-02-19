# 🚀 Quick Setup Guide

## 1. Install Ollama (5 minutes)

### macOS/Linux
```bash
curl https://ollama.ai/install.sh | sh
```

### Windows
Download from [ollama.ai/download](https://ollama.ai/download)

## 2. Download Models (10-20 minutes)

**IMPORTANT: Configure Ollama for Browser Access First!**

This allows the Chrome extension to connect to Ollama.

**Windows:**
```cmd
setx OLLAMA_ORIGINS "*"
```
Close and reopen your terminal after this.

**macOS/Linux:**
```bash
export OLLAMA_ORIGINS="*"
ollama serve
```

For permanent setup on Mac/Linux, add to your shell config:
```bash
echo 'export OLLAMA_ORIGINS="*"' >> ~/.bashrc  # or ~/.zshrc
```

**Now start Ollama and download models:**

```bash
# Start Ollama
ollama serve

# In another terminal, pull models
ollama pull nomic-embed-text
ollama pull llama3
```

**Model Sizes:**
- nomic-embed-text: ~274 MB
- llama3: ~4.7 GB

## 3. Install Extension (1 minute)

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer Mode** (top-right)
3. Click **Load unpacked**
4. Select the `context-keeper` folder
5. Pin extension to toolbar

## 4. Test Installation

1. Go to [chat.openai.com](https://chat.openai.com)
2. Click the extension icon
3. Check that "Ollama Connected" shows green dot
4. Have a conversation with ChatGPT
5. Click "Save Current Chat"
6. Wait for success message

## 5. Test Context Restore

1. Open a new chat in ChatGPT
2. Click extension icon
3. Enter query: "what did we discuss?"
4. Click "Restore Context"
5. Context should appear in input box

## ✅ Verification Checklist

- [ ] Ollama installed and running
- [ ] `ollama list` shows both models
- [ ] Extension loaded in Chrome
- [ ] Green dot shows "Ollama Connected"
- [ ] First conversation saved successfully
- [ ] Context restoration works
- [ ] Stats show memory count > 0

## 🐛 Common Issues

### "Ollama Not Connected"
```bash
# Make sure it's running
ollama serve

# Test in browser
curl http://localhost:11434/api/tags
```

### Models Not Found
```bash
# List installed models
ollama list

# If missing, pull them
ollama pull nomic-embed-text
ollama pull llama3
```

### Extension Not Loading
- Check Developer Mode is ON
- Try reload extension
- Check Chrome DevTools for errors (F12)

## 🎯 First Use Example

1. **Save a conversation:**
   - ChatGPT: "Explain async/await in JavaScript"
   - You discuss for a few messages
   - Click extension → "Save Current Chat"
   - Wait for "✅ Conversation saved"

2. **Restore it later:**
   - New chat tab
   - Click extension
   - Query: "javascript async await"
   - Click "Restore Context"
   - Input box now has your past discussion!

## 📊 Performance Expectations

**First Save (typical 20-message conversation):**
- Chunking: < 1 second
- Summarization: 5-10 seconds per chunk
- Embeddings: 2-5 seconds per chunk
- Total: 1-2 minutes for full conversation

**Subsequent Saves:**
- Same speed (no caching yet)

**Context Restore:**
- Search: 1-3 seconds
- Injection: Instant

## 🔧 Optional: Performance Tuning

### Faster Processing (Less Quality)
```javascript
// In background.js, reduce chunk size
CHUNK_SIZE: 500,  // Default: 1000
```

### Better Quality (Slower)
```javascript
// Use larger Ollama model
LLM_MODEL: 'llama3:70b'  // Default: 'llama3'
```

### GPU Acceleration
If you have NVIDIA GPU:
```bash
# Ollama automatically uses GPU
# Verify with:
nvidia-smi

# Should show ollama process using GPU
```

## 📱 Next Steps

Once working:
1. Use it for a week to build up memory
2. Experiment with different search queries
3. Check the Stats view to see topics
4. Try on different types of conversations

## 🆘 Still Having Issues?

1. Check browser console (F12 → Console tab)
2. Check background script logs (Extensions page → Context Keeper → "service worker" link)
3. Review full README.md for detailed troubleshooting
4. Verify all files are present in extension folder

---

**Ready to give ChatGPT memory? Let's go! 🚀**
