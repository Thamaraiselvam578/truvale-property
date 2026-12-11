// Visits Controller
const visitsService = require('./visits.service');
const { validateCreateVisit, validateRespondVisit } = require('./visits.validation');

async function create(req, res, next) {
  try {
    const { id: propertyId } = req.params;
    const validatedData = validateCreateVisit(req.body);
    const visitRequest = await visitsService.createVisitRequest(propertyId, req.user.id, validatedData);

    return res.status(201).json({
      data: { visitRequest },
      meta: { message: 'Visit appointment requested. The property owner will review and confirm.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function listForUser(req, res, next) {
  try {
    const data = await visitsService.getUserVisits(req.user.id);
    return res.json({ data });
  } catch (err) {
    return next(err);
  }
}

async function respond(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = validateRespondVisit(req.body);
    const visitRequest = await visitsService.respondToVisit(id, req.user.id, status);

    return res.json({
      data: { visitRequest },
      meta: { message: `Visit appointment has been marked as ${status}.` },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  create,
  listForUser,
  respond,
};
