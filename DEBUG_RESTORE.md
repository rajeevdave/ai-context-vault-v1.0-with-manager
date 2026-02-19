# 🐛 Debugging Context Restore Issues

## Problem: Context Not Appearing in Input Box

If you click "Restore Context" but nothing appears in the ChatGPT/Claude input box, follow these debugging steps:

---

## 🔍 Step 1: Check Console Logs

### **Open Browser Console:**
1. On ChatGPT/Claude page, press **F12**
2. Click **Console** tab
3. Click "Restore Context" in extension
4. Watch for logs

### **What to Look For:**

**✅ Success looks like:**
```
[AI Context Vault] Attempting to inject context on CHATGPT
[AI Context Vault] Context length: 523 characters
[AI Context Vault] Looking for selector: #prompt-textarea, textarea[placeholder*="Message"], textarea
[AI Context Vault] Found input element: TEXTAREA
[AI Context Vault] Injecting into TEXTAREA
[AI Context Vault] ✅ Context injected successfully into CHATGPT
[AI Context Vault] Current value length: 523
```

**❌ Failure looks like:**
```
[AI Context Vault] Could not find input element on CHATGPT
[AI Context Vault] Tried selector: #prompt-textarea, textarea...
[AI Context Vault] Found 0 possible input elements
```

---

## 🔧 Step 2: Check Popup Console

### **Open Extension Popup Console:**
1. Click extension icon
2. Right-click anywhere in popup
3. Click "Inspect"
4. Go to **Console** tab
5. Click "Restore Context"

### **What to Look For:**

**✅ Success:**
```
[Popup] Searching for: react
[Popup] Search response: {success: true, results: Array(4)}
[Popup] Found results: 4
[Popup] Relevant results after filtering: 4
[Popup] Context text length: 523
[Popup] Current tab URL: https://chat.openai.com/...
[Popup] Injecting context into tab: 123456
[Popup] Injection response: {success: true}
```

**❌ Failure:**
```
[Popup] Injection response: {success: false}
// OR
[Popup] Error: Could not find input element
```

---

## 🎯 Step 3: Common Issues & Solutions

### **Issue 1: "Could not find input element"**

**Cause:** ChatGPT/Claude UI changed, or input box not visible

**Solutions:**

**A. Click in input box first:**
1. Click in ChatGPT/Claude input box
2. THEN click "Restore Context"

**B. Refresh the page:**
1. Reload ChatGPT/Claude tab (F5)
2. Wait for page to fully load
3. Try "Restore Context" again

**C. Check if input exists:**
```javascript
// Paste in console:
document.querySelector('#prompt-textarea')
// Should return: <textarea id="prompt-textarea">
```

If it returns `null`, the selector is wrong (UI changed).

---

### **Issue 2: Memories found but not injecting**

**Cause:** URL check failing or injection failing

**Check current URL:**
1. In console, type:
```javascript
window.location.href
```

2. Should be:
   - `https://chat.openai.com/...` OR
   - `https://chatgpt.com/...` OR
   - `https://claude.ai/...`

**If different:** Navigate to correct URL

---

### **Issue 3: "No relevant memories found"**

**Cause:** Similarity too low or no memories saved

**Check similarity scores:**
Look in background console for:
```
[Background] Top results: [{score: '0.530', ...}]
```

**If scores are low (<0.3):**
1. Try broader search terms
2. Lower MIN_SIMILARITY in popup.js:
```javascript
MIN_SIMILARITY: 0.2  // Default: 0.3
```

**If no results at all:**
- No memories saved yet
- Click "Save Now" first
- Wait for processing to complete

---

### **Issue 4: Context appears then disappears**

**Cause:** ChatGPT/Claude clearing the input

**Solution:**
1. Click in input box BEFORE restoring
2. Don't click elsewhere after injection
3. Immediately start typing your question

---

### **Issue 5: Wrong platform detected**

**Check platform detection:**
```javascript
// In console:
window.location.hostname
// Should return: "chat.openai.com" or "claude.ai"
```

**If wrong:**
- Make sure you're on the actual ChatGPT/Claude site
- Not a different chat interface

---

## 🛠️ Step 4: Manual Testing

### **Test 1: Can you find the input?**

**In console, try:**
```javascript
// For ChatGPT:
const input = document.querySelector('#prompt-textarea');
console.log('Found:', input);

// For Claude:
const input = document.querySelector('div[contenteditable="true"]');
console.log('Found:', input);
```

