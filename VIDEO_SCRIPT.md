# Video Demonstration Script
## AI Context Vault - Chrome Web Store Review

**Duration:** 8-10 minutes
**Format:** Screen recording with narration
**Resolution:** 1920x1080 minimum

---

## 🎬 SCENE 1: Introduction (30 seconds)

**Screen:** Chrome browser, fresh install

**Narration:**
```
"Hello, this is a demonstration of AI Context Vault for 
Chrome Web Store review.

Extension version: 1.0.0
Chrome version: [show current version]
Date: [current date]

This extension provides LOCAL AI-powered memory for ChatGPT 
and Claude using Ollama, a free open-source AI platform.

The key feature is 100% local processing - no cloud APIs, 
no data transmission, complete privacy.

Let me demonstrate both scenarios: without Ollama and with 
Ollama running."
```

**Show on screen:**
- Extension version in chrome://extensions/
- Chrome version in chrome://version/
- Extension popup briefly

---

## 🎬 SCENE 2: Without Ollama (2 minutes)

**Screen:** Extension popup, developer console

**Narration:**
```
"First, let's see what happens when Ollama is NOT installed 
or running - this is what reviewers encountered."
```

**Actions:**
1. Make sure Ollama is NOT running (close if open)
2. Click extension icon
3. **Show:** Red dot "❌ Ollama not connected"

**Narration:**
```
"As you can see, the extension shows 'Ollama not connected' 
with a red indicator. This is EXPECTED BEHAVIOR when Ollama 
is not running.

This is similar to how Docker extensions show 'Docker not 
running' or database tools show 'Database not connected'.

Let me show you the console to demonstrate the connection error."
```

**Actions:**
4. Open Developer Console (F12)
5. Click "Save Current Chat" button
6. **Show:** Console errors about connection refused

**Narration:**
```
"You can see ERR_CONNECTION_REFUSED - this is because Ollama 
is not running. This is not a bug - it's expected.

The extension REQUIRES Ollama by design, for local AI processing.

Now let me show you the proper setup."
```

---

## 🎬 SCENE 3: Installing Ollama (3 minutes)

**Screen:** Browser, terminal, Ollama website

**Narration:**
```
"Now I'll demonstrate the complete Ollama setup process. 
This takes about 5 minutes total."
```

### **Step 3A: Download Ollama**

**Actions:**
1. Navigate to https://ollama.ai
2. Show download page
3. Download for your OS (Windows/Mac/Linux)

**Narration:**
```
"Ollama is free and open-source, available at ollama.ai.
I'm downloading the [Windows/Mac/Linux] version.
[Wait for download]
Installation is straightforward..."
```

### **Step 3B: Install & Configure**

