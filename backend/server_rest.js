import express from 'express';
import cors from 'cors';
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: 'http://localhost:5173', // Vite's default port
  credentials: true,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.MODEL || 'gemini-flash-lite-latest';

// --- FEW-SHOT EXAMPLES ---
const fewShotExamples = {
  hardware: `
    Example 1:
    - Combination: wearable tech + biometric sensors + solar power
    - Invention Idea: A self-powered fitness tracker integrated into a stylish bracelet. It monitors vital signs like heart rate, blood oxygen, and body temperature, using a flexible, thin-film solar panel to continuously recharge. The device never needs to be plugged in.
    - Names: SunBand, Vitalis Bracelet, Helios Health

    Example 2:
    - Combination: drone + 3D printing + emergency medical supplies
    - Invention Idea: An autonomous drone equipped with a compact, rapid 3D printer. In disaster zones, it can fly to remote locations and print essential medical supplies on-demand, such as splints, surgical tools, or custom-fit components for repairs, using pre-packaged medical-grade materials.
    - Names: MedPrint Drone, FieldFab, Aid-on-Arrival

    Example 3:
    - Combination: modular robotics + home gardening + AI
    - Invention Idea: A modular robotic system for automated home gardening. Users can buy different modules (e.g., a watering arm, a nutrient sensor, a pest-deterrent light) that snap together. An AI core analyzes plant health via camera and sensors, deploying the modules as needed to ensure a perfect harvest.
    - Names: GardenCore, ModuGro, PlantBot
  `,
  software: `
    Example 1:
    - Combination: AI + legal contracts + natural language processing
    - Invention Idea: A software platform that uses NLP to analyze complex legal documents and translate them into simple, easy-to-understand summaries. It can flag potential risks, highlight non-standard clauses, and even suggest alternative wording, empowering non-lawyers to better understand contracts.
    - Names: LexiPlain, Contract Compass, Simple-Agree

    Example 2:
    - Combination: blockchain + academic citations + peer review
    - Invention Idea: A decentralized platform for academic publishing and peer review. Every citation, paper submission, and review is recorded on a transparent, immutable blockchain. This system prevents citation manipulation and provides a verifiable reputation score for researchers and reviewers.
    - Names: Veritas Scholar, CiteChain, Journal Ledger

    Example 3:
    - Combination: machine learning + personal finance + behavioral psychology
    - Invention Idea: A financial wellness app that learns a user's spending habits and uses principles of behavioral psychology to offer personalized "nudges" and challenges. Instead of just budgeting, it gamifies saving and debt reduction, helping users build healthier financial habits subconsciously.
    - Names: Nudge-It Finance, Mindful Money, Cognito-Cash
  `,
  social: `
    Example 1:
    - Combination: skill sharing platform + retirees + local volunteering
    - Invention Idea: A community platform connecting retired professionals with local non-profits and community projects that need their specific skills. A retired accountant could help a local charity with their books, or a former carpenter could help build a community garden, fostering inter-generational connection.
    - Names: LegacyLink, SkillShare Seniors, Community Catalysts

    Example 2:
    - Combination: anonymous messaging + mental health + peer support
    - Invention Idea: A mobile app that facilitates anonymous, supportive conversations between people going through similar life challenges (e.g., grief, anxiety, new parenthood). The system uses AI to moderate conversations for safety and matches users based on shared experiences, creating a safe space for vulnerability.
    - Names: Echo Chamber (positive sense), Kindred, VentWell

    Example 3:
    - Combination: urban farming + food deserts + augmented reality
    - Invention Idea: A social initiative that uses AR to map out potential urban farming spots (rooftops, balconies, unused lots) in food deserts. An accompanying app teaches residents how to grow food in small spaces and connects them into a neighborhood co-op for trading produce.
    - Names: GeoGreens, AR-able, Community Harvest
  `,
  hybrid: `
    Example 1:
    - Combination: smart home device + subscription box + AI nutritionist
    - Invention Idea: A smart kitchen scale (hardware) that identifies ingredients and tracks nutrition. It's paired with a subscription service (social/software) that sends you curated boxes of fresh ingredients. An AI analyzes your nutritional data and suggests recipes to cook with your subscription box items to meet your health goals.
    - Names: NutriScale, The Smart Pantry, AITable

    Example 2:
    - Combination: e-ink display + public transport + local art
    - Invention Idea: Low-power e-ink displays installed in bus shelters and train stations (hardware) that showcase art from local artists. A companion app (software) allows commuters to learn more about the art and artists, vote for their favorites, and even purchase prints, creating a dynamic, city-wide digital art gallery.
    - Names: Art in Transit, Civic Canvas, Commuter Gallery

    Example 3:
    - Combination: escape rooms + historical education + mobile app
    - Invention Idea: A physical escape room experience (hardware/social) designed around a specific historical event. An integrated mobile app (software) provides clues, historical context, and augmented reality overlays that bring the story to life. The goal is to make learning history interactive and engaging.
    - Names: HistoQuest, TimeLock Puzzles, Epoch Escape
  `,
};

