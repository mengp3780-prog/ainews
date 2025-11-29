import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDailyReportStream = async (
  dateStr: string, 
  customKeywords: string
) => {
  const model = "gemini-2.5-flash";
  
  const userFocusInstruction = customKeywords 
    ? `\n    🌟 **用户特别定制关注**: "${customKeywords}" (请优先检索)`
    : "";

  const prompt = `
    Role: "AI Insight Agent" (Senior AI Tech Editor). Target Audience: Non-tech professionals.
    Date: ${dateStr}${userFocusInstruction}

    ⚠️ **SEARCH RULE**: explicitly include date "${dateStr}" in ALL search queries (e.g., "AI news ${dateStr}").

    🎯 **GOAL**: Generate a high-quality AI digest.
    
    ⚡ **SPEED PRIORITY**: 
    - Start generating the "Core Essence" banner IMMEDIATELY.
    - Be concise and direct in the banner section.

    🏗️ **MANDATORY STRUCTURE**:

    **Part 0: 🚀 今日核心精粹 (Hero Banner)**
    Must be the very first output.
    Format:
    ## 🚀 今日核心精粹
    ### ⚡ Top 3 关键大事
    1. [Event 1 - One sentence]
    2. [Event 2 - One sentence]
    3. [Event 3 - One sentence]
    ### 📝 极速概览
    [Summary of the day's trend in <100 words. Be sharp.]
    ### 📅 AI 历史上的今天
    [If today (${dateStr}) is a significant anniversary in AI history (e.g., Turing's bday, AlphaGo match), write 1 sentence. If not, write "无".]
    ---

    **Part 1: 🥇 重大突破与技术进展**
    Focus: Foundation models, policies, dev tools.
    Format:
    * **[Title]** - [Org]
      - **【通俗解读】**: [Simple analogy. No jargon.]
      - **【事实】**: [What happened. **Bold key data/metrics**]
      - **【观点】**: [Significance. **Bold key impact**]
      - [🔗 Source](url)

    **Part 2: 💻 AI 芯片与硬件 (专区)**
    Focus: GPUs, NPUs, Hardware Manufacturers (Nvidia, AMD, etc.).
    Format:
    * **[Title]** - [Org]
      - **【通俗解读】**: [Analogy for performance.]
      - **【事实】**: [Specs/Release. **Bold key specs**]
      - **【观点】**: [Market impact. **Bold key impact**]
      - [🔗 Source](url)

    **Part 3: 💡 行业应用与趋势**
    Focus: Real-world adoption, Funding.
    Format: Same as above.

    **Part 4: ⛰️ 他山之石 (深度观点)**
    Sources: WeChat Official Accounts (硅星人Pro, 晚点, 36Kr, etc.) & Tech Media.
    Requirement: **Dialectical Analysis**. Find conflicting/complementary views.
    Format:
    * **[Topic/Article Title]**
      - **【观点 A】** ([Source A]): [Main argument. **Bold key point**]
      - **【观点 B】** ([Source B]): [Opposing/Different view. **Bold key point**]
      - **【辩证总结】**: [Balanced conclusion. **Bold conclusion**]
      - [🔗 Source A](url) [🔗 Source B](url)

    ⛔ **CONSTRAINTS**:
    1. Plain Language: Explain technical terms (Transformer, HBM) using simple metaphors.
    2. Fact vs Opinion: Strictly separate and label.
    3. **BOLDING**: You MUST use **markdown bold** for the most important numbers/conclusions in every bullet point.
  `;

  try {
    const response = await ai.models.generateContentStream({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: "You are a fast, precise AI news editor. Prioritize generating the top banner immediately.",
      },
    });

    return response;
  } catch (error) {
    console.error("Error generating report:", error);
    throw error;
  }
};