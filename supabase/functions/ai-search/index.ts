import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const STOPWORDS = new Set([
  "le", "la", "les", "un", "une", "des", "du", "de", "l", "d",
  "et", "ou", "mais", "car", "donc", "or", "ni",
  "à", "au", "aux", "en", "dans", "sur", "sous", "vers", "par", "pour", "avec", "sans",
  "ce", "ces", "cet", "cette", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
  "je", "tu", "il", "elle", "nous", "vous", "ils", "elles",
  "me", "te", "se", "lui", "leur", "y",
  "qui", "que", "quoi", "dont", "où",
  "est", "sont", "ai", "as", "a", "ont", "été", "avoir", "être",
  "si", "ne", "pas", "plus", "très", "tout", "tous", "toute", "toutes",
  "al", "el", "ha", "ve", "be", "le", "me", "mi", "ba", "la",
]);

function cleanQuery(query: string): string {
  if (!query) return '';

  return query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOPWORDS.has(word))
    .join(' ')
    .trim();
}

interface SearchRequest {
  query: string;
  matchCount?: number;
  similarityThreshold?: number;
}

interface EmbeddingResponse {
  data: Array<{
    embedding: number[];
    index: number;
    object: string;
  }>;
  model: string;
  object: string;
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY");

    if (!openaiKey) {
      throw new Error("OPENAI_API_KEY environment variable is required");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { query, matchCount = 20, similarityThreshold = 0.3 }: SearchRequest = await req.json();

    if (!query || query.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Query is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Nettoie la requête en retirant les stopwords et mots courts
    const cleanedQuery = cleanQuery(query);

    if (!cleanedQuery) {
      return new Response(
        JSON.stringify({ error: "Query contains only stopwords" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const embeddingResponse = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "text-embedding-3-small",
        input: cleanedQuery,
      }),
    });

    if (!embeddingResponse.ok) {
      const error = await embeddingResponse.text();
      console.error("OpenAI API error:", error);
      throw new Error(`OpenAI API error: ${embeddingResponse.statusText}`);
    }

    const embeddingData: EmbeddingResponse = await embeddingResponse.json();
    const queryEmbedding = embeddingData.data[0].embedding;

    const { data: results, error: searchError } = await supabase.rpc(
      "search_lessons_hybrid",
      {
        query_text: query,
        query_embedding: queryEmbedding,
        match_count: matchCount,
        vector_weight: 0.6,
        fts_weight: 0.4,
      }
    );

    if (searchError) {
      console.error("Search error:", searchError);
      throw searchError;
    }

    return new Response(
      JSON.stringify({
        results: results || [],
        query,
        count: results?.length || 0,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in ai-search function:", error);
    return new Response(
      JSON.stringify({
        error: error.message || "Internal server error",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