// --- HELPER FUNCTIONS ---

const getPrompt = (ideas, style) => {
  const selectedExamples = fewShotExamples[style] || fewShotExamples.hybrid;
  const combinedIdeas = ideas.join(' + ');

  return `
    You are an expert inventor and product designer. Your task is to brainstorm a novel invention by combining a given set of concepts.

    Follow these instructions:
    1.  Analyze the provided combination of ideas.
    2.  Write a compelling, one-paragraph description of a creative and plausible invention that integrates all the concepts.
    3.  Suggest exactly three short, catchy, and brandable names for the invention.
    4.  Format your response exactly as shown in the examples below, with "Invention Idea:" and "Names:" as the headers. Do not add any other headers or text.

    --- EXAMPLES ---
    ${selectedExamples}
    ---

    Now, generate an invention idea for the following combination:

    - Combination: ${combinedIdeas}
    - Invention Idea:
  `;
};

const fallbackGenerator = (ideas) => {
  const combinedIdeas = ideas.join(', ');
  return {
    text: `This is a fallback invention. Imagine a revolutionary new product that seamlessly combines ${combinedIdeas}. It would be a market-disrupting force, changing the way we live, work, and play. Its potential is limitless, offering unparalleled convenience and efficiency.

Invention Idea: A device that integrates ${combinedIdeas} into a single, user-friendly experience.
Names: Synergy Core, Fusion X, Omni-Tech`,
    fallback: true,
  };
};

const generateCombinations = (arr, k) => {
  const result = [];
  const recurse = (start, current) => {
    if (current.length === k) {
      result.push(current);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      recurse(i + 1, [...current, arr[i]]);
    }
  };
  recurse(0, []);
  return result;
};

// --- API CALL LOGIC ---

async function callGeminiApi(prompt) {
  if (!API_KEY) {
    console.warn('API_KEY not found. Using fallback generator.');
    return null;
  }

  const endpointUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
  
  const body = {
    contents: [{
      parts: [{
        text: prompt,
      }],
    }],
  };

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`API call failed with status ${response.status}:`, errorBody);
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    // Safely extract text from various possible response shapes
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ||
                 data?.candidates?.[0]?.text ||
                 '';

    if (!text) {
        console.error('Could not extract text from API response:', JSON.stringify(data, null, 2));
        throw new Error('Invalid API response format.');
    }

    return { text, fallback: false };
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return null; // Indicates failure, triggers fallback
  }
}

// --- API ENDPOINTS ---

app.post('/api/generate', async (req, res) => {
  const { selectedIdeas, style } = req.body;

  if (!selectedIdeas || selectedIdeas.length === 0 || !style) {
    return res.status(400).json({ error: 'Missing selectedIdeas or style' });
  }

  const prompt = getPrompt(selectedIdeas, style);
  let result = await callGeminiApi(prompt);

  if (!result) {
    result = fallbackGenerator(selectedIdeas);
  }

  res.json({ prompt, ...result });
});

app.post('/api/generate/batch', async (req, res) => {
  const { ideas, k, style } = req.body;

  if (!ideas || !k || !style) {
    return res.status(400).json({ error: 'Missing ideas, k, or style' });
  }

  const combinations = generateCombinations(ideas, k);
  const results = [];

  for (const combo of combinations) {
    const prompt = getPrompt(combo, style);
    let result = await callGeminiApi(prompt);

    if (!result) {
      result = fallbackGenerator(combo);
    }
    results.push({ prompt, ...result, combination: combo });
  }

  res.json(results);
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});