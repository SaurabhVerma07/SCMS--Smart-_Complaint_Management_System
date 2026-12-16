const path = require('path');
const fs = require('fs');
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const Department = require('../models/Department');
const asyncHandler = require('../middleware/asyncHandler');
const { AppError } = require('../middleware/errorMiddleware');
const escapeRegex = require('../utils/escapeRegex');

const populateComplaintQuery = (query) =>
  query
    .populate('category', 'name')
    .populate('department', 'name')
    .populate('citizen', 'name email phone')
    .populate('assignedTo', 'name email phone department')
    .populate('timeline.updatedBy', 'name email role');

/**
 * Verifies whether the current user is allowed to access the complaint.
 */
const assertComplaintAccess = (complaint, user) => {
  const userId = user._id.toString();
  const citizenId = complaint.citizen?._id
    ? complaint.citizen._id.toString()
    : complaint.citizen?.toString();
  const assignedId = complaint.assignedTo?._id
    ? complaint.assignedTo._id.toString()
    : complaint.assignedTo?.toString();

  const isOwner = citizenId === userId;
  const isAssignedOfficer = Boolean(assignedId && assignedId === userId);
  const isAdmin = user.role === 'admin';

  if (user.role === 'citizen' && !isOwner) {
    throw new AppError('Access denied. You can only view your own complaints.', 403);
  }

  if (user.role === 'officer' && !isAssignedOfficer) {
    throw new AppError('Access denied. You can only view complaints assigned to you.', 403);
  }

  if (!isOwner && !isAssignedOfficer && !isAdmin) {
    throw new AppError('Access denied.', 403);
  }
};

const deleteFiles = (files = []) => {
  files.forEach((file) => {
    if (file?.path) {
      fs.unlink(file.path, () => {});
    }
  });
};

/**
 * @desc    Submit a new complaint (citizen)
 * @route   POST /api/complaints
 * @access  Citizen
 */
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, department, priority = 'medium', location } = req.body;
  const uploadedFiles = req.files || [];

  try {
    const [deptDoc, catDoc] = await Promise.all([
      Department.findById(department),
      Category.findById(category),
    ]);

    if (!deptDoc) {
      throw new AppError('Selected department does not exist.', 404);
    }
    if (!catDoc) {
      throw new AppError('Selected category does not exist.', 404);
    }
    if (catDoc.department.toString() !== deptDoc._id.toString()) {
      throw new AppError('Selected category does not belong to the chosen department.', 400);
    }

    const attachments = uploadedFiles.map((file) => `/uploads/${file.filename}`);

    const complaint = await Complaint.create({
      title: title.trim(),
      description: description.trim(),
      category: catDoc._id,
      department: deptDoc._id,
      priority,
      location: location.trim(),
      attachments,
      status: 'Pending',
      citizen: req.user._id,
      timeline: [
        {
          status: 'Pending',
          remark: 'Complaint submitted by citizen.',
          updatedBy: req.user._id,
          timestamp: new Date(),
        },
      ],
    });

    const populated = await populateComplaintQuery(Complaint.findById(complaint._id));

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: populated,
    });
  } catch (error) {
    deleteFiles(uploadedFiles);
    throw error;
  }
});

/**
 * @desc    List logged-in citizen's complaints with filters and pagination
 * @route   GET /api/complaints/my
 * @access  Citizen
 */
const getMyComplaints = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 10 } = req.query;

  const filter = { citizen: req.user._id };

  if (status) {
    filter.status = status;
  }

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

  const [complaints, total, summaryAgg] = await Promise.all([
    populateComplaintQuery(
      Complaint.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum)
    ),
    Complaint.countDocuments(filter),
    Complaint.aggregate([
      { $match: { citizen: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const statusCounts = summaryAgg.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  const totalAll = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);

  res.status(200).json({
    success: true,
    complaints,
    summary: {
      total: totalAll,
      pending: statusCounts.Pending || 0,
      assigned: statusCounts.Assigned || 0,
      inProgress: statusCounts['In Progress'] || 0,
      resolved: (statusCounts.Resolved || 0) + (statusCounts.Closed || 0),
      rejected: statusCounts.Rejected || 0,
      closed: statusCounts.Closed || 0,
    },
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

/**
 * @desc    Get complaint detail with full timeline (owner, assigned officer, or admin)
 * @route   GET /api/complaints/:id
 * @access  Private (owner citizen / assigned officer / admin)
 */
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await populateComplaintQuery(Complaint.findById(req.params.id));

  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  assertComplaintAccess(complaint, req.user);

  res.status(200).json({
    success: true,
    complaint,
  });
});

/**
 * @desc    Stream a protected complaint attachment to authorized users
 * @route   GET /api/complaints/:id/attachments/:filename
 * @access  Private (owner citizen / assigned officer / admin)
 */
const getComplaintAttachment = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    throw new AppError('Complaint not found.', 404);
  }

  assertComplaintAccess(complaint, req.user);

  const safeFilename = path.basename(req.params.filename);
  const expectedPath = `/uploads/${safeFilename}`;

  if (!complaint.attachments.includes(expectedPath)) {
    throw new AppError('Attachment not found for this complaint.', 404);
  }

  const diskPath = path.join(__dirname, '..', 'uploads', safeFilename);
  if (!fs.existsSync(diskPath)) {
    throw new AppError('Attachment file does not exist on the server.', 404);
  }

  res.sendFile(diskPath);
});

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getComplaintAttachment,
};
