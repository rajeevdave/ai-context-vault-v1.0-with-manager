# Privacy Policy for AI Context Vault

**Last Updated:** February 15, 2026

## Overview

AI Context Vault ("the Extension") is committed to protecting your privacy. This extension operates entirely locally on your device and does not collect, transmit, or share any personal data with external servers.

## Data Collection

### What We DON'T Collect:
- ❌ No personal information
- ❌ No browsing history
- ❌ No chat conversations (except locally)
- ❌ No analytics or tracking
- ❌ No cookies
- ❌ No user accounts or authentication

### What We DO Store (Locally Only):
- ✅ Your ChatGPT conversation text (stored in your browser's IndexedDB)
- ✅ AI-generated summaries of your conversations
- ✅ Vector embeddings of your conversations
- ✅ Timestamps and tags

**Important:** All data is stored exclusively in your browser's local IndexedDB storage. This data never leaves your computer.

## Third-Party Services

### Ollama (Local Only)
The extension communicates with Ollama running on your local machine (localhost:11434). This is:
- ✅ Running on YOUR computer
- ✅ Processing data locally
- ✅ Not sending data to external servers

### No External APIs
The extension does NOT communicate with:
- ❌ Our servers (we don't have any)
- ❌ Analytics services
- ❌ Advertising networks
- ❌ Third-party data collectors

## Permissions Explained

The extension requests the following permissions:

### `storage`
- **Purpose:** Store extension settings
- **Scope:** Local browser storage only

### `activeTab`
- **Purpose:** Access the current ChatGPT tab to extract messages
- **Scope:** Only when you click the extension icon
- **Usage:** Read conversation text from ChatGPT page

### `scripting`
- **Purpose:** Inject context into ChatGPT input box
- **Scope:** Only on chat.openai.com and chatgpt.com

### Host Permissions (chat.openai.com, chatgpt.com)
- **Purpose:** Run the extension on ChatGPT pages
- **Scope:** Limited to OpenAI's ChatGPT domains only

## Data Security

### Local Storage
- All conversation data is stored in browser IndexedDB
- Data persists until you clear browser data or use "Clear All Memory" button
- No encryption is applied (data is on your local machine)

### Network Security
- No data transmitted over the internet
- Only local communication with Ollama (localhost)
- CORS configured for local-only access

## Your Rights

### Data Access
You can view all stored data:
- Open Chrome DevTools (F12)
- Navigate to Application → IndexedDB → ContextKeeperDB

### Data Deletion
You can delete all data at any time:
1. Click extension icon → "Clear All Memory" button
2. Or uninstall the extension
3. Or clear browser data in Chrome settings

### Data Portability
All data is stored in standard IndexedDB format and can be exported using browser developer tools.

## Children's Privacy

This extension does not collect any data from anyone, including children under 13. Since all processing is local, there are no age restrictions or COPPA concerns.

## Changes to Privacy Policy

We may update this privacy policy from time to time. Changes will be reflected in the "Last Updated" date above. Continued use of the extension after changes constitutes acceptance of the updated policy.

## Open Source

This extension is open source. You can review the complete source code to verify our privacy claims:
- [GitHub Repository Link - Add your link here]

## Contact

If you have questions about this privacy policy or the extension:
- Email: [Your email address]
- GitHub Issues: [Your GitHub repo issues link]

## Summary

**In Plain English:**
- ✅ Everything stays on YOUR computer
- ✅ We don't collect anything
- ✅ We don't track you
- ✅ No ads, no analytics, no telemetry
- ✅ Your conversations are private
- ✅ You control all your data

---

**Effective Date:** February 15, 2026
**Version:** 1.0
