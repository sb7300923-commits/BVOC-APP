import { GoogleGenAI, Type } from "@google/genai";
import { PracticalPlan, UserAnswer, UserProfile, SessionAnalysis } from "../types";

// Helper to get AI instance safely
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// 1. Generate the Practical Plan JSON (Now aware of User Profile)
export const generatePracticalPlan = async (topic: string, field: string, profile: UserProfile): Promise<PracticalPlan> => {
  const ai = getAI();
  
  const memoryContext = `
    User Profile Context:
    - Name: ${profile.name}
    - Education Level: ${profile.educationLevel || "General"}
    - Preferred Difficulty: ${profile.difficultyPreference || "Intermediate"}
    - Average Score: ${profile.averageScore}%
    - Known Strengths: ${profile.strengths.join(', ') || "None yet"}
    - Known Weaknesses: ${profile.weaknesses.join(', ') || "None yet"}
    
    Instruction:
    - Tailor the complexity, terminology, and depth of the practical to the user's Education Level (${profile.educationLevel}).
    - Adjust the difficulty based on their Preference (${profile.difficultyPreference}) and their Average Score.
    - If the user has a low score or specific weaknesses related to this topic, simplify the steps slightly and focus on explaining those concepts.
    - If the user has a high score (>80%) or sets difficulty to Advanced, increase the difficulty of the 'isInteractive' questions (make them analytical rather than just observational).
    - Address the user by name in the objective or intro if natural.
  `;

  const prompt = `
    ${memoryContext}
    
    Create a detailed, step-by-step practical laboratory or field session plan for the topic: "${topic}" in the field of "${field}".
    
    The plan must be realistic, educational, and designed for a simulation app.
    It must include:
    1. A clear objective.
    2. A list of PPE (Personal Protective Equipment) required.
    3. A list of Tools/Apparatus.
    4. A series of steps (approx 5-8 steps).
    
    Each step must have:
    - A 'visualPrompt': A highly detailed, photorealistic description of exactly what the student should see in this step. This will be used to generate an image. Include details about lighting, textures, apparatus arrangement, and state of the experiment.
    - An 'isInteractive' flag. If true, include a specific 'question' asking the student to measure, observe, or identify something in the scene.
    
    Output purely strictly in JSON format matching the schema.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          objective: { type: Type.STRING },
          field: { type: Type.STRING },
          ppe: { type: Type.ARRAY, items: { type: Type.STRING } },
          tools: { type: Type.ARRAY, items: { type: Type.STRING } },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                visualPrompt: { type: Type.STRING },
                isInteractive: { type: Type.BOOLEAN },
                question: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING }
              },
              required: ["id", "title", "description", "visualPrompt", "isInteractive"]
            }
          }
        },
        required: ["title", "objective", "field", "ppe", "tools", "steps"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text) as PracticalPlan;
};

// 2. Generate the Visual Scene (Image)
export const generateSceneImage = async (visualPrompt: string): Promise<string> => {
  const ai = getAI();
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Photorealistic, educational, clear, high definition: ${visualPrompt}` }
      ]
    },
  });

  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("Failed to generate image");
};

// 3. Evaluate Student Answer
export const evaluateStudentAnswer = async (
  question: string, 
  userResponse: string, 
  context: string,
  stepTitle: string
): Promise<UserAnswer> => {
  const ai = getAI();

  const prompt = `
    Context: Practical Step "${stepTitle}".
    Question: "${question}"
    Correct Context/Expected: "${context}"
    Student Answer: "${userResponse}"

    Evaluate the student's answer. 
    1. Determine if it is effectively correct.
    2. Provide the strictly correct answer.
    3. Provide a clear, step-by-step explanation of WHY the correct answer is correct and WHY the student might be wrong (if applicable). Never be vague. Explain the science.
    4. Provide a short learning tip.

    Output JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isCorrect: { type: Type.BOOLEAN },
          correctAnswer: { type: Type.STRING },
          explanation: { type: Type.STRING },
          learningTip: { type: Type.STRING }
        },
        required: ["isCorrect", "correctAnswer", "explanation", "learningTip"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  
  return {
    stepId: -1, 
    question,
    userResponse,
    isCorrect: result.isCorrect,
    correctAnswer: result.correctAnswer,
    explanation: result.explanation,
    learningTip: result.learningTip
  };
};

// 4. Generate Final Session Report & Update Memory
export const analyzeSessionPerformance = async (
  profile: UserProfile,
  topic: string,
  history: UserAnswer[]
): Promise<SessionAnalysis> => {
  const ai = getAI();

  const historyText = history.map(h => 
    `Q: ${h.question} | Answer: ${h.userResponse} | Correct: ${h.isCorrect}`
  ).join('\n');

  const prompt = `
    Analyze this practical session for student "${profile.name}".
    Education Level: ${profile.educationLevel}
    Topic: ${topic}
    Previous Strengths: ${profile.strengths.join(', ')}
    Previous Weaknesses: ${profile.weaknesses.join(', ')}
    
    Session History:
    ${historyText}

    Task:
    1. Determine a Performance Level (Excellent, Good, Fair, Needs Improvement).
    2. Write a short, encouraging summary of their performance.
    3. List 3 Key Learning Points based on their specific mistakes or the core concepts of the practical.
    4. Suggest ONE specific next practical topic to reinforce learning or advance.
    5. Update the list of strengths and weaknesses based on this session. (e.g. if they failed calculations, add "Math" to weaknesses).

    Output JSON.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          performanceLevel: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyLearningPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedNextTopic: { type: Type.STRING },
          updatedStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          updatedWeaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["performanceLevel", "summary", "keyLearningPoints", "suggestedNextTopic", "updatedStrengths", "updatedWeaknesses"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI analysis");
  return JSON.parse(text) as SessionAnalysis;
};
