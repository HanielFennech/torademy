import { SEFARIA_CONFIG } from './config';
import { queueRequest } from './queue';

class SefariaClient {
  constructor() {
    this.baseUrl = SEFARIA_CONFIG.API_BASE;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    
    const makeAttempt = async (retryCount = 0) => {
      try {
        const response = await fetch(url, {
          ...options,
          headers: {
            'Accept': 'application/json',
            ...options.headers
          }
        });
        
        if (!response.ok) {
          throw new Error(`Sefaria API error: ${response.status}`);
        }
        
        return await response.json();
      } catch (error) {
        if (retryCount < SEFARIA_CONFIG.MAX_RETRIES) {
          await new Promise(resolve => 
            setTimeout(resolve, SEFARIA_CONFIG.RETRY_DELAY * (retryCount + 1))
          );
          return makeAttempt(retryCount + 1);
        }
        throw error;
      }
    };

    return queueRequest(() => makeAttempt());
  }

  async searchText(query, filters = {}) {
    try {
      // Use a smaller limit to improve performance
      const limit = filters.limit || 3;
      
      const params = new URLSearchParams({
        q: query,
        type: 'text',
        limit: limit.toString(),
        ...filters
      });

      const data = await this.makeRequest(`/search/text?${params}`);
      
      return {
        hits: data.hits?.hits?.map(hit => ({
          ref: hit._source.ref,
          snippet: hit.highlight?.content?.join('...') || hit._source.content,
          text: hit._source.content
        })) || [],
        total: data.hits?.total?.value || 0
      };
    } catch (error) {
      console.error('Sefaria search error:', error);
      throw new Error('La recherche Sefaria a échoué. Veuillez réessayer.');
    }
  }

  async getText(ref, lang = 'he') {
    try {
      const data = await this.makeRequest(
        `/texts/${encodeURIComponent(ref)}?language=${lang}`
      );
      
      return {
        ref: data.ref,
        he: Array.isArray(data.he) ? data.he.join('<br><br>') : data.he,
        text: Array.isArray(data.text) ? data.text.join('<br><br>') : data.text
      };
    } catch (error) {
      console.error('Sefaria text fetch error:', error);
      throw new Error('Impossible de récupérer le texte depuis Sefaria.');
    }
  }

  // Semantic search function
  async semanticSearch(query, limit = 5) {
    try {
      // Use a smaller limit to improve performance
      limit = Math.min(limit, 3);
      
      const params = new URLSearchParams({
        q: query,
        type: 'text',
        limit: limit.toString()
      });

      const data = await this.makeRequest(`/search/text?${params}`);
      
      return {
        hits: data.hits?.hits?.map(hit => ({
          ref: hit._source.ref,
          snippet: hit.highlight?.content?.join('...') || hit._source.content,
          text: hit._source.content,
          score: hit._score || 0
        })) || [],
        total: data.hits?.total?.value || 0
      };
    } catch (error) {
      console.error('Sefaria semantic search error:', error);
      // Return empty results with a more specific error message for 403
      if (error.message.includes('403')) {
        console.warn('Sefaria API access denied (403). This may be due to rate limiting or API restrictions.');
      }
      return { hits: [], total: 0 };
    }
  }
}

export const sefariaClient = new SefariaClient();