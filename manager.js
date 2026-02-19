// Memory Manager Script

let allMemories = [];
let selectedIds = new Set();

// UI Elements
const elements = {
  memoryList: document.getElementById('memoryList'),
  searchInput: document.getElementById('searchInput'),
  selectAllBtn: document.getElementById('selectAllBtn'),
  deselectAllBtn: document.getElementById('deselectAllBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  deleteSelectedBtn: document.getElementById('deleteSelectedBtn'),
  bulkActions: document.getElementById('bulkActions'),
  bulkCount: document.getElementById('bulkCount'),
  totalMemories: document.getElementById('totalMemories'),
  selectedCount: document.getElementById('selectedCount'),
  totalSize: document.getElementById('totalSize')
};

/**
 * Load all memories
 */
async function loadMemories() {
  try {
    elements.memoryList.innerHTML = '<div class="loading">Loading memories...</div>';
    
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATS' });
    
    if (!response.success) {
      throw new Error('Failed to load memories');
    }

    // Get all memories
    const memoriesResponse = await chrome.runtime.sendMessage({
      type: 'SEARCH_MEMORIES',
      query: 'all', // Will return all with low threshold
      topK: 1000
    });

    if (memoriesResponse.success && memoriesResponse.results) {
      allMemories = memoriesResponse.results;
    } else {
      allMemories = [];
    }

    updateStats();
    renderMemories(allMemories);
  } catch (error) {
    console.error('Error loading memories:', error);
    elements.memoryList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <p>Error loading memories</p>
        <p style="font-size: 12px; margin-top: 8px;">${error.message}</p>
      </div>
    `;
  }
}

/**
 * Render memories
 */
function renderMemories(memories) {
  if (memories.length === 0) {
    elements.memoryList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>No memories saved yet</p>
        <p style="font-size: 12px; margin-top: 8px;">Start chatting with ChatGPT or Claude to build your memory vault!</p>
      </div>
    `;
    return;
  }

  elements.memoryList.innerHTML = memories.map(memory => {
    const date = new Date(memory.timestamp).toLocaleDateString();
    const platform = memory.platform || 'ChatGPT';
    const text = memory.text || memory.summary || 'No content';
    const tags = memory.tags || [];
    const isSelected = selectedIds.has(memory.id);

    return `
      <div class="memory-item" data-id="${memory.id}">
        <input 
          type="checkbox" 
          class="memory-checkbox" 
          data-id="${memory.id}"
          ${isSelected ? 'checked' : ''}
        >
        <div class="memory-content">
          <div class="memory-header">
            <div class="memory-meta">
              <span class="memory-date">${date}</span>
              <span class="memory-platform">${platform}</span>
            </div>
            <div class="memory-actions">
              <button class="btn-small btn-delete" data-id="${memory.id}">Delete</button>
            </div>
          </div>
          <div class="memory-text">${text.substring(0, 200)}${text.length > 200 ? '...' : ''}</div>
          <div class="memory-tags">
            ${tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Add event listeners
  document.querySelectorAll('.memory-checkbox').forEach(checkbox => {
    checkbox.addEventListener('change', handleCheckboxChange);
  });

  document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', handleSingleDelete);
  });
}

/**
 * Update stats
 */
function updateStats() {
  elements.totalMemories.textContent = allMemories.length;
  elements.selectedCount.textContent = selectedIds.size;
  
  // Calculate storage size (rough estimate)
  const sizeBytes = allMemories.reduce((sum, m) => {
    return sum + (m.text?.length || 0) + (m.summary?.length || 0) + (768 * 4); // embedding is 768 floats
  }, 0);
  const sizeMB = (sizeBytes / 1024 / 1024).toFixed(2);
  elements.totalSize.textContent = sizeMB + ' MB';

  // Update bulk actions
  elements.bulkCount.textContent = selectedIds.size;
  if (selectedIds.size > 0) {
    elements.bulkActions.classList.add('active');
  } else {
    elements.bulkActions.classList.remove('active');
  }
}

/**
 * Handle checkbox change
 */
function handleCheckboxChange(event) {
  const id = parseInt(event.target.dataset.id);
  if (event.target.checked) {
    selectedIds.add(id);
  } else {
    selectedIds.delete(id);
  }
  updateStats();
}

/**
 * Handle single delete
 */
async function handleSingleDelete(event) {
  const id = parseInt(event.target.dataset.id);
  
  if (!confirm('Delete this memory? This cannot be undone.')) {
    return;
  }

  try {
    await chrome.runtime.sendMessage({
      type: 'DELETE_MEMORY',
      id: id
    });

    // Remove from UI
    allMemories = allMemories.filter(m => m.id !== id);
    selectedIds.delete(id);
    
    updateStats();
    renderMemories(allMemories);

    alert('Memory deleted successfully!');
  } catch (error) {
    alert('Error deleting memory: ' + error.message);
  }
}

/**
 * Handle bulk delete
 */
async function handleBulkDelete() {
  if (selectedIds.size === 0) return;

  if (!confirm(`Delete ${selectedIds.size} selected memories? This cannot be undone.`)) {
    return;
  }

  try {
    const ids = Array.from(selectedIds);
    
    await chrome.runtime.sendMessage({
      type: 'DELETE_MEMORIES',
      ids: ids
    });

    // Remove from UI
    allMemories = allMemories.filter(m => !selectedIds.has(m.id));
    selectedIds.clear();
    
    updateStats();
    renderMemories(allMemories);

    alert('Memories deleted successfully!');
  } catch (error) {
    alert('Error deleting memories: ' + error.message);
  }
}

/**
 * Search/filter memories
 */
function handleSearch() {
  const query = elements.searchInput.value.toLowerCase().trim();
  
  if (!query) {
    renderMemories(allMemories);
    return;
  }

  const filtered = allMemories.filter(memory => {
    const text = (memory.text || '').toLowerCase();
    const summary = (memory.summary || '').toLowerCase();
    const tags = (memory.tags || []).join(' ').toLowerCase();
    
    return text.includes(query) || summary.includes(query) || tags.includes(query);
  });

  renderMemories(filtered);
}

/**
 * Select all
 */
function selectAll() {
  allMemories.forEach(m => selectedIds.add(m.id));
  updateStats();
  renderMemories(allMemories);
}

/**
 * Deselect all
 */
function deselectAll() {
  selectedIds.clear();
  updateStats();
  renderMemories(allMemories);
}

// Event listeners
elements.searchInput.addEventListener('input', handleSearch);
elements.selectAllBtn.addEventListener('click', selectAll);
elements.deselectAllBtn.addEventListener('click', deselectAll);
elements.refreshBtn.addEventListener('click', loadMemories);
elements.deleteSelectedBtn.addEventListener('click', handleBulkDelete);

// Initial load
loadMemories();
