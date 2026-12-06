
import api from "./axios";

// Get all savings goals
export const getSavingsGoals = async () => {
  const response = await api.get("/savings-goals");
  return response.data;
};

// Get a savings goal by ID
export const getSavingsGoalById = async (id) => {
  const response = await api.get(`/savings-goals/${id}`);
  return response.data;
};

// Create a savings goal
export const createSavingsGoal = async (goalData) => {
  const response = await api.post("/savings-goals", goalData);
  return response.data;
};

// Update a savings goal
export const updateSavingsGoal = async (id, goalData) => {
  const response = await api.put(`/savings-goals/${id}`, goalData);
  return response.data;
};

// Deposit money into a savings goal
export const depositToSavingsGoal = async (id, amount) => {
  const response = await api.patch(`/savings-goals/${id}/deposit`, null, {
    params: { amount },
  });
  return response.data;
};

// Withdraw money from a savings goal
export const withdrawFromSavingsGoal = async (id, amount) => {
  const response = await api.patch(`/savings-goals/${id}/withdraw`, null, {
    params: { amount },
  });
  return response.data;
};

// Delete a savings goal
export const deleteSavingsGoal = async (id) => {
  await api.delete(`/savings-goals/${id}`);
  return true;
};
