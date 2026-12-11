// Notifications Service
const prisma = require('../../db/client');
const { NotificationType } = require('../../constants/enums');

async function createNotification({ userId, title, message, type = NotificationType.INFO, link = null }) {
  if (!userId || !title || !message) return null;

  return prisma.notification.create({
    data: {
      userId,
      title,
      message,
      type,
      link,
    },
  });
}

async function getUserNotifications(userId) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId, read: false },
    }),
  ]);

  return {
    notifications,
    unreadCount,
  };
}

async function markAsRead(notificationId, userId) {
  const updated = await prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
    },
    data: {
      read: true,
    },
  });

  return { updated: updated.count > 0 };
}

async function markAllAsRead(userId) {
  const updated = await prisma.notification.updateMany({
    where: {
      userId,
      read: false,
    },
    data: {
      read: true,
    },
  });

  return { count: updated.count };
}

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
};
