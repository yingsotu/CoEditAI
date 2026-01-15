const API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEFAULT_MODEL = 'deepseek-chat';
export class DeepSeekService {
    constructor(apiKey, model = DEFAULT_MODEL) {
        this.apiKey = apiKey;
        this.model = model;
    }
    async generateSuggestion(text, annotation) {
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify({
                    model: this.model,
                    messages: [
                        {
                            role: 'system',
                            content: '你是一个专业的文本编辑助手，根据批注建议修改文本。只返回修改后的文本，不要添加任何其他解释或格式。'
                        },
                        {
                            role: 'user',
                            content: `原文: ${text}\n批注: ${annotation}\n请根据批注建议修改这段文本。`
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                })
            });
            if (!response.ok) {
                const errorData = await response.json();
                if (response.status === 401) {
                    throw new Error('API密钥无效，请检查配置');
                }
                if (response.status === 429) {
                    throw new Error('API调用次数超限，请稍后重试');
                }
                if (response.status === 500) {
                    throw new Error('DeepSeek服务器错误，请稍后重试');
                }
                throw new Error(errorData.error?.message || '生成建议失败');
            }
            const data = await response.json();
            if (!data.choices || data.choices.length === 0) {
                throw new Error('未返回修改建议');
            }
            const suggestedText = data.choices[0].message.content.trim();
            if (!suggestedText) {
                throw new Error('修改建议为空');
            }
            return suggestedText;
        }
        catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('网络连接错误，请检查网络设置');
        }
    }
    async generateMultipleSuggestions(annotations) {
        try {
            const promises = annotations.map(item => this.generateSuggestion(item.text, item.annotation));
            return await Promise.all(promises);
        }
        catch (error) {
            console.error('批量生成建议失败:', error);
            throw error;
        }
    }
}
export const getStoredAPIKey = () => {
    try {
        const config = localStorage.getItem('deepseek_api_config');
        if (config) {
            const { apiKey } = JSON.parse(config);
            return apiKey;
        }
        return null;
    }
    catch {
        return null;
    }
};
export const validateAPIKey = (apiKey) => {
    return apiKey.startsWith('sk-') && apiKey.length > 20;
};
