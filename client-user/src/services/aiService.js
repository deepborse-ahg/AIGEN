import { apiClient } from "./api/client";

export async function analyzeProblem(problemText) {
  const response = await apiClient.post("/ai/analyze", { problemText });

  return {
    ...response.data.data,
    problemText
  };
}

export async function askAssistant(message, history = []) {
  const response = await apiClient.post("/ai/chat", { message, history });
  return response.data.data;
}
