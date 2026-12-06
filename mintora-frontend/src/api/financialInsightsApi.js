
import axios from "./axios";

export const getFinancialInsights = async (month) => {
  try {
    const params = month ? { month } : {};

    const response = await axios.get("/financial-insights", {
      params,
    });

    return response.data;
  } catch (error) {
    console.error("Failed to fetch financial insights:", error);
    throw error;
  }
};
