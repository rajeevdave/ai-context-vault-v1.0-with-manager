# 🔄 Processing Recovery Guide

## Problem: Extension Hangs After Browser Shutdown

If you close your browser while processing, the service worker gets stuck.

## ✅ Automatic Recovery (v1.0+)

**Built-in recovery:**
- Timeout after 5 minutes
- Recovery on browser restart
- Health check every 60 seconds

## 🚨 Quick Fix

**Reload Extension:**
1. chrome://extensions/
2. Find "AI Context Vault"
3. Click RELOAD
4. Done!

## 🛡️ Prevention

**Wait for processing to complete before closing browser**
- Small (6 msgs): ~30 sec
- Medium (12 msgs): ~1 min  
- Large (20+ msgs): ~3 min

Check popup for "Processing in Background" banner.

## Summary

**Stuck = Reload extension**
**Your memories are always safe** (stored in IndexedDB)
