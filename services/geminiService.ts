
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, CSVData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeCSVData = async (csvData: CSVData): Promise<AnalysisResult> => {
  const sampleRows = csvData.rows.slice(0, 50);
  const prompt = `
    Analyze this CSV data structure and content. 
    Headers: ${csvData.headers.join(', ')}
    Sample Data (First 50 rows): ${JSON.stringify(sampleRows)}
    
    Task:
    1. Provide deep insights into what this dataset represents.
    2. Identify potential data quality issues (missing values, inconsistent types, outliers).
    3. Suggest cleaning operations performed.
    4. Propose EXACTLY 6 diverse visualizations. YOU MUST DIVERSIFY the "type" property. 
       Use exactly these types across the 6 charts:
       - 'bar': For categorical ranking.
       - 'line': For temporal or sequential trends.
       - 'pie': For part-to-whole distribution.
       - 'scatter': For correlation between two numeric variables.
       - 'heatmap': For density or 2D distribution (x and y should be categories, color intensity is count).
       - 'area': For volume trends over time.
    5. Suggest long-term project improvements and data collection strategies.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          detailedInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "summary", "keyFindings"]
            }
          },
          dataQuality: {
            type: Type.OBJECT,
            properties: {
              totalRows: { type: Type.NUMBER },
              errorsFound: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    column: { type: Type.STRING },
                    errorType: { type: Type.STRING },
                    resolution: { type: Type.STRING },
                    count: { type: Type.NUMBER }
                  },
                  required: ["column", "errorType", "resolution", "count"]
                }
              },
              cleaningActions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["totalRows", "errorsFound", "cleaningActions"]
          },
          visualizations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Must be one of: bar, line, pie, scatter, heatmap, area" },
                title: { type: Type.STRING },
                xAxis: { type: Type.STRING },
                yAxis: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["type", "title", "xAxis", "yAxis", "description"]
            }
          },
          futureRoadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                suggestion: { type: Type.STRING },
                impact: { type: Type.STRING }
              },
              required: ["category", "suggestion", "impact"]
            }
          }
        },
        required: ["overview", "detailedInsights", "dataQuality", "visualizations", "futureRoadmap"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
