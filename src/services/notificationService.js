import api from "./api";

function decodeVapidPublicKey(value) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = `${value}${padding}`
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const binary = window.atob(base64);

  return Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0),
  );
}

export async function registerCustomerWebPushSubscription() {
  if (
    !window.isSecureContext ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return false;
  }

  const vapidPublicKey = String(
    import.meta.env.VITE_VAPID_PUBLIC_KEY || "",
  ).trim();
  if (!vapidPublicKey) {
    throw new Error("VITE_VAPID_PUBLIC_KEY is not configured.");
  }

  let permission = Notification.permission;
  if (permission === "default") {
    permission = await Notification.requestPermission();
  }
  if (permission !== "granted") return false;

  await navigator.serviceWorker.register(
    "/push-service-worker.js",
  );
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();

  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: decodeVapidPublicKey(vapidPublicKey),
    });
  }

  if (!subscription) {
    throw new Error("The browser did not create a push subscription.");
  }

  await api.post("/notifications/web-subscription", {
    subscription: subscription.toJSON(),
  });

  return true;
}

export async function getCustomerNotifications({
  limit = 10,
  offset = 0,
  signal,
} = {}) {
  const result = await api.get("/notifications", {
    params: { limit, offset },
    signal,
  });

  if (
    !result ||
    !Array.isArray(result.items) ||
    !Number.isInteger(result.unread_count) ||
    !Number.isInteger(result.total)
  ) {
    throw new Error("The notification response was invalid.");
  }

  return {
    items: result.items,
    unreadCount: result.unread_count,
    total: result.total,
    limit: result.limit,
    offset: result.offset,
  };
}

export async function markCustomerNotificationRead(notificationId) {
  if (!notificationId) {
    throw new Error("Notification ID is required.");
  }

  return api.patch(
    `/notifications/${encodeURIComponent(notificationId)}/read`,
    {},
  );
}

export async function markAllCustomerNotificationsRead() {
  return api.patch("/notifications/read-all", {});
}
