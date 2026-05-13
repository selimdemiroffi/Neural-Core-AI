import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { project_id, content } = req.body;

    if (!project_id || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 1. Save user's message to DB
    const { data: userMsg, error: userErr } = await supabase
      .from('revisions_v3')
      .insert({ project_id, role: 'user', content, created_at: new Date().toISOString() })
      .select()
      .single();

    if (userErr) throw userErr;

    let agentReplyText = `Acknowledged. Adjusting neural parameters for "${content}". Re-synthesizing components...`;

    // 2. Real AI Integration (if OPENAI_API_KEY exists)
    if (process.env.OPENAI_API_KEY) {
      try {
        const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: 'You are an AI Agent in the Neural Core OS. You receive revision instructions from the admin. Respond professionally as an AI taking action. Keep responses under 2 sentences.' },
              { role: 'user', content }
            ]
          })
        });
        
        if (aiRes.ok) {
          const aiData = await aiRes.json();
          agentReplyText = aiData.choices[0].message.content;
        }
      } catch (aiError) {
        console.error('OpenAI API Error:', aiError);
        // Fallback to simulated reply if API fails
      }
    }

    // 3. Save AI's response to DB
    const { data: agentMsg, error: agentErr } = await supabase
      .from('revisions_v3')
      .insert({ project_id, role: 'agent', content: agentReplyText, created_at: new Date().toISOString() })
      .select()
      .single();

    if (agentErr) throw agentErr;

    // Return both so frontend can update state easily
    return res.status(200).json({ userMessage: userMsg, agentMessage: agentMsg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
}
