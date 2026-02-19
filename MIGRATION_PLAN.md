# 📦 Data Migration Plan (Dev → Production)

## Problem: Extension ID Changes

When moving from development (Load unpacked) to Chrome Web Store, the extension ID changes, making old data inaccessible.

## Solution: One-Time Migration

### Option 1: Export/Import Feature (Recommended)

**Before publishing, add these features:**

**Export Data:**
```javascript
// In popup.js - Add export button
async function exportMemories() {
  const memories = await getAllMemories();
  const data = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    memories: memories
  };
  
  const blob = new Blob([JSON.stringify(data)], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `ai-context-vault-backup-${Date.now()}.json`;
  a.click();
}
```

**Import Data:**
```javascript
// In popup.js - Add import button
async function importMemories(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  
  for (const memory of data.memories) {
    await saveMemory(memory);
  }
  
  alert(`Imported ${data.memories.length} memories!`);
}
```

### Option 2: User Instructions

**Tell users:**
1. Before installing from Chrome Web Store
2. Export your data (if dev version)
3. Install store version
4. Import your data

## For Regular Updates

**Good news:** Once published, the store ID never changes!
- v1.0 → v1.1: Same ID ✅
- v1.1 → v1.2: Same ID ✅
- v1.2 → v2.0: Same ID ✅

All future updates preserve data automatically.
