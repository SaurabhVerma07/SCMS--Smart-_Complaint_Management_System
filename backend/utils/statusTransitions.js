/**
 * Allowed status transitions for officer/workflow updates.
 * Ensures complaints cannot move backward (e.g., Resolved -> Pending).
 */
const ALLOWED_TRANSITIONS = {
  Pending: ['Assigned', 'In Progress', 'Resolved', 'Rejected'],
  Assigned: ['In Progress', 'Resolved', 'Rejected'],
  'In Progress': ['Resolved', 'Rejected'],
  Resolved: ['Closed'],
  Rejected: ['Closed'],
  Closed: [],
};

/**
 * Checks whether transitioning from currentStatus to nextStatus is permitted.
 */
const isValidStatusTransition = (currentStatus, nextStatus) => {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

/**
 * Returns the list of valid next statuses from a given status.
 */
const getAllowedNextStatuses = (currentStatus) => ALLOWED_TRANSITIONS[currentStatus] || [];

module.exports = {
  ALLOWED_TRANSITIONS,
  isValidStatusTransition,
  getAllowedNextStatuses,
};
