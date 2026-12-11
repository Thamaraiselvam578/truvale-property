// Enquiries Controller
const enquiriesService = require('./enquiries.service');
const { validateCreateEnquiry, validateUpdateEnquiryStatus } = require('./enquiries.validation');

async function create(req, res, next) {
  try {
    const { id: propertyId } = req.params;
    const validatedData = validateCreateEnquiry(req.body);
    const enquiry = await enquiriesService.createEnquiry(propertyId, validatedData, req.user);

    return res.status(201).json({
      data: { enquiry },
      meta: { message: 'Your enquiry has been delivered to the property owner.' },
    });
  } catch (err) {
    return next(err);
  }
}

async function listForUser(req, res, next) {
  try {
    const type = req.query.type; // 'received' | 'sent'
    let data;

    if (type === 'received') {
      data = await enquiriesService.getReceivedEnquiries(req.user.id);
    } else if (type === 'sent') {
      data = await enquiriesService.getSentEnquiries(req.user.id, req.user.email);
    } else {
      // Return both if unspecified
      const [received, sent] = await Promise.all([
        enquiriesService.getReceivedEnquiries(req.user.id),
        enquiriesService.getSentEnquiries(req.user.id, req.user.email),
      ]);
      data = { received, sent };
    }

    return res.json({ data });
  } catch (err) {
    return next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = validateUpdateEnquiryStatus(req.body);
    const enquiry = await enquiriesService.updateEnquiryStatus(id, status, req.user.id);

    return res.json({
      data: { enquiry },
      meta: { message: `Enquiry status updated to ${status}.` },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  create,
  listForUser,
  updateStatus,
};
