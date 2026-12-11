// Notifications Controller
const notificationsService = require('./notifications.service');

async function listForUser(req, res, next) {
  try {
    const data = await notificationsService.getUserNotifications(req.user.id);
    return res.json({ data });
  } catch (err) {
    return next(err);
  }
}

async function markRead(req, res, next) {
  try {
    const { id } = req.params;
    const result = await notificationsService.markAsRead(id, req.user.id);
    return res.json({ data: result });
  } catch (err) {
    return next(err);
  }
}

async function markAllRead(req, res, next) {
  try {
    const result = await notificationsService.markAllAsRead(req.user.id);
    return res.json({ data: result });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listForUser,
  markRead,
  markAllRead,
};
