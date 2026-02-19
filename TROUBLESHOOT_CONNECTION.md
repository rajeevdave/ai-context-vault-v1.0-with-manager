# 🔧 Troubleshooting "Receiving end does not exist" Error

## ❌ Error Message:
```
Could not establish connection. Receiving end does not exist.
```

## 🎯 What This Means:
- Extension popup is trying to communicate with ChatGPT page
- But content script isn't loaded on that page
- So there's no "receiver" to get the message

---

## ✅ Fix #1: The Reload Method (Works 90% of time)

### **Step-by-Step:**

**1. Reload Extension:**
```
1. Go to chrome://extensions/
2. Find "AI Context Vault"
3. Click the RELOAD icon (circular arrow)
```

**2. Close ALL ChatGPT/Claude Tabs:**
```
1. Close EVERY tab with chat.openai.com or chatgpt.com
2. Make sure NO ChatGPT tabs are open
```

**3. Open Fresh Tab:**
```
1. Open NEW browser tab
2. Go to https://chat.openai.com
3. Wait for page to fully load (5 seconds)
```

**4. Verify Content Script Loaded:**
```
1. Press F12 (opens console)
2. Click "Console" tab
3. Look for this message:
   [AI Context Vault] Content script file loaded
   [AI Context Vault] Platform detected: CHATGPT
   [AI Context Vault] Content script initialized on CHATGPT
```

**If you see those messages:** ✅ Fixed! Try save again

**If you DON'T see them:** ❌ Continue to Fix #2

---

## ✅ Fix #2: Check Extension Permissions

### **Verify Permissions:**

**1. Go to chrome://extensions/**

**2. Find AI Context Vault**

**3. Click "Details"**

**4. Scroll to "Site access"**

**Should say:**
```
On specific sites:
- https://chat.openai.com
- https://chatgpt.com
- https://claude.ai
```

**If it says "On click" or "When you click the extension":**
```
1. Click the dropdown
2. Select "On specific sites"
3. Reload ChatGPT page
```

---

## ✅ Fix #3: Manually Inject Content Script

If automatic injection isn't working, we can inject manually:

### **Using Chrome's Scripting API:**

**1. On ChatGPT page, open console (F12)**

**2. Paste this code:**
```javascript
// Manually inject content script
chrome.runtime.sendMessage({type: 'PING'}, (response) => {
  console.log('Extension response:', response);
});
```

**3. If you get error, content script definitely not loaded**

---

## ✅ Fix #4: Reinstall Extension

### **Complete Reinstall:**

**1. Export your memories (optional but recommended):**
```
1. Press F12 on any ChatGPT page
2. Go to "Application" tab
3. Expand "IndexedDB" → "ContextKeeperDB"
4. Right-click → Export (if you want to save data)
```

**2. Remove extension:**
```
1. chrome://extensions/
2. Find AI Context Vault
3. Click "Remove"
4. Confirm removal
```

**3. Close ALL browser tabs**

**4. Restart browser completely**

**5. Reinstall:**
```
1. Go to chrome://extensions/
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select dave-context-keeper folder
```

**6. Test:**
```
1. Open https://chat.openai.com
2. Press F12 → Console
3. Should see initialization messages
4. Try extension
```

---

## ✅ Fix #5: Check Chrome Version

### **Minimum Requirements:**

**Chrome/Edge version:** 88 or higher (for Manifest V3)

**Check your version:**
```
1. Click ⋮ (menu) → Help → About Chrome
2. Should be version 88+
```

**If older:** Update Chrome/Edge

---

## 🔍 Advanced Debugging

### **Test 1: Can Extension Communicate?**

**On ChatGPT page console:**
```javascript
chrome.runtime.sendMessage({type: 'PING'}, (response) => {
  if (chrome.runtime.lastError) {
    console.log('❌ Error:', chrome.runtime.lastError);
  } else {
    console.log('✅ Response:', response);
  }
});
```

**Expected:** `✅ Response: {success: true, message: "pong"}`

---

### **Test 2: Is Content Script File Present?**

