// Saved Properties Controller
const savedService = require('./saved.service');

async function save(req, res, next) {
  try {
    const { id: propertyId } = req.params;
    const result = await savedService.saveProperty(req.user.id, propertyId);
    return res.status(200).json({
      data: result,
      meta: { message: 'Property saved to your bookmarks.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function unsave(req, res, next) {
  try {
    const { id: propertyId } = req.params;
    const result = await savedService.unsaveProperty(req.user.id, propertyId);
    return res.status(200).json({
      data: result,
      meta: { message: 'Property removed from your bookmarks.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function list(req, res, next) {
  try {
    const properties = await savedService.getSavedProperties(req.user.id);
    return res.json({
      data: { properties },
      meta: { total: properties.length },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  save,
  unsave,
  list,
};
