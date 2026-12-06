import axios from "./axios";

export const getSmartBudgetPlan = async (month) => {
  try {
    const params = month ? { month } : {};

    const response = await axios.get("/smart-budget-planner", {
      params,
    });

    return response.data;
  } catch (error) {
    console.error("Failed to fetch smart budget plan:", error);
    throw error;
  }
};

export const applySmartBudgetRecommendations = async (payload) => {
  try {
    const response = await axios.post(
      "/smart-budget-planner/apply",
      payload
    );

    return response.data;
  } catch (error) {
    console.error("Failed to apply smart budget recommendations:", error);
    throw error;
  }
};