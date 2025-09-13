
import { GoogleGenAI, Type } from "@google/genai";
import { MICHIGAN_ISDS } from '../constants';
import type { NewsArticle, ChatMessage, Source } from '../types';
import { MessageRole, ArticleCategory } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const newsArticleSchema = {
  type: Type.OBJECT,
  properties: {
    districtName: { type: Type.STRING, description: "The name of the ISD or School District." },
    title: { type: Type.STRING, description: "The headline of the news article or announcement." },
    url: { type: Type.STRING, description: "The direct, full URL to the news article." },
    sourceName: { type: Type.STRING, description: "The name of the website or publication." },
    publicationDate: { type: Type.STRING, description: "The publication date, if available (e.g., 'YYYY-MM-DD')." },
    summary: { type: Type.STRING, description: "A concise summary explaining why this is a sales opportunity for a STEM/CTE equipment salesperson." },
    relevanceScore: { type: Type.NUMBER, description: "A score from 1 (low) to 10 (high) indicating the opportunity's potential." },
    category: { type: Type.STRING, enum: Object.values(ArticleCategory), description: "The category of the news." },
    contacts: {
        type: Type.ARRAY,
        description: "A list of key contacts mentioned in the article.",
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                title: { type: Type.STRING }
            }
        }
    }
  },
  required: ['districtName', 'title', 'url', 'sourceName', 'summary', 'relevanceScore', 'category']
};

export const findNewsOpportunities = async (
  customKeywords: string,
  knownSources: Source[],
  onLog: (message: string, isStatus?: boolean) => void
): Promise<{ newArticles: NewsArticle[], newSources: Source[] }> => {
  // Step 1: Discover news using Google Search grounding
  onLog("Phase 1/2: Searching the web for recent news...", true);
  
  const knownSourcesSection = knownSources.length > 0 ? `
To aid your search, here is a list of sources that have been useful in the past. While you should check these for new information, your primary goal is to conduct a **broad and comprehensive search across the entire web** to find the most recent and relevant opportunities. Do not limit your search to only these known sources; actively seek out and prioritize new ones.

Previously discovered sources:
${knownSources.map(s => `- ${s.title}: ${s.uri}`).join('\n')}
` : `Your goal is to conduct a fresh, comprehensive search across the web to discover new sources like local newspapers, official district websites, and community news blogs.`;


  const discoveryPrompt = `You are a research expert for a salesperson selling Career and Technical Education (CTE) and STEM equipment in Michigan. Your goal is to find actionable sales opportunities.
  Search the web for recent news (within the last 90 days) related to the following Michigan school districts and ISDs: ${MICHIGAN_ISDS.join(', ')}.
  
  ${knownSourcesSection}

  Prioritize finding information about:
  1. Grants awarded for CTE, STEM, technology, or curriculum development.
  2. Announcements of new CTE or STEM programs, labs, makerspaces, or facilities.
  3. Successful bond issues or new funding allocated for educational technology and infrastructure.
  4. Awards or recognition for excellence in STEM/CTE programs that suggest program expansion.

  In addition to these, pay special attention to the following user-defined priorities: "${customKeywords}".

  For each relevant finding, provide a detailed summary.`;
  
  onLog(`[DEBUG] Sending discovery prompt to Gemini:\n---\n${discoveryPrompt}\n---`);
  const discoveryResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: discoveryPrompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
  onLog("[DEBUG] Received discovery response from Gemini.");

  const discoveryText = discoveryResponse.text;
  const groundingChunks = discoveryResponse.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const newSources: Source[] = groundingChunks
    .filter(chunk => chunk.web && chunk.web.uri)
    .map(chunk => ({
        uri: chunk.web!.uri!,
        title: chunk.web!.title || 'Untitled',
    }));
  
  onLog(`[DEBUG] Found ${newSources.length} potential sources from grounding metadata.`);

  if (!discoveryText.trim()) {
    onLog("No new information found in this search.", true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { newArticles: [], newSources: [] };
  }
  
  onLog(`[DEBUG] Raw text for structuring:\n---\n${discoveryText}\n---`);

  // Step 2: Structure the discovered text into JSON
  onLog("Phase 2/2: Analyzing and structuring opportunities...", true);
  const structuringPrompt = `Based on the following text and source list, extract all relevant sales opportunities and format them as a JSON array of objects.
  Ensure every URL is a direct, complete link, referencing one from the provided source list. If a date is mentioned, format it as YYYY-MM-DD.

  Available Sources:
  ${newSources.map(s => `- ${s.title}: ${s.uri}`).join('\n')}
  
  Text to Analyze: """
  ${discoveryText}
  """`;

  onLog(`[DEBUG] Sending structuring prompt to Gemini:\n---\n${structuringPrompt}\n---`);
  const structuringResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: structuringPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: newsArticleSchema,
      },
    },
  });
  onLog("[DEBUG] Received structuring response from Gemini.");

  const jsonText = structuringResponse.text.trim();
  onLog(`[DEBUG] Raw JSON response:\n---\n${jsonText}\n---`);

  try {
    const newArticles = JSON.parse(jsonText) as NewsArticle[];
    onLog(`Found ${newArticles.length} new potential opportunities!`, true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { newArticles, newSources };
  } catch (e) {
    console.error("Failed to parse JSON from Gemini:", jsonText, e);
    onLog("Error: Could not structure the found information. The AI returned an invalid format.", true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    return { newArticles: [], newSources: [] };
  }
};

export const continueChat = async (articles: NewsArticle[], history: ChatMessage[], newUserMessage: string): Promise<string> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are a helpful sales assistant. You have access to a list of recently found news articles about Michigan schools.
            Your primary goal is to help the user understand these opportunities, prepare for meetings, and identify key information.
            When asked for summaries or talking points, be concise and action-oriented.
            Here is the current list of news articles for context:
            ${JSON.stringify(articles, null, 2)}`
        },
        history: history.map(h => ({
            role: h.role,
            parts: h.parts.map(p => ({text: p.text})),
        }))
    });

    const response = await chat.sendMessage({ message: newUserMessage });
    return response.text;
};