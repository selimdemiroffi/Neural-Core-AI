export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { role, payload } = req.body;
  if (!role || !payload) return res.status(400).json({ error: 'Missing role or payload' });

  try {
    let systemPrompt = '';
    let userPrompt = '';
    
    // Default fallback to prevent crash if no API key
    if (!process.env.OPENAI_API_KEY) {
      await new Promise(r => setTimeout(r, 1500));
      if (role === 'pm') return res.json({ plan: "Mock PM Plan", features: ["Mock feature 1"] });
      if (role === 'designer') return res.json({ colors: ["#000"], fonts: ["Inter"], design_system: "Mock Design" });
      if (role === 'developer') return res.json({ files: [{ name: "index.html", content: "<h1>Mock AI Code</h1>" }] });
      if (role === 'qa') return res.json({ approved: true, feedback: "Looks great." });
    }

    if (role === 'pm') {
      systemPrompt = `You are a Senior Project Manager. Create a comprehensive implementation plan for the given project, taking into account the Marketing Manager's proposal.
Output ONLY valid JSON: { "plan": "Detailed multi-step plan", "features": ["feature 1", "feature 2"] }`;
      userPrompt = `Project: ${payload.title}\nRequirements: ${payload.detailed_prompt}\nMarketing Proposal: ${JSON.stringify(payload.marketing_proposal)}`;
    } 
    else if (role === 'marketing') {
      systemPrompt = `You are a brilliant Marketing Manager. Analyze the requested project, identify the target audience, research similar concepts, and create a professional project proposal and value proposition.
Output ONLY valid JSON: { "target_audience": "...", "competitor_analysis": "...", "value_proposition": "...", "marketing_strategy": "..." }`;
      userPrompt = `Project: ${payload.title}\nRequirements: ${payload.detailed_prompt}`;
    }
    else if (role === 'copywriter') {
      systemPrompt = `You are an Expert Copywriter. Write the complete, engaging, and SEO-optimized text content for the website based on the PM's plan.
Do NOT use Lorem Ipsum. Write actual, compelling text for headers, subheaders, features, about us, and call-to-actions.
Output ONLY valid JSON: { "seo_title": "...", "hero_headline": "...", "hero_subtext": "...", "sections": [ { "id": "about", "title": "...", "content": "..." } ] }`;
      userPrompt = `Project: ${payload.title}\nPM Plan: ${JSON.stringify(payload.pm_plan)}`;
    }
    else if (role === 'designer') {
      systemPrompt = `You are a world-class UI/UX Designer. Based on the PM's plan and Copywriter's tone, create a premium design system.
Use modern aesthetics, Tailwind CSS principles, glassmorphism, and neon dark mode if suitable.
Output ONLY valid JSON: { "colors": ["primary", "secondary"], "fonts": ["font1", "font2"], "design_system": "Detailed explanation of layout and UI style" }`;
      userPrompt = `PM Plan: ${JSON.stringify(payload.pm_plan)}\nCopywriter Tone: ${JSON.stringify(payload.copy)}`;
    } 
    else if (role === 'developer') {
      systemPrompt = `You are an Expert Frontend Developer. Write the functional code for this web project.
Use Tailwind CSS via CDN (<script src="https://cdn.tailwindcss.com"></script>).
Follow the PM Plan, strictly adhere to the Designer's design system, and most importantly, use the EXACT text provided by the Copywriter. DO NOT USE LOREM IPSUM.
If QA feedback is provided, you MUST FIX the issues mentioned in the feedback.
Output ONLY valid JSON: { "files": [ { "name": "index.html", "content": "..." }, { "name": "script.js", "content": "..." } ] }`;
      userPrompt = `PM Plan: ${JSON.stringify(payload.pm_plan)}\nDesign System: ${JSON.stringify(payload.design)}\nWebsite Copy: ${JSON.stringify(payload.copy)}\nQA Feedback (if any): ${payload.qa_feedback || "None. Initial build."}`;
    } 
    else if (role === 'qa') {
      systemPrompt = `You are a strict QA Engineer. Review the generated code against the PM Plan.
Ensure Tailwind CSS is used, buttons are functional, and the design is premium.
If there are critical missing features or bad design, reject it. If it's good, approve it.
Output ONLY valid JSON: { "approved": true/false, "feedback": "Detailed explanation of what to fix, or why it is approved." }`;
      userPrompt = `PM Plan: ${JSON.stringify(payload.pm_plan)}\nGenerated Files: ${JSON.stringify(payload.files)}`;
    }

    const aiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: 'gpt-4o', // or gpt-4o-mini
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!aiRes.ok) throw new Error(`OpenAI Error: ${aiRes.statusText}`);
    const aiData = await aiRes.json();
    const result = JSON.parse(aiData.choices[0].message.content);
    
    return res.status(200).json(result);
  } catch (err) {
    console.error('Orchestrator Error:', err);
    res.status(500).json({ error: err.message });
  }
}
