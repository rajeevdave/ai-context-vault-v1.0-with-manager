# ⚠️ CRITICAL: Chrome Web Store Reviewers - ERR_CONNECTION_REFUSED Fix

## The Problem: CORS Blocking Extension → Ollama Communication

**Error you're seeing:** `ERR_CONNECTION_REFUSED` or `Failed to fetch`

**Why:** Chrome blocks localhost connections from extensions by default (CORS policy)

**Solution:** Configure Ollama to allow extension connections (30 seconds)

---

## 🚀 QUICK FIX (Choose Your OS):

### **Windows:**

**1. Open PowerShell as Administrator**

**2. Run this command:**
```powershell
setx OLLAMA_ORIGINS "*"
```

**3. IMPORTANT: Close and restart your terminal**

**4. Start Ollama:**
```powershell
ollama serve
```

**5. Test extension - should now show "● Ollama Connected" ✅**

---

### **macOS:**

**1. Open Terminal**

**2. Run these commands:**
```bash
export OLLAMA_ORIGINS="*"
echo 'export OLLAMA_ORIGINS="*"' >> ~/.zshrc
```

**3. Start Ollama:**
```bash
ollama serve
```

**4. Test extension - should now show "● Ollama Connected" ✅**

---

### **Linux:**

**1. Open Terminal**

**2. Run these commands:**
```bash
export OLLAMA_ORIGINS="*"
echo 'export OLLAMA_ORIGINS="*"' >> ~/.bashrc
```

**3. Start Ollama:**
```bash
ollama serve
```

**4. Test extension - should now show "● Ollama Connected" ✅**

---

## 🔍 Verify CORS is Working:

**After setting OLLAMA_ORIGINS, test with:**

```bash
# Start Ollama
ollama serve

# In another terminal, test:
curl http://localhost:11434/api/tags
```

**Should return JSON with model list.**

---

## 🎯 Why This Happens:

**Default Ollama behavior:**
- Ollama blocks browser extension requests (CORS policy)
- This is for security
- Must explicitly allow extension origins

**What OLLAMA_ORIGINS="*" does:**
- Tells Ollama to accept requests from extensions
- Only affects localhost (still secure)
- Standard configuration for browser extensions

---

## 📋 Complete Review Testing Checklist:

### **Setup (one-time, 5 minutes):**

- [ ] Install Ollama from https://ollama.ai
- [ ] Download models:
  ```bash
  ollama pull llama3
  ollama pull nomic-embed-text
  ```
- [ ] **Set CORS:** `setx OLLAMA_ORIGINS "*"` (Windows) or `export OLLAMA_ORIGINS="*"` (Mac/Linux)
- [ ] **Restart terminal**
- [ ] Start Ollama: `ollama serve`

### **Test Extension:**

- [ ] Install extension
- [ ] Go to https://chat.openai.com
- [ ] Click extension icon
- [ ] Should show: **"● Ollama Connected"** (green dot)
- [ ] Have 6+ message conversation
- [ ] Extension auto-saves (yellow banner)
- [ ] Check stats: Memories should increase
- [ ] Open new chat
- [ ] Test restore: Search → inject context
- [ ] ✅ All features working

---

## 🚨 Common Issues:

### **Issue 1: Still shows "Not Connected" after CORS setup**

**Check:**
```bash
# Is Ollama running?
curl http://localhost:11434/api/tags

# Should return JSON. If "connection refused":
ollama serve
```

### **Issue 2: "Failed to fetch" error**

**Solution:**
1. Close Ollama completely
2. Set OLLAMA_ORIGINS again
3. Restart terminal
4. Run `ollama serve` again

### **Issue 3: Models not found**

**Check models:**
```bash
ollama list
```

**Should show:**
- llama3
- nomic-embed-text

**If missing:**
```bash
ollama pull llama3
ollama pull nomic-embed-text
```

---

## 🎥 Video Tutorial:

**We can provide a screen recording** showing:
1. CORS setup (30 seconds)
2. Testing extension (2 minutes)
3. All features working

**Contact us if needed.**

---

## 📊 What You Should See:

### **Before CORS Setup:**
```
Extension Popup:
❌ Ollama not connected (red dot)
"Please start Ollama and configure CORS"
```

### **After CORS Setup:**
```
Extension Popup:
✅ Ollama Connected (green dot)
Memories: 0
Topics: 0
```

### **After Testing:**
```
Extension Popup:
✅ Ollama Connected (green dot)
Memories: 3
Topics: 2
Tags: react (2), javascript (1)
```

---

## 🔐 Security Note:

**Is OLLAMA_ORIGINS="*" safe?**

✅ **YES** - This only affects localhost communication
- Not exposed to internet
- Only allows local browser extensions
- Ollama still runs on localhost only
- Standard practice for extension development

---

## 💡 Alternative: Test Without Ollama

**If you prefer not to set up Ollama**, we can provide:
1. Pre-recorded demo video
2. Screenshot walkthrough
3. Live demo session via screen share

**However, the extension REQUIRES Ollama** to function (by design for privacy/local AI).

This is similar to:
- Docker extensions requiring Docker Desktop
- Git extensions requiring Git installation
- Database tools requiring database server

---

## 📧 Need Help?

**Contact for setup assistance:**
- Quick screen share session available
- Can provide pre-configured test environment
- Video walkthrough available

We understand this is an unusual requirement and we're happy to help with testing.

---

## ✅ Summary:

**Problem:** CORS blocking extension → Ollama
**Solution:** `setx OLLAMA_ORIGINS "*"` then restart
**Time:** 30 seconds
**Security:** Safe (localhost only)

**After CORS setup, extension works perfectly** as documented.

---

**This is a configuration issue, not a bug in the extension.**

The extension correctly requires Ollama (as documented), and Ollama requires CORS configuration for browser extensions (standard practice).
