import { describe, it, expect, beforeEach } from "vitest";
import { useNotificationStore } from "@/stores/notification-store";
import type { AppNotification } from "@/types";

const mockNotification: AppNotification = {
  id: "n1",
  user_id: "u1",
  type: "payment_success",
  title: "Test",
  body: "Test body",
  data: {},
  is_read: false,
  created_at: new Date().toISOString(),
};

describe("NotificationStore", () => {
  beforeEach(() => {
    useNotificationStore.setState({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
    });
  });

  it("initial state is empty", () => {
    const state = useNotificationStore.getState();
    expect(state.notifications).toHaveLength(0);
    expect(state.unreadCount).toBe(0);
    expect(state.isLoading).toBe(false);
  });

  it("adds a notification", () => {
    useNotificationStore.getState().addNotification(mockNotification);
    const state = useNotificationStore.getState();
    expect(state.notifications).toHaveLength(1);
    expect(state.unreadCount).toBe(1);
  });

  it("marks notification as read", () => {
    useNotificationStore.getState().addNotification(mockNotification);
    useNotificationStore.getState().markAsRead("n1");
    const state = useNotificationStore.getState();
    expect(state.notifications[0].is_read).toBe(true);
    expect(state.unreadCount).toBe(0);
  });

  it("marks all as read", () => {
    useNotificationStore.getState().addNotification(mockNotification);
    useNotificationStore.getState().addNotification({
      ...mockNotification,
      id: "n2",
    });
    useNotificationStore.getState().markAllAsRead();
    const state = useNotificationStore.getState();
    expect(state.unreadCount).toBe(0);
    state.notifications.forEach((n) => expect(n.is_read).toBe(true));
  });

  it("removes notification and updates unread count", () => {
    useNotificationStore.getState().addNotification(mockNotification);
    useNotificationStore.getState().removeNotification("n1");
    const state = useNotificationStore.getState();
    expect(state.notifications).toHaveLength(0);
    expect(state.unreadCount).toBe(0);
  });

  it("sets notifications bulk", () => {
    const notifications: AppNotification[] = [
      { ...mockNotification, id: "n1", is_read: false },
      { ...mockNotification, id: "n2", is_read: true },
      { ...mockNotification, id: "n3", is_read: false },
    ];
    useNotificationStore.getState().setNotifications(notifications);
    const state = useNotificationStore.getState();
    expect(state.notifications).toHaveLength(3);
    expect(state.unreadCount).toBe(2);
  });

  it("does not go below 0 unread count", () => {
    useNotificationStore.getState().addNotification({
      ...mockNotification,
      is_read: true,
    });
    useNotificationStore.getState().markAsRead("n1");
    const state = useNotificationStore.getState();
    expect(state.unreadCount).toBe(0);
  });
});