**If `null`:** UI has changed, need to update selectors

---

### **Test 2: Can you manually inject?**

**In console, try:**
```javascript
// For ChatGPT:
const input = document.querySelector('#prompt-textarea');
input.value = "TEST INJECTION";
input.dispatchEvent(new Event('input', { bubbles: true }));

// For Claude:
const input = document.querySelector('div[contenteditable="true"]');
input.textContent = "TEST INJECTION";
input.dispatchEvent(new Event('input', { bubbles: true }));
```

**If it works:** Extension should work too  
**If it doesn't:** UI structure changed

---

### **Test 3: Is content script loaded?**

**In console, check:**
```javascript
// Should see this in console when page loads:
[AI Context Vault] Content script initialized on CHATGPT
```

**If not seeing this:**
1. Check chrome://extensions/
2. Make sure extension is enabled
3. Reload the ChatGPT/Claude tab

---

## 📊 Step 5: Check Extension State

### **Verify Extension is Active:**

1. Go to `chrome://extensions/`
2. Find "AI Context Vault"
3. Check:
   - ✅ Extension is **enabled**
   - ✅ No errors shown
   - ✅ "Errors" button has 0 errors

### **Check Service Worker:**

1. In `chrome://extensions/`
2. Click "service worker" under AI Context Vault
3. Look for errors in console

---

## 🔄 Step 6: Reset and Retry

### **Quick Reset:**

1. **Reload extension:**
   - chrome://extensions/
   - Click reload icon on AI Context Vault

2. **Reload ChatGPT/Claude tab:**
   - Press F5
   - Wait for full load

3. **Try restore again:**
   - Click extension icon
   - Enter query
   - Click "Restore Context"

---

## 📝 Step 7: Collect Debug Info

If still not working, collect this info:

**1. Browser & Platform:**
```
Browser: Chrome / Edge / Brave
Version: [check Help → About]
OS: Windows / Mac / Linux
```

**2. URL:**
```
Current page: [copy full URL]
```

**3. Console Logs:**
```
[Copy all logs from both:
 - ChatGPT page console (F12)
 - Extension popup console (right-click popup → Inspect)]
```

**4. Extension Version:**
```
chrome://extensions/ → AI Context Vault → Version
```

**5. What happens:**
```
- Click "Restore Context"
- What do you see? (error message, nothing, etc.)
- What's in console?
```

---

## 🎯 Most Common Fix

**90% of the time, this fixes it:**

1. **Refresh ChatGPT/Claude page** (F5)
2. **Click IN the input box** (make it active)
3. **Then click "Restore Context"**

**Why this works:**
- Ensures page is fully loaded
- Input box is present in DOM
- Focus makes injection more reliable

---

## 🔧 Advanced Debugging

### **Check if selector needs updating:**

**Current selectors:**

**ChatGPT:**
```javascript
inputBox: '#prompt-textarea, textarea[placeholder*="Message"], textarea'
```

**Claude:**
```javascript
inputBox: 'div[contenteditable="true"][role="textbox"], fieldset div[contenteditable="true"]'
```

**To find new selector:**
1. Right-click input box
2. Click "Inspect"
3. Note the element's id/class/attributes
4. Update selector in content.js

---

## ✅ Success Checklist

When it works, you'll see:

- [ ] Popup shows "Searching memory..."
- [ ] Popup shows "✅ Injected X relevant memories!"
- [ ] Popup closes automatically
- [ ] ChatGPT/Claude input box has text starting with "[Context from previous..."
- [ ] Text includes your memories with dates and relevance scores
- [ ] Cursor is in the input box, ready to type

---

## 🆘 Still Not Working?

### **Last Resort:**

**1. Uninstall and reinstall:**
```
1. chrome://extensions/
2. Remove AI Context Vault
3. Close all ChatGPT/Claude tabs
4. Reload extension (Load unpacked)
5. Open fresh ChatGPT/Claude tab
6. Try again
```

**2. Check ChatGPT/Claude UI:**
- Has the UI changed recently?
- Are you using a new version?
- Try incognito mode (disable other extensions)

**3. Report issue:**
- Include debug info from Step 7
- Specify exact steps to reproduce
- Include screenshot if helpful

---

**Most issues are solved by Step 1-3.** Start there! 🚀
