import { AnalysisResult, DEFAULT_CATEGORIES } from "../types";
import { getCategories } from "./storageService";

// SiliconFlow Configuration
const API_KEY = "sk-omjbmodghlifkbfskyadzucfzgiiclihawvilkrtuzmjezoa";
const API_URL = "https://api.siliconflow.cn/v1/chat/completions";

// 修正：使用硅基流动标准的 GLM-4V 模型 ID。
// 注意：如果平台推出了特定的 "Thinking" 版本，请确保 ID 完全一致（区分大小写）。
// 目前使用标准的视觉模型 ID 以确保稳定性。
const MODEL = "THUDM/GLM-4.1V-9B-Thinking"; 

export const analyzeItemImage = async (base64Image: string): Promise<AnalysisResult> => {
  // Ensure base64 string has the correct data URI prefix for the API
  const imageUrl = base64Image.startsWith('data:') 
    ? base64Image 
    : `data:image/jpeg;base64,${base64Image}`;

  // Get current categories to guide the model
  const currentCategories = getCategories();

  // Construct the system/user prompt
  const systemPrompt = `你是一个专业的物品分类助手。
请分析用户上传的图片，识别图中的主要物品。
1. **物品名称**：使用简体中文，简短明确（不超过5个字）。
2. **分类**：从以下列表中选择一个最合适的分类：${currentCategories.join(', ')}。如果不确定或不在列表中，请归类为“其他”。

请务必只返回标准的 JSON 格式字符串，不要包含 Markdown 标记（如 \`\`\`json），不要包含其他解释性文字，也不要包含 <think> 标签。
格式示例：{"name": "牛奶", "category": "食品"}`;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: imageUrl
                }
              },
              {
                type: "text",
                text: systemPrompt
              }
            ]
          }
        ],
        max_tokens: 1024, // 增加 token 限制以防止截断
        temperature: 0.1, // Low temperature for more deterministic results
        stream: false
      })
    });

    if (!response.ok) {
        let errInfo = "Unknown Error";
        try {
            const errData = await response.json();
            errInfo = JSON.stringify(errData);
        } catch (e) {
            errInfo = await response.text();
        }
        console.error("SiliconFlow API Error Detail:", errInfo);
        throw new Error(`API Request Failed: ${response.status} - ${errInfo}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("No content received from AI");
    }

    // Clean up: Remove <think> blocks if the model outputs reasoning chains
    content = content.replace(/<think>[\s\S]*?<\/think>/g, '');
    
    // Clean up: Remove markdown code blocks
    content = content.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
        const result = JSON.parse(content);
        return {
            name: result.name || "未知物品",
            category: result.category || "其他"
        };
    } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Raw Content:", content);
        // Attempt to extract JSON if mixed with text
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                const fixResult = JSON.parse(jsonMatch[0]);
                 return {
                    name: fixResult.name || "未知物品",
                    category: fixResult.category || "其他"
                };
            } catch (e) {
                // ignore
            }
        }
        
        return {
            name: "识别失败",
            category: "其他"
        };
    }

  } catch (error) {
    console.error("Analysis Service Error:", error);
    return {
      name: "网络错误",
      category: "其他"
    };
  }
};