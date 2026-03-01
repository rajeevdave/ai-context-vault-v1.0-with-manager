# 📋 Setup Instructions for Chrome Web Store Reviewers

## ⚠️ IMPORTANT: This Extension Requires Ollama

**AI Context Vault** is a desktop-only extension that requires **Ollama** (free, open-source LLM platform) to be installed and running on your local machine.

---

## 🚀 Quick Setup for Testing (5 minutes)

### **Step 1: Install Ollama**

**Download:** https://ollama.ai/download

**Windows:**
```
Download OllamaSetup.exe
Run installer
Ollama starts automatically
```

**Mac:**
```
Download Ollama.dmg
Install and open
Ollama runs in menu bar
```

**Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

---

### **Step 2: Download Required Models**

**Open terminal/command prompt and run:**

```bash
ollama pull llama3
ollama pull nomic-embed-text
```

**This downloads:**
- `llama3`: 4.7 GB (text generation/summarization)
- `nomic-embed-text`: 274 MB (embeddings)

**Wait time:** 5-10 minutes depending on internet speed

---

### **Step 3: Start Ollama Server**

**Terminal/Command Prompt:**
```bash
ollama serve
```

**You should see:**
```
Ollama server starting...
Listening on http://localhost:11434
```

**Keep this terminal window open!**

---

### **Step 4: Configure CORS (Required)**

**Windows (PowerShell as Admin):**
```powershell
setx OLLAMA_ORIGINS "*"
```
Then restart terminal and run `ollama serve` again.

**Mac/Linux:**
```bash
export OLLAMA_ORIGINS="*"
echo 'export OLLAMA_ORIGINS="*"' >> ~/.bashrc
ollama serve
```

---

### **Step 5: Test the Extension**

**1. Install extension in Chrome**

**2. Go to ChatGPT:** https://chat.openai.com

**3. Click extension icon - Should show:**
```
● Ollama Connected ✅
```

**4. Have a conversation (6+ messages):**
```
You: "What is React?"
ChatGPT: [explains React]
You: "Show me an example"
ChatGPT: [shows code]
You: "Explain hooks"
ChatGPT: [explains hooks]
```

**5. Extension auto-saves after 6 messages**
- Look for yellow banner: "Processing in Background"
- Wait 1-2 minutes for processing

**6. Check stats:**
- Click extension icon
- Should show: "Memories: 3" (or similar)

**7. Test context restore:**
- Open NEW ChatGPT conversation
- Click extension icon
- Type: "react"
- Click "Restore Context"
- Context should appear in ChatGPT input box ✅

---

## ✅ Expected Behavior

### **When Ollama is Running:**
- ✅ Green dot: "● Ollama Connected"
- ✅ Auto-save works
- ✅ Context restore works
- ✅ Stats show memories

### **When Ollama is NOT Running:**
- ❌ Red dot: "● Ollama not connected"
- ❌ Save button shows error
- ❌ Restore button shows error
- ⚠️ Message: "Please start Ollama"

**This is EXPECTED BEHAVIOR** - not a bug!

---

## 🎯 Why Ollama is Required

**This extension provides:**
- AI-powered summarization (Llama 3)
- Semantic vector embeddings (nomic-embed-text)
- 100% local processing (no cloud API)

**Without Ollama:**
- No AI summarization
- No vector embeddings
- Extension cannot function

**This is clearly stated in:**
- Extension description
- Installation instructions
- Popup UI

---

## 🔍 Verification Checklist

Before reviewing, verify:

- [ ] Ollama installed
- [ ] Models downloaded (`ollama list` shows llama3 and nomic-embed-text)
- [ ] Ollama server running (`ollama serve`)
- [ ] CORS configured (`OLLAMA_ORIGINS="*"`)
- [ ] Extension shows "Ollama Connected"
- [ ] Tested on ChatGPT or Claude
- [ ] Saved at least one conversation
- [ ] Context restore tested

---

## 📊 System Requirements

**Minimum:**
- 8 GB RAM
- 10 GB free disk space (for models)
- Windows 10, macOS 11, or Linux
- Chrome/Edge/Brave browser

**Recommended:**
- 16 GB RAM
- SSD storage
- Stable internet (for initial model download only)

---

## 🆘 Troubleshooting

### **"Ollama not connected" error:**

**Check:**
1. Is Ollama running? (`ollama serve` in terminal)
2. Is it on port 11434? (default)
3. CORS configured? (`OLLAMA_ORIGINS="*"`)
4. Firewall blocking? (allow localhost:11434)

**Test Ollama directly:**
```bash
curl http://localhost:11434/api/tags
```
Should return JSON with model list.

### **Models not found:**

```bash
ollama list
```
Should show:
- llama3
- nomic-embed-text

If missing, run:
```bash
ollama pull llama3
ollama pull nomic-embed-text
```

### **Processing fails:**

- Wait for models to download completely
- Check console (F12) for errors
- Verify Ollama logs (terminal running `ollama serve`)

---

## 📸 Screenshots of Correct Setup

**Ollama Running:**
```
Terminal showing:
> ollama serve
Ollama server starting...
Listening on http://localhost:11434
```

**Extension Connected:**
```
Popup showing:
● Ollama Connected (green)
Memories: 0
Topics: 0
```

**After Saving:**
```
Popup showing:
● Ollama Connected (green)
Memories: 3
Topics: 2
Tags: react (2), javascript (1)
```

---

## 🎯 For Reviewers

**This is a DESKTOP-ONLY extension that requires:**
1. Local LLM (Ollama) - FREE, open-source
2. Model downloads - One-time, ~5GB
3. Server running - `ollama serve`

**The "Ollama not connected" message is NOT a bug** - it's an informative error telling users they need to install/start Ollama.

**Similar to:**
- Docker extensions requiring Docker
- GitHub extensions requiring Git
- Database tools requiring a database

**This is CLEARLY documented in:**
- Chrome Web Store description
- Installation instructions (INSTALLATION.txt)
- README.md
- In-app error messages

---

## 📧 Contact for Testing Help

If you need assistance setting up Ollama for testing, please contact:
- Email: [your-email]
- GitHub Issues: [your-repo]/issues

We're happy to provide:
- Screen-sharing setup session
- Pre-configured test environment
- Video walkthrough

---

## ✅ Summary

**Setup time:** 5-10 minutes
**Requirements:** Ollama + models
**Cost:** FREE (all open-source)
**Works:** Yes, when properly configured
**Documentation:** Extensive and clear

**The extension is fully functional** when dependencies are installed, as described in all documentation.

---

**Thank you for reviewing AI Context Vault!** 🙏
