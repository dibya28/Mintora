
import api from "./axios";

// Get all notifications
export const getNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

// Get unread notifications
export const getUnreadNotifications = async () => {
  const response = await api.get("/notifications/unread");
  return response.data;
};

// Get unread notification count
export const getUnreadCount = async () => {
  const response = await api.get("/notifications/unread-count");
  return response.data;
};

// Mark a notification as read
export const markNotificationAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async () => {
  await api.patch("/notifications/read-all");
};

// Delete a notification
export const deleteNotification = async (id) => {
  await api.delete(`/notifications/${id}`);
  return true;
};
