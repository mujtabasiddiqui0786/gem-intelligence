import { Job } from "bullmq";
import { NotificationDispatchJobPayload, NotificationChannel, NotificationStatus } from "@gem/shared";
import { prisma } from "../config/prisma.js";

export const handleNotificationDispatch = async (job: Job<NotificationDispatchJobPayload>) => {
  const notification = await prisma.notification.findUnique({ where: { id: job.data.notificationId } });
  if (!notification) return;

  try {
    if (notification.channel === NotificationChannel.EMAIL) {
      console.log(`[worker] email notification ${notification.id}`, notification.payload);
    } else if (notification.channel === NotificationChannel.WHATSAPP) {
      console.log(`[worker] whatsapp notification ${notification.id}`, notification.payload);
    } else {
      console.log(`[worker] in-app notification ${notification.id}`, notification.payload);
    }
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: NotificationStatus.SENT, sentAt: new Date() }
    });
  } catch (err: any) {
    await prisma.notification.update({
      where: { id: notification.id },
      data: { status: NotificationStatus.FAILED, sentAt: new Date() }
    });
    throw err;
  }
};

