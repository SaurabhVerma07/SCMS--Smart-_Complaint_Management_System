const Complaint = require('../models/Complaint');
const { COMPLAINT_STATUSES } = require('../models/Complaint');
const Department = require('../models/Department');
const Category = require('../models/Category');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Builds the last N calendar months (oldest to newest) for consistent chart axes.
 */
const buildLastMonths = (count = 6) => {
  const now = new Date();
  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const monthIndex = d.getMonth();
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    months.push({
      key,
      label: `${MONTH_NAMES[monthIndex]} ${year}`,
    });
  }
  return months;
};

/**
 * @desc    Get system-wide statistics and chart aggregations for Admin
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getAdminStats = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalComplaints,
    activeOfficers,
    statusAgg,
    deptAgg,
    catAgg,
    priorityAgg,
    monthlyAgg,
    resolutionAgg,
    allDepartments,
    allCategories,
  ] = await Promise.all([
    Complaint.countDocuments(),
    User.countDocuments({ role: 'officer', isActive: true }),
    Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
    ]),
    Complaint.aggregate([
      { $match: { status: { $in: ['Resolved', 'Closed'] } } },
      {
        $addFields: {
          resolvedEntry: {
            $first: {
              $filter: {
                input: '$timeline',
                as: 'entry',
                cond: { $eq: ['$$entry.status', 'Resolved'] },
              },
            },
          },
        },
      },
      {
        $project: {
          resolutionMs: {
            $subtract: [
              { $ifNull: ['$resolvedEntry.timestamp', '$updatedAt'] },
              '$createdAt',
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgMs: { $avg: '$resolutionMs' },
          resolvedCount: { $sum: 1 },
        },
      },
    ]),
    Department.find().select('name').sort({ name: 1 }),
    Category.find().select('name').sort({ name: 1 }),
  ]);

  // Totals by status
  const statusMap = new Map(statusAgg.map((item) => [item._id, item.count]));
  const byStatus = COMPLAINT_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0,
  }));

  // Totals by department (include departments with 0 complaints)
  const deptMap = new Map(deptAgg.map((item) => [String(item._id), item.count]));
  const byDepartment = allDepartments.map((dept) => ({
    departmentId: dept._id,
    department: dept.name,
    count: deptMap.get(String(dept._id)) || 0,
  }));

  // Totals by category
  const catMap = new Map(catAgg.map((item) => [String(item._id), item.count]));
  const byCategory = allCategories.map((cat) => ({
    categoryId: cat._id,
    category: cat.name,
    count: catMap.get(String(cat._id)) || 0,
  }));

  // Totals by priority
  const priorityMap = new Map(priorityAgg.map((item) => [item._id, item.count]));
  const byPriority = ['low', 'medium', 'high'].map((priority) => ({
    priority,
    label: priority.charAt(0).toUpperCase() + priority.slice(1),
    count: priorityMap.get(priority) || 0,
  }));

  // Monthly trend (last 6 months)
  const monthLookup = new Map(
    monthlyAgg.map((item) => [
      `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
      item.count,
    ])
  );
  const monthlyTrend = buildLastMonths(6).map((m) => ({
    month: m.label,
    yearMonth: m.key,
    count: monthLookup.get(m.key) || 0,
  }));

  // Average resolution time
  const avgMs = resolutionAgg[0]?.avgMs || 0;
  const averageResolutionHours = avgMs > 0 ? Number((avgMs / (1000 * 60 * 60)).toFixed(1)) : 0;
  const averageResolutionDays = avgMs > 0 ? Number((avgMs / (1000 * 60 * 60 * 24)).toFixed(1)) : 0;

  res.status(200).json({
    success: true,
    stats: {
      totalComplaints,
      activeOfficers,
      pendingCount: statusMap.get('Pending') || 0,
      assignedCount: statusMap.get('Assigned') || 0,
      inProgressCount: statusMap.get('In Progress') || 0,
      resolvedCount: (statusMap.get('Resolved') || 0) + (statusMap.get('Closed') || 0),
      averageResolutionHours,
      averageResolutionDays,
      byStatus,
      byDepartment,
      byCategory,
      byPriority,
      monthlyTrend,
    },
  });
});

/**
 * @desc    Get status counts for complaints assigned to logged-in officer
 * @route   GET /api/officer/stats
 * @access  Officer
 */
const getOfficerStats = asyncHandler(async (req, res) => {
  const agg = await Complaint.aggregate([
    { $match: { assignedTo: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const statusMap = new Map(agg.map((item) => [item._id, item.count]));
  const byStatus = COMPLAINT_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0,
  }));

  const total = agg.reduce((sum, item) => sum + item.count, 0);

  res.status(200).json({
    success: true,
    stats: {
      total,
      assigned: statusMap.get('Assigned') || 0,
      inProgress: statusMap.get('In Progress') || 0,
      resolved: statusMap.get('Resolved') || 0,
      rejected: statusMap.get('Rejected') || 0,
      closed: statusMap.get('Closed') || 0,
      byStatus,
    },
  });
});

module.exports = {
  getAdminStats,
  getOfficerStats,
};
