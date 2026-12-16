// Supabase Edge Function: Groq API のプロキシ（APIキーをフロントに露出させない）
// デプロイ: supabase secrets set GROQ_API_KEY=xxx && supabase functions deploy groq

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { messages, json } = await req.json();

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('GROQ_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.6,
        ...(json ? { response_format: { type: 'json_object' } } : {}),
      }),
    });

    const data = await res.json();
    const headers = { ...corsHeaders, 'Content-Type': 'application/json' };

    if (!res.ok) {
      return new Response(JSON.stringify({ error: data.error?.message ?? 'Groq error' }), { status: 502, headers });
    }
    return new Response(JSON.stringify({ content: data.choices?.[0]?.message?.content ?? '' }), { headers });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
