import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface GenerateEmbeddingsRequest {
  lessonIds?: string[];
  batchSize?: number;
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

    const { lessonIds, batchSize = 10 }: GenerateEmbeddingsRequest = await req.json();

    let lessonsToProcess;

    if (lessonIds && lessonIds.length > 0) {
      const { data, error } = await supabase
        .from("lessons")
        .select("id, name, description, summary, text, tags")
        .in("id", lessonIds)
        .eq("is_hidden", false);

      if (error) throw error;
      lessonsToProcess = data;
    } else {
      const { data, error } = await supabase.rpc("get_lessons_without_embedding", {
        batch_size: batchSize,
      });

      if (error) throw error;
      lessonsToProcess = data;
    }

    if (!lessonsToProcess || lessonsToProcess.length === 0) {
      return new Response(
        JSON.stringify({
          message: "No lessons to process",
          processed: 0,
        }),
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const results = {
      success: 0,
      failed: 0,
      errors: [] as Array<{ lessonId: string; error: string }>,
    };

    for (const lesson of lessonsToProcess) {
      try {
        const content = [
          lesson.name,
          lesson.description,
          lesson.summary,
          lesson.text,
          ...(lesson.tags || []),
        ]
          .filter(Boolean)
          .join(" ");

        if (!content.trim()) {
          results.failed++;
          results.errors.push({
            lessonId: lesson.id,
            error: "No content to generate embedding",
          });
          continue;
        }

        const embeddingResponse = await fetch("https://api.openai.com/v1/embeddings", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${openaiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "text-embedding-3-small",
            input: content.substring(0, 8000),
          }),
        });

        if (!embeddingResponse.ok) {
          const error = await embeddingResponse.text();
          console.error(`OpenAI API error for lesson ${lesson.id}:`, error);
          results.failed++;
          results.errors.push({
            lessonId: lesson.id,
            error: `OpenAI API error: ${embeddingResponse.statusText}`,
          });
          continue;
        }

        const embeddingData: EmbeddingResponse = await embeddingResponse.json();
        const embedding = embeddingData.data[0].embedding;

        const { error: updateError } = await supabase
          .from("lessons")
          .update({ embedding })
          .eq("id", lesson.id);

        if (updateError) {
          console.error(`Failed to update lesson ${lesson.id}:`, updateError);
          results.failed++;
          results.errors.push({
            lessonId: lesson.id,
            error: `Database update error: ${updateError.message}`,
          });
          continue;
        }

        await supabase.from("lesson_embeddings_log").upsert({
          lesson_id: lesson.id,
          embedding_model: "text-embedding-3-small",
          generated_at: new Date().toISOString(),
        });

        results.success++;

        await new Promise((resolve) => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`Error processing lesson ${lesson.id}:`, error);
        results.failed++;
        results.errors.push({
          lessonId: lesson.id,
          error: error.message || "Unknown error",
        });
      }
    }

    return new Response(
      JSON.stringify({
        message: "Embedding generation completed",
        processed: lessonsToProcess.length,
        success: results.success,
        failed: results.failed,
        errors: results.errors,
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error in generate-embeddings function:", error);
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
