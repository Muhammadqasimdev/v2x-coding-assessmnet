const VEHICLE_TYPES = ['car', 'truck', 'bus', 'motorcycle', 'bicycle'];

function validateTrafficBody(body, partial = false) {
  const errors = [];

  if (!partial || body.country !== undefined) {
    if (typeof body.country !== 'string' || body.country.trim().length === 0) {
      errors.push('country is required and must be a non-empty string');
    } else if (body.country.trim().length > 100) {
      errors.push('country must be 100 characters or fewer');
    }
  }

  if (!partial || body.vehicle_type !== undefined) {
    if (typeof body.vehicle_type !== 'string' || body.vehicle_type.trim().length === 0) {
      errors.push('vehicle_type is required and must be a non-empty string');
    } else if (!VEHICLE_TYPES.includes(body.vehicle_type.trim().toLowerCase())) {
      errors.push(`vehicle_type must be one of: ${VEHICLE_TYPES.join(', ')}`);
    }
  }

  if (!partial || body.count !== undefined) {
    const count = Number(body.count);
    if (!Number.isInteger(count) || count < 0) {
      errors.push('count is required and must be a non-negative integer');
    }
  }

  if (body.recorded_at !== undefined && body.recorded_at !== null && body.recorded_at !== '') {
    const date = new Date(body.recorded_at);
    if (Number.isNaN(date.getTime())) {
      errors.push('recorded_at must be a valid date');
    }
  }

  return errors;
}

function validateCreate(req, res, next) {
  const errors = validateTrafficBody(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('; ') });
  }
  next();
}

function validateUpdate(req, res, next) {
  const errors = validateTrafficBody(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join('; ') });
  }
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'At least one field is required for update' });
  }
  next();
}

module.exports = { validateCreate, validateUpdate, VEHICLE_TYPES };
