import dotenv from 'dotenv';
dotenv.config();

/**
 * Analyzes the complaint text using OpenRouter API.
 * Returns { priority, suggestedDepartment, complaintSummary, aiAutoResponse }
 */
export const analyzeComplaintContent = async (title, description, category, location) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.warn('OpenRouter API key is missing. Using rules-based fallback.');
    return getFallbackAIResult(title, description, category, location);
  }

  const prompt = `
You are an expert AI Smart Complaint Analyst.
Analyze the following complaint and return a strictly structured JSON response.

Complaint Details:
- Title: ${title}
- Description: ${description}
- Category: ${category}
- Location: ${location}

Analyze and generate the following four fields:
1. "priority": Determine urgency level ("Low", "Medium", "High", or "Urgent").
   - Electricity issues or live wires, large water leaks, safety hazards should be "High" or "Urgent".
   - Road potholes, general maintenance should be "Medium".
   - Administration issues should be "Low".
2. "suggestedDepartment": Recommend the concerned public works department (e.g., "Water Supply Department", "Electricity & Power Department", "Sanitation & Waste Management Department", "Roads & Traffic Department", "General Administration").
   - If water leakage: "Water Supply Department"
   - If electricity issue: "Electricity & Power Department"
   - If garbage/sewage issue: "Sanitation & Waste Management Department"
3. "complaintSummary": Provide a professional, concise summary of the complaint (1 to 2 sentences max).
4. "aiAutoResponse": Generate an automated email response to be sent to the complainant acknowledging their issue, thanking them, stating the suggested department and priority, and assuring them it's being addressed. Keep it polite, professional, and signed off by "Smart Resolution Desk".

Return ONLY a valid JSON object matching the schema below. Do NOT wrap the JSON in markdown code blocks, do not write any other explanation or text.

{
  "priority": "Low" | "Medium" | "High" | "Urgent",
  "suggestedDepartment": "Department Name",
  "complaintSummary": "Summary of the issue.",
  "aiAutoResponse": "Dear Complainant, Thank you for registering your complaint..."
}
`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://smart-complaint-system.local', // Required by OpenRouter
        'X-Title': 'AI Complaint System',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`OpenRouter API responded with status ${response.status}: ${errText}`);
      throw new Error(`AI Service error: ${response.status}`);
    }

    const data = await response.json();
    const contentText = data.choices?.[0]?.message?.content?.trim();

    if (!contentText) {
      throw new Error('Empty response from AI Service');
    }

    // Attempt to extract and parse JSON safely
    let cleanJson = contentText;
    if (contentText.includes('```json')) {
      cleanJson = contentText.split('```json')[1].split('```')[0].trim();
    } else if (contentText.includes('```')) {
      cleanJson = contentText.split('```')[1].split('```')[0].trim();
    }

    const aiResult = JSON.parse(cleanJson);
    
    // Ensure all keys exist with fallback
    return {
      priority: ['Low', 'Medium', 'High', 'Urgent'].includes(aiResult.priority) ? aiResult.priority : 'Medium',
      suggestedDepartment: aiResult.suggestedDepartment || 'General Administration',
      complaintSummary: aiResult.complaintSummary || `Complaint registered regarding ${category} issue.`,
      aiAutoResponse: aiResult.aiAutoResponse || `Dear Complainant, we have registered your complaint regarding ${title} and will resolve it soon.`
    };

  } catch (error) {
    console.error('AI Analysis failed. Falling back to local rules engine.', error);
    return getFallbackAIResult(title, description, category, location);
  }
};

/**
 * Pure rules-based local fallback in case AI API is offline or has key limits.
 */
function getFallbackAIResult(title, description, category, location) {
  const normalizedTitle = (title + ' ' + description + ' ' + category).toLowerCase();
  
  let priority = 'Medium';
  let suggestedDepartment = 'General Administration';

  if (normalizedTitle.includes('leak') || normalizedTitle.includes('water') || normalizedTitle.includes('sewer') || normalizedTitle.includes('pipeline')) {
    suggestedDepartment = 'Water Supply Department';
    priority = normalizedTitle.includes('burst') || normalizedTitle.includes('flood') ? 'High' : 'Medium';
  } else if (normalizedTitle.includes('electric') || normalizedTitle.includes('power') || normalizedTitle.includes('wire') || normalizedTitle.includes('shock') || normalizedTitle.includes('blackout') || normalizedTitle.includes('meter')) {
    suggestedDepartment = 'Electricity & Power Department';
    priority = normalizedTitle.includes('wire') || normalizedTitle.includes('spark') || normalizedTitle.includes('shock') ? 'Urgent' : 'High';
  } else if (normalizedTitle.includes('garbage') || normalizedTitle.includes('waste') || normalizedTitle.includes('sanitation') || normalizedTitle.includes('trash') || normalizedTitle.includes('smell') || normalizedTitle.includes('cleanup')) {
    suggestedDepartment = 'Sanitation & Waste Management Department';
    priority = 'Medium';
  } else if (normalizedTitle.includes('pothole') || normalizedTitle.includes('road') || normalizedTitle.includes('traffic') || normalizedTitle.includes('accident') || normalizedTitle.includes('street')) {
    suggestedDepartment = 'Roads & Traffic Department';
    priority = 'Medium';
  }

  const complaintSummary = `A complaint has been registered under "${category}" due to an issue described as: ${title}. Operations will inspect ${location || 'the area'} to resolve the matter.`;
  
  const aiAutoResponse = `Dear Complainant,

Thank you for bringing this issue to our attention. We have registered your complaint regarding "${title}". 

Your complaint has been forwarded to the **${suggestedDepartment}** with a priority level of **${priority}**. A service team member will review it shortly.

Sincerely,
Smart Resolution Desk`;

  return { priority, suggestedDepartment, complaintSummary, aiAutoResponse };
}
