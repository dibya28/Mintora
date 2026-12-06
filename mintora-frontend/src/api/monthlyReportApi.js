
import axios from "axios";

const API_URL = "http://localhost:8080/api/monthly-reports";

const getAuthConfig = () => {
  const token = localStorage.getItem("mintora_token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getMonthlyFinancialReport = async (month) => {
  const response = await axios.get(API_URL, {
    ...getAuthConfig(),
    params: month ? { month } : {},
  });

  return response.data;
};