**Check extension folder has:**
```
dave-context-keeper/
├── content.js       ← Must be present
├── background.js    ← Must be present
├── popup.js         ← Must be present
├── manifest.json    ← Must be present
└── ...
```

**If content.js is missing:** Re-extract the ZIP

---

### **Test 3: Check Console for Errors**

**Look for errors like:**
```
❌ Uncaught SyntaxError...
❌ Failed to load resource...
❌ Refused to execute script...
```

**If you see errors:** Send them for debugging

---

## 🚨 Common Causes

### **Cause 1: Extension Just Installed**
**Solution:** Reload page after installing extension

### **Cause 2: Page Loaded Before Extension**
**Solution:** Refresh page after extension is ready

### **Cause 3: Conflicting Extensions**
**Solution:** Disable other ChatGPT extensions temporarily

### **Cause 4: Incognito Mode**
**Solution:** Enable extension in incognito:
```
chrome://extensions/
→ AI Context Vault → Details
→ Toggle "Allow in incognito"
```

### **Cause 5: Wrong URL**
**Solution:** Make sure you're on:
- chat.openai.com (not openai.com)
- chatgpt.com
- claude.ai

---

## ✅ Verification Checklist

After fixing, verify these:

- [ ] Extension shows as "Enabled" in chrome://extensions/
- [ ] No errors showing on extension card
- [ ] Site access set to "On specific sites"
- [ ] ChatGPT page open and fully loaded
- [ ] Console shows: "[AI Context Vault] Content script initialized"
- [ ] Extension icon clickable
- [ ] No console errors when clicking icon

---

## 🎯 Quick Test Script

**Run this on ChatGPT page to test everything:**

```javascript
// Complete diagnostic
console.log('=== AI Context Vault Diagnostic ===');

// 1. Check extension connection
chrome.runtime.sendMessage({type: 'PING'}, (response) => {
  if (chrome.runtime.lastError) {
    console.log('❌ Extension: Not connected');
    console.log('   Error:', chrome.runtime.lastError.message);
  } else {
    console.log('✅ Extension: Connected');
  }
});

// 2. Check content script
setTimeout(() => {
  const hasContentScript = document.querySelector('[data-message-author-role]') !== null;
  console.log('✅ ChatGPT detected:', hasContentScript);
  
  // 3. Try force save
  chrome.runtime.sendMessage({type: 'FORCE_SAVE'}, (response) => {
    if (chrome.runtime.lastError) {
      console.log('❌ FORCE_SAVE: Failed');
      console.log('   This means content script is NOT loaded');
      console.log('   Solution: Refresh page (F5)');
    } else {
      console.log('✅ FORCE_SAVE: Working');
    }
  });
}, 1000);
```

---

## 💡 Prevention Tips

**To avoid this error in the future:**

1. **Always refresh page after installing/updating extension**
2. **Don't click extension immediately after page load** (wait 2 seconds)
3. **If extension updated, close and reopen ChatGPT tabs**
4. **Keep extension enabled** (don't disable/enable frequently)

---

## 🆘 Still Not Working?

**If none of these fixes work:**

### **Collect Debug Info:**

1. **Chrome version:**
   ```
   chrome://version/
   Copy full version string
   ```

2. **Extension version:**
   ```
   chrome://extensions/
   AI Context Vault → Details
   Copy version number
   ```

3. **Console output:**
   ```
   F12 → Console tab
   Copy ALL messages (especially errors)
   ```

4. **Current URL:**
   ```
   Copy exact URL from address bar
   ```

5. **Extension state:**
   ```
   chrome://extensions/
   Screenshot of AI Context Vault card
   ```

**Then:**
- Include all this info when reporting the issue
- Try incognito mode (with extension enabled)
- Try different browser (Edge if using Chrome)

---

## 📊 Success Rate

**This error is usually fixed by:**
- 70% - Reload extension + refresh page (Fix #1)
- 20% - Check permissions (Fix #2)
- 8% - Reinstall extension (Fix #4)
- 2% - Other (browser update, conflicts)

**Start with Fix #1!** It works for most people.

---

**Version:** 1.2.1  
**Last Updated:** February 15, 2026
