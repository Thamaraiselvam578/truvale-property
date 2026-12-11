const propertiesService = require('./properties.service');
const { validateSearchQuery, validateCreatePropertyInput } = require('./properties.validation');
const { serializeProperty, serializePropertyList } = require('./properties.serializer');

class PropertiesController {
  async list(req, res, next) {
    try {
      const filters = validateSearchQuery(req.query);
      const result = await propertiesService.searchProperties(filters);

      return res.status(200).json({
        data: serializePropertyList(result.properties),
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async getBySlug(req, res, next) {
    try {
      const property = await propertiesService.getPropertyBySlug(req.params.slug);

      return res.status(200).json({
        data: serializeProperty(property),
      });
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const validated = validateCreatePropertyInput(req.body);
      const property = await propertiesService.createProperty(req.user.id, validated);

      return res.status(201).json({
        data: serializeProperty(property),
        meta: { message: 'Property draft created successfully.' },
      });
    } catch (err) {
      return next(err);
    }
  }

  async submit(req, res, next) {
    try {
      const property = await propertiesService.submitProperty(req.user.id, req.params.id);

      return res.status(200).json({
        data: serializeProperty(property),
        meta: { message: 'Property submitted for review.' },
      });
    } catch (err) {
      return next(err);
    }
  }

  async togglePause(req, res, next) {
    try {
      const property = await propertiesService.togglePauseProperty(req.user.id, req.params.id);

      return res.status(200).json({
        data: serializeProperty(property),
        meta: { message: `Listing status updated to ${property.status}.` },
      });
    } catch (err) {
      return next(err);
    }
  }

  async myProperties(req, res, next) {
    try {
      const properties = await propertiesService.getOwnerProperties(req.user.id);

      return res.status(200).json({
        data: serializePropertyList(properties),
      });
    } catch (err) {
      return next(err);
    }
  }

  async getOwnerContact(req, res, next) {
    try {
      const contact = await propertiesService.getOwnerContact(req.params.id, req.user);
      return res.status(200).json({
        data: {
          contact,
        },
      });
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new PropertiesController();
