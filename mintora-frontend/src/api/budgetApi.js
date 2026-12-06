
import api from "./axios";

// Get all budgets for a year
export const getBudgetsByYear = async (year) => {
  const response = await api.get(`/budgets?year=${year}`);
  return response.data;
};

// Get budgets for a specific month
export const getBudgetsByMonth = async (year, month) => {
  const response = await api.get(
    `/budgets/month?year=${year}&month=${month}`
  );
  return response.data;
};

// Create a budget
export const createBudget = async (budgetData) => {
  const response = await api.post("/budgets", budgetData);
  return response.data;
};

// Update a budget
export const updateBudget = async (id, budgetData) => {
  const response = await api.put(`/budgets/${id}`, budgetData);
  return response.data;
};

// Delete a budget
export const deleteBudget = async (id) => {
  const response = await api.delete(`/budgets/${id}`);
  return response.data;
};
