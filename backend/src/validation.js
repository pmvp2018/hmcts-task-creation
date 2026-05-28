const ALLOWED_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

function isValidIsoDateTime(value) {
  if (typeof value !== 'string' || !value.trim()) {
    return false;
  }

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp);
}

function validateCreateTask(body) {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Request body is required and must be a JSON object.'];
  }

  if (typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('Title is required.');
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('Description must be a string when provided.');
  }

  if (!ALLOWED_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }

  if (!isValidIsoDateTime(body.dueDateTime)) {
    errors.push('dueDateTime must be a valid date/time string (ISO format recommended).');
  }

  return errors;
}

function validateUpdateStatus(body) {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Request body is required and must be a JSON object.'];
  }

  if (!ALLOWED_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
  }

  return errors;
}

module.exports = {
  ALLOWED_STATUSES,
  validateCreateTask,
  validateUpdateStatus,
};
