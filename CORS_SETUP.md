# 🔐 CORS Configuration - CRITICAL SETUP STEP

## ⚠️ Why This is Required

By default, Ollama only accepts requests from the same machine (localhost). Browser extensions run in a different security context, so they need explicit permission to access Ollama.

**Without this configuration, you'll see: "Ollama Not Connected" ❌**

---

## 🛠️ How to Configure (One-Time Setup)

### **Windows**

**Option 1: Command Prompt (Recommended)**
```cmd
setx OLLAMA_ORIGINS "*"
```

**Option 2: PowerShell**
```powershell
[System.Environment]::SetEnvironmentVariable('OLLAMA_ORIGINS', '*', 'User')
```

**Important:** Close and reopen your terminal after running this command!

**To verify it worked:**
```cmd
echo %OLLAMA_ORIGINS%
```
Should output: `*`

---

### **macOS**

**For current session:**
```bash
export OLLAMA_ORIGINS="*"
ollama serve
```

**To make permanent (recommended):**

1. Open your shell config file:
   ```bash
   nano ~/.zshrc
   ```
   (or `~/.bash_profile` if using bash)

2. Add this line at the end:
   ```bash
   export OLLAMA_ORIGINS="*"
   ```

3. Save and close (Ctrl+X, then Y, then Enter)

4. Reload your shell:
   ```bash
   source ~/.zshrc
   ```

**To verify:**
```bash
echo $OLLAMA_ORIGINS
```
Should output: `*`

---

### **Linux**

**For current session:**
```bash
export OLLAMA_ORIGINS="*"
ollama serve
```

**To make permanent (recommended):**

1. Open your shell config file:
   ```bash
   nano ~/.bashrc
   ```

2. Add this line at the end:
   ```bash
   export OLLAMA_ORIGINS="*"
   ```

3. Save and close (Ctrl+X, then Y, then Enter)

4. Reload:
   ```bash
   source ~/.bashrc
   ```

**To verify:**
```bash
echo $OLLAMA_ORIGINS
```
Should output: `*`

---

## ✅ Testing the Configuration

### **Step 1: Start Ollama**
```bash
ollama serve
```

### **Step 2: Test in Browser**
Open your browser and go to:
```
http://localhost:11434/api/tags
```

You should see JSON with your models. ✅

### **Step 3: Test Extension**
1. Go to https://chat.openai.com
2. Click the Context Keeper extension icon
3. Should show: **● Ollama Connected** (green dot) ✅

---

## 🔍 What Does OLLAMA_ORIGINS Do?

`OLLAMA_ORIGINS` is an environment variable that tells Ollama which origins (websites/extensions) are allowed to connect to it.

**Values:**
- `*` = Allow all origins (easiest for local development)
- Specific origins = `"https://chat.openai.com,https://chatgpt.com"` (more secure but complex)

**Security Note:** Since Ollama runs locally on your machine and only listens on `localhost:11434`, setting `OLLAMA_ORIGINS="*"` is safe. External websites cannot access your local Ollama server - only your browser and extensions can.

---

## 🐛 Troubleshooting

### "Ollama Not Connected" after setting OLLAMA_ORIGINS

**Check 1: Verify environment variable is set**
```bash
# Windows
echo %OLLAMA_ORIGINS%

# Mac/Linux
echo $OLLAMA_ORIGINS
```
Should output: `*`

**Check 2: Restart terminal**
- Close ALL terminal windows
- Open a NEW terminal
- Run `ollama serve` again

**Check 3: Test browser access**
Open `http://localhost:11434/api/tags` in browser. Should show JSON.

**Check 4: Check console for errors**
1. On ChatGPT page, press F12
2. Click extension icon
3. Look for CORS errors in console

---

### Still not working on Windows?

Try **System Environment Variables** (more persistent):

1. Press **Windows + R**
2. Type `sysdm.cpl` and press Enter
3. Click **"Advanced"** tab
4. Click **"Environment Variables"**
5. Under **"User variables"**, click **"New"**
6. Variable name: `OLLAMA_ORIGINS`
7. Variable value: `*`
8. Click OK on all dialogs
9. **Restart your computer** (required for system variables)
10. Open terminal and run `ollama serve`

---

### Alternative: Use Ollama Config File (Advanced)

**Linux/Mac:**
Create or edit `~/.ollama/config.json`:
```json
{
  "origins": ["*"]
}
```

**Windows:**
Create or edit `%USERPROFILE%\.ollama\config.json`:
```json
{
  "origins": ["*"]
}
```

Then restart Ollama.

---

## 📋 Quick Reference

| OS | Command | Config File |
|----|---------|-------------|
| Windows | `setx OLLAMA_ORIGINS "*"` | `%USERPROFILE%\.ollama\config.json` |
| macOS | Add to `~/.zshrc` | `~/.ollama/config.json` |
| Linux | Add to `~/.bashrc` | `~/.ollama/config.json` |

---

## 🔒 Security Considerations

**Q: Is setting OLLAMA_ORIGINS="*" safe?**

A: Yes, for local use. Here's why:
- Ollama only listens on `localhost:11434` (not accessible from internet)
- Only local applications can connect
- Your browser and extensions are local applications
- External websites cannot reach `localhost`

**Q: Can I be more restrictive?**

A: Yes, but it's complex. You'd need:
```bash
OLLAMA_ORIGINS="chrome-extension://YOUR_EXTENSION_ID,https://chat.openai.com"
```

The extension ID changes with each installation, making this impractical.

**Q: What if I'm worried about security?**

A: You can:
1. Only run `ollama serve` when using the extension
2. Stop Ollama when not in use: `Ctrl+C` in the terminal
3. Use a firewall to block port 11434 from external access (though it already only listens on localhost)

---

## ✅ Success Checklist

Before proceeding with the extension:

- [ ] Environment variable `OLLAMA_ORIGINS` is set to `*`
- [ ] Terminal restarted after setting variable
- [ ] `ollama serve` is running
- [ ] `http://localhost:11434/api/tags` shows JSON in browser
- [ ] Extension shows green "Ollama Connected" status

---

**This is a one-time setup. Once configured, you'll only need to run `ollama serve` in the future!**

---

## 🆘 Need Help?

If you're still stuck after following this guide:

1. Check what `echo $OLLAMA_ORIGINS` (Mac/Linux) or `echo %OLLAMA_ORIGINS%` (Windows) returns
2. Share the exact error message from browser console (F12)
3. Verify Ollama version: `ollama --version`
4. Try restarting your computer (Windows especially)

---

**Version 1.0** | Last Updated: February 15, 2026