**Actions:**
4. Install Ollama (show installation screen if possible)
5. Open terminal/command prompt
6. Run: `ollama --version` (show it's installed)

**Narration:**
```
"Ollama is now installed. Now I need to download the AI models 
the extension uses: Llama 3 for summarization and nomic-embed-text 
for embeddings.

These are one-time downloads, about 5GB total."
```

### **Step 3C: Download Models**

**Actions:**
7. Run: `ollama pull llama3`
8. Show download progress
9. Run: `ollama pull nomic-embed-text`
10. Show download progress

**Narration:**
```
"This download takes a few minutes depending on internet speed.
[Fast-forward through download if needed]

Now, the CRITICAL step that reviewers encountered: CORS configuration.

Ollama blocks browser extension requests by default for security.
We need to tell Ollama to allow extension connections."
```

### **Step 3D: CORS Configuration**

**Actions:**
11. Show terminal clearly
12. **Windows:** Run `setx OLLAMA_ORIGINS "*"`
13. **Mac/Linux:** Run `export OLLAMA_ORIGINS="*"`
14. Show command output

**Narration:**
```
"I'm setting the OLLAMA_ORIGINS environment variable to allow 
extension requests. This is standard for browser extensions 
accessing local services.

This is SAFE - it only affects localhost communication, not 
internet access.

Important: I need to restart the terminal for this to take effect."
```

### **Step 3E: Start Ollama**

**Actions:**
15. **Close and reopen terminal** (show this clearly)
16. Run: `ollama serve`
17. **Show output:** "Listening on http://localhost:11434"

**Narration:**
```
"Ollama is now running and accepting connections from extensions.
You can see it's listening on localhost port 11434.

Now let's test the extension."
```

---

## 🎬 SCENE 4: Extension Working (4 minutes)

**Screen:** Extension popup, ChatGPT, developer tools

### **Step 4A: Connection Success**

**Actions:**
1. Click extension icon
2. **Show:** Green dot "✅ Ollama Connected"

**Narration:**
```
"Excellent! The extension now shows 'Ollama Connected' with 
a green indicator.

This confirms the connection is working. Let's test the actual 
functionality."
```

### **Step 4B: Save Conversation**

**Actions:**
3. Navigate to https://chat.openai.com
4. Start a new conversation
5. Have a conversation (6+ messages):
   ```
   You: "What is React?"
   ChatGPT: [wait for response]
   You: "How do hooks work?"
   ChatGPT: [wait for response]
   You: "Show me a useState example"
   ChatGPT: [wait for response]
   ```

**Narration:**
```
"I'm having a conversation with ChatGPT about React.
The extension automatically monitors the page.

After 6 messages (3 exchanges), it will automatically save 
and process this conversation using Ollama.

Watch the extension popup..."
```

**Actions:**
6. Click extension icon
7. **Show:** Yellow banner "Processing in Background"
8. **Show:** Processing progress updates

**Narration:**
```
"You can see it's processing the conversation. Ollama is:
1. Generating a summary using Llama 3
2. Extracting topics
3. Creating vector embeddings using nomic-embed-text

All of this happens locally on my machine.

Let me show the Ollama terminal output..."
```

**Actions:**
9. Switch to terminal running `ollama serve`
10. **Show:** Ollama processing logs

**Narration:**
```
"You can see Ollama is processing the requests from the extension.
All local, no internet transmission.

Let's wait for processing to complete..."
```

**Actions:**
11. Wait for processing (1-2 minutes, can speed up video)
12. Refresh extension popup
13. **Show:** "Memories: 3" (or similar)
14. **Show:** Topics showing "react", "javascript", "hooks"

**Narration:**
```
"Perfect! The conversation has been processed and saved.
We now have 3 memory chunks stored locally in the browser's 
IndexedDB.

Let me verify the data is stored locally..."
```

### **Step 4C: Verify Local Storage**

**Actions:**
15. Open DevTools (F12)
16. Application tab → IndexedDB → ContextKeeperDB
17. **Show:** Stored memories with summaries and embeddings

**Narration:**
```
"Here's the IndexedDB storage showing our memories.
You can see the summaries, embeddings (768-dimension vectors), 
and tags - all stored locally in the browser.

No cloud storage, no external servers."
```

### **Step 4D: Context Restore**

**Actions:**
18. Open NEW ChatGPT conversation (blank page)
19. Click extension icon
20. Type search query: "react"
21. Click "Restore Context"

**Narration:**
```
"Now let's test context restoration.
I'm opening a fresh ChatGPT conversation and searching for 'react'."
```

**Actions:**
22. **Show:** Extension searching
23. **Show:** Context appearing in ChatGPT input box

**Narration:**
```
"Excellent! The extension found relevant memories and injected 
them into the input box.

You can see the context includes our previous React discussion 
with relevance scores and dates.

Now ChatGPT has access to this past conversation."
```

**Actions:**
24. Add a question below the context: "How do I optimize this?"
25. Send to ChatGPT
26. **Show:** ChatGPT responding with context awareness

**Narration:**
```
"ChatGPT is now responding with full awareness of the previous 
conversation. The memory system is working perfectly.

Let me show the network tab to prove no data is being transmitted."
```

### **Step 4E: Privacy Verification**

**Actions:**
27. Open DevTools Network tab
28. Filter: Show only network requests
29. Refresh page, use extension
30. **Show:** Only localhost:11434 requests (no external servers)

**Narration:**
```
"Looking at the network activity, you can see ONLY localhost 
requests to Ollama on port 11434.

No requests to external servers.
No API calls.
No data transmission.

Complete privacy - everything stays on this machine."
```

---

## 🎬 SCENE 5: Memory Management (1 minute)

**Actions:**
1. Click extension → "Manage Memories"
2. **Show:** Memory manager page
3. **Show:** List of saved memories
4. **Show:** Search functionality
5. **Show:** Delete button

**Narration:**
```
"The extension also includes a memory manager where users can:
- View all saved conversations
- Search through memories
- Delete individual or bulk memories
- See storage statistics

All stored locally in IndexedDB."
```

---

## 🎬 SCENE 6: Conclusion (1 minute)

**Screen:** Extension popup, summary slide

**Narration:**
```
"To summarize:

WITHOUT OLLAMA:
- Extension shows 'not connected' - expected behavior
- Similar to Docker extensions without Docker

WITH OLLAMA:
- Setup: 5 minutes one-time
- Connection: Successful after CORS config
- Functionality: All features working perfectly
- Privacy: 100% local, no data transmission
- Storage: Browser IndexedDB, not cloud

The localhost requirement is BY DESIGN for privacy and local AI.

This follows the same pattern as other approved extensions:
- Docker extensions require Docker
- Database tools require local databases
- Jupyter extensions require Jupyter Server

Our users SPECIFICALLY CHOOSE this extension for local processing.

The extension delivers exactly what it promises: local, private,
AI-powered memory for ChatGPT and Claude.

Thank you for reviewing AI Context Vault.

Extension version: 1.0.0
Complete documentation included in package.
"
```

**Show on screen:**
- Extension version
- "✅ Ollama Connected"
- Memory stats
- Privacy benefits summary

---

## 📋 VIDEO CHECKLIST

Before recording:
- [ ] Fresh Chrome profile
- [ ] Ollama NOT installed initially
- [ ] Extension installed
- [ ] Screen recording software ready
- [ ] Microphone tested
- [ ] Script reviewed

During recording:
- [ ] Show version numbers clearly
- [ ] Show CORS configuration step
- [ ] Show terminal output
- [ ] Show IndexedDB storage
- [ ] Show Network tab (no external requests)
- [ ] Demonstrate all features
- [ ] Keep narration clear and slow

After recording:
- [ ] Edit for clarity (can speed up downloads)
- [ ] Add text overlays for key points
- [ ] Export at 1920x1080
- [ ] Upload to YouTube (unlisted)
- [ ] Test playback
- [ ] Share link with Chrome Web Store

---

## 🎥 RECORDING TIPS

**Software recommendations:**
- OBS Studio (free)
- Camtasia (paid)
- Loom (easy, web-based)

**Settings:**
- 1920x1080 minimum
- 30fps minimum
- Clear audio (test microphone)
- No background noise

**Editing:**
- Speed up long downloads (2x)
- Add text callouts for key points
- Keep under 15 minutes total
- Add chapters/timestamps in description

---

## 📤 SUBMISSION

**YouTube upload:**
- Title: "AI Context Vault - Chrome Web Store Demo"
- Visibility: Unlisted
- Description: Include timestamp chapters
- Link: Provide to Chrome Web Store review team

**Chapters for description:**
```
0:00 Introduction
0:30 Without Ollama (Expected Behavior)
2:30 Installing Ollama
3:30 CORS Configuration (Critical Step)
4:00 Extension Connected
5:00 Save Conversation Demo
7:00 Context Restore Demo
8:30 Privacy Verification
9:30 Conclusion
```
