import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GeneratedQuestion {
  question: string;
  answer: string;
  analysis: string;
}

export interface AnalysisResult {
  originalText: string;
  knowledgePoint: string;
  generatedQuestions: GeneratedQuestion[];
}

export async function analyzeWrongQuestion(imageBase64: string): Promise<AnalysisResult> {
  const model = "gemini-3.1-pro-preview"; // Use Pro for better reasoning and OCR

  const prompt = `
    你是一个专业的全科教师。请分析这张包含错题的图片。
    1. 提取题目文本、选项（如果有）、标准答案（如果有）。
    2. 判断该题的核心知识点（例如：“一元二次方程根的判别式”、“现在完成时态”等）。
    3. 基于该知识点，生成3道相似的“举一反三”题目。
    
    要求：
    - 题目覆盖同一知识点的不同角度或变式。
    - 难度与原题相当或略有梯度。
    - 每道题附带正确答案。
    - 每道题附带解析，解析必须侧重“易错点分析”（例如：“本题常见错误是忘记讨论二次项系数为零的情况”）。
    
    请以 JSON 格式返回结果。
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64.split(",")[1] || imageBase64,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          originalText: { type: Type.STRING, description: "提取的题目文本" },
          knowledgePoint: { type: Type.STRING, description: "核心知识点" },
          generatedQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "生成的相似题" },
                answer: { type: Type.STRING, description: "正确答案" },
                analysis: { type: Type.STRING, description: "侧重易错点的解析" },
              },
              required: ["question", "answer", "analysis"],
            },
          },
        },
        required: ["originalText", "knowledgePoint", "generatedQuestions"],
      },
    },
  });

  return JSON.parse(response.text);
}
