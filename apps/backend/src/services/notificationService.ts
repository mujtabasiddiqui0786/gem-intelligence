import { NotificationChannel, NotificationType, NotificationStatus } from "@gem/shared";
import { prisma } from "../config/prisma.js";
import { queues } from "../config/queue.js";

export const queueNotification = async (params: { orgId: string; type: NotificationType; payload: unknown; channel: NotificationChannel }) => {
  const notification = await prisma.notification.create({
    data: {
      orgId: params.orgId,
      type: params.type,
      payload: params.payload as any,
      channel: params.channel,
      status: NotificationStatus.PENDING
    }
  });
  await queues.notificationDispatch.add(notification.id, { notificationId: notification.id });
  return notification;
};

