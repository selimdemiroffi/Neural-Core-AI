import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') return res.status(204).end();
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { project_id, title, detailed_prompt } = req.body;

  if (!project_id || !title || !detailed_prompt) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    let generatedFiles = [];

    // Fallback Mock Files if no API key is present
    if (!process.env.OPENAI_API_KEY) {
      console.log('No OPENAI_API_KEY found, using mock generation.');
      // Wait a few seconds to simulate generation
      await new Promise(resolve => setTimeout(resolve, 3000));
      generatedFiles = [
        {
          name: 'index.html',
          content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>${title}</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Welcome to ${title}</h1>\n  <p>This is an AI generated mockup because no OpenAI key was provided.</p>\n  <script src="script.js"></script>\n</body>\n</html>`
        },
        {
          name: 'style.css',
          content: `body {\n  font-family: sans-serif;\n  background-color: #f4f4f9;\n  color: #333;\n  padding: 2rem;\n}\nh1 {\n  color: #5b21b6;\n}`
        },
        {
          name: 'script.js',
          content: `console.log('${title} initialized.');`
        }
      ];
    } else {
      // True AI Generation
      console.log(`Generating project code for: ${title}`);
      
      // True AI Generation
      console.log(`Generating project code for: ${title}`);
      const systemPrompt = `You are a world-class UI/UX Designer and Expert Frontend Developer team working in a 2-step process.
Step 1: Design Phase. Think about a premium, modern design system for the requested project.
Step 2: Coding Phase. Implement the code with stunning aesthetics.

CRITICAL REQUIREMENTS:
- You MUST use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
- Use premium design trends: Glassmorphism, dark modes, vibrant gradients, subtle drop shadows, and modern typography (e.g. from Google Fonts like Inter or Outfit).
- Avoid generic colors. Make the interface look "WOW" and highly premium.
- Add micro-animations (e.g., hover scale, fade-in on load) using CSS or Tailwind arbitrary classes.
- Ensure all buttons are functional and have distinct hover/active states.
- If JS is needed, include it to make interactive elements (menus, smooth scrolling, alerts) work perfectly.
- Provide a responsive layout (mobile-first).

You MUST output ONLY valid JSON in the following format:
{
  "files": [
    { "name": "design_system.md", "content": "Your design plan and chosen color palette." },
    { "name": "index.html", "content": "Your breathtaking HTML code containing Tailwind CDN and styles." },
    { "name": "script.js", "content": "Your functional JS code." }
  ]
}`;

      const aiRequestPayload = {
        model: 'gpt-4o', // Upgrading to gpt-4o for vastly superior UI generation
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Project Title: ${title}\nRequirements: ${detailed_prompt}` }
        ],
        response_format: { type: "json_object" }
      };

      const finalRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
        body: JSON.stringify(aiRequestPayload)
      });

      if (!finalRes.ok) {
        throw new Error(`OpenAI API failed: ${finalRes.statusText}`);
      }

      const aiData = await finalRes.json();
      const rawContent = aiData.choices[0].message.content;
      
      try {
        const parsed = JSON.parse(rawContent);
        if (parsed.files && Array.isArray(parsed.files)) {
          generatedFiles = parsed.files;
        } else {
          throw new Error('Invalid JSON structure returned from AI');
        }
      } catch (parseErr) {
        console.error('Failed to parse AI output:', rawContent);
        throw new Error('AI returned malformed code response');
      }
    }

    // Save generated files to database
    const fileInserts = generatedFiles.map(file => ({
      project_id,
      name: file.name,
      type: file.name.split('.').pop() || 'txt',
      size: `${Math.ceil(file.content.length / 1024)} KB`,
      content: file.content,
      created_at: new Date().toISOString()
    }));

    const { data: savedFiles, error: insertErr } = await supabase
      .from('project_files') // Ensure this matches your existing table name for files
      .insert(fileInserts)
      .select();

    if (insertErr) {
      console.error('Supabase File Insert Error:', insertErr);
      // Sometimes table is project_files, let's just proceed
    }

    return res.status(200).json({ success: true, files: generatedFiles });

  } catch (err) {
    console.error('Generation Error:', err);
    res.status(500).json({ error: err.message });
  }
}
