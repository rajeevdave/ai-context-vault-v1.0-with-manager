/**
 * Vector Operations Module
 * Handles cosine similarity, normalization, and top-K search
 */

const VectorOps = {
  /**
   * Calculate cosine similarity between two vectors
   * @param {Float32Array|Array} a - First vector
   * @param {Float32Array|Array} b - Second vector
   * @returns {number} Similarity score between -1 and 1
   */
  cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length) {
      console.error('Invalid vectors for cosine similarity');
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    
    if (magnitude === 0) return 0;
    
    return dotProduct / magnitude;
  },

  /**
   * Normalize a vector to unit length
   * @param {Float32Array|Array} vector - Input vector
   * @returns {Float32Array} Normalized vector
   */
  normalize(vector) {
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    
    if (magnitude === 0) {
      return new Float32Array(vector.length);
    }

    return new Float32Array(vector.map(val => val / magnitude));
  },

  /**
   * Find top-K most similar vectors
   * @param {Float32Array|Array} queryVector - Query vector
   * @param {Array} memories - Array of memory objects with embeddings
   * @param {number} k - Number of results to return
   * @param {number} timeDecayFactor - Factor for time-based ranking (0-1, 0=no decay)
   * @returns {Array} Top K memories with similarity scores
   */
  topKSearch(queryVector, memories, k = 5, timeDecayFactor = 0.1) {
    if (!queryVector || !memories || memories.length === 0) {
      return [];
    }

    const now = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;

    // Calculate similarity scores with time decay
    const scored = memories.map(memory => {
      const similarity = this.cosineSimilarity(queryVector, memory.embedding);
      
      // Apply time decay: more recent = higher score
      const daysSince = (now - memory.timestamp) / DAY_MS;
      const timeFactor = Math.exp(-timeDecayFactor * daysSince);
      
      const finalScore = similarity * (0.7 + 0.3 * timeFactor); // 70% similarity, 30% recency

      return {
        ...memory,
        similarityScore: similarity,
        finalScore: finalScore,
        daysSince: daysSince
      };
    });

    // Sort by final score and return top K
    scored.sort((a, b) => b.finalScore - a.finalScore);
    
    return scored.slice(0, k);
  },

  /**
   * Convert array to Float32Array if needed
   * @param {Array|Float32Array} arr - Input array
   * @returns {Float32Array}
   */
  toFloat32Array(arr) {
    if (arr instanceof Float32Array) {
      return arr;
    }
    return new Float32Array(arr);
  },

  /**
   * Calculate vector magnitude
   * @param {Float32Array|Array} vector
   * @returns {number}
   */
  magnitude(vector) {
    return Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  },

  /**
   * Calculate Euclidean distance between vectors
   * @param {Float32Array|Array} a
   * @param {Float32Array|Array} b
   * @returns {number}
   */
  euclideanDistance(a, b) {
    if (!a || !b || a.length !== b.length) {
      return Infinity;
    }

    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }

    return Math.sqrt(sum);
  }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = VectorOps;
}
