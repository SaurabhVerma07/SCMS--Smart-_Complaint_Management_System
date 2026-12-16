const Complaint = require('../models/Complaint');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const { isValidStatusTransition, getAllowedNextStatuses } = require('../utils/statusTransitions');
const escapeRegex = require('../utils/escapeRegex');

/**
 * @desc    List complaints assigned to the logged-in officer
 * @route   GET /api/officer/complaints
 * @access  Officer
 */
const getAssignedComplaints = asyncHandler(async (req, res) => {
  const { status, priority, search, page = 1, limit = 10 } = req.query;

  const filter = { assignedTo: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { complaintId: regex },
      { title: regex },
      { description: regex },
      { location: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [complaints, total] = await Promise.all([
    Complaint.find(filter)
      .populate('category', 'name')
      .populate('department', 'name')
      .populate('citizen', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Complaint.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    complaints,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

/**
 * @desc    Get detail of a complaint assigned to the logged-in officer
 * @route   GET /api/officer/complaints/:id
 * @access  Officer
 */
const getOfficerComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('category', 'name')
    .populate('department', 'name')
    .populate('citizen', 'name email phone')
    .populate('assignedTo', 'name email phone department')
    .populate('timeline.updatedBy', 'name email role');

  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (
    !complaint.assignedTo ||
    complaint.assignedTo._id.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied. This complaint is not assigned to you.', 403);
  }

  res.status(200).json({
    success: true,
    complaint,
    allowedNextStatuses: getAllowedNextStatuses(complaint.status),
  });
});

/**
 * @desc    Update complaint status and push remark to timeline
 * @route   PUT /api/officer/complaints/:id/status
 * @access  Officer
 */
const updateComplaintStatus = asyncHandler(async (req, res) => {
  const { status, remark } = req.body;

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  if (
    !complaint.assignedTo ||
    complaint.assignedTo.toString() !== req.user._id.toString()
  ) {
    throw new AppError('Access denied. This complaint is not assigned to you.', 403);
  }

  if (!isValidStatusTransition(complaint.status, status)) {
    const allowed = getAllowedNextStatuses(complaint.status);
    const hint = allowed.length
      ? `Allowed next statuses: ${allowed.join(', ')}.`
      : 'This complaint is already closed and cannot be updated further.';
    throw new AppError(
      `Invalid status transition from '${complaint.status}' to '${status}'. ${hint}`,
      400
    );
  }

  complaint.status = status;
  complaint.timeline.push({
    status,
    remark: remark.trim(),
    updatedBy: req.user._id,
    timestamp: new Date(),
  });

  await complaint.save();

  const updated = await Complaint.findById(complaint._id)
    .populate('category', 'name')
    .populate('department', 'name')
    .populate('citizen', 'name email phone')
    .populate('assignedTo', 'name email phone department')
    .populate('timeline.updatedBy', 'name email role');

  res.status(200).json({
    success: true,
    message: `Complaint status updated to ${status}.`,
    complaint: updated,
    allowedNextStatuses: getAllowedNextStatuses(updated.status),
  });
});

module.exports = {
  getAssignedComplaints,
  getOfficerComplaintById,
  updateComplaintStatus,
};
