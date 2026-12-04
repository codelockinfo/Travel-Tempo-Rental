const {
  createVehicleType,
  deleteVehicleType,
  listAdminVehicleTypes,
  listPublicVehicleTypes,
  updateVehicleType,
  updateVehicleTypeStatus,
} = require('../models/vehicleTypeModel');
const { notifyNewVehicleType } = require('../services/slackNotificationService');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function validateVehicleTypePayload(body = {}, { isUpdate = false } = {}) {
  const { name, slug, default_capacity, description, image, status, sort_order } = body;

  if (!isUpdate || name !== undefined) {
    const cleanName = String(name || '').trim();
    if (!cleanName) {
      return 'Vehicle type name is required';
    }
    if (cleanName.length < 2 || cleanName.length > 80) {
      return 'Vehicle type name must be between 2 and 80 characters';
    }
  }

  if (slug !== undefined && slug !== null && String(slug).trim() !== '') {
    const cleanSlug = String(slug).trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(cleanSlug)) {
      return 'Slug may only contain lowercase letters, numbers, and hyphens';
    }
    if (cleanSlug.length > 120) {
      return 'Slug must not exceed 120 characters';
    }
  }

  if (default_capacity !== undefined && default_capacity !== null) {
    if (String(default_capacity).trim().length > 50) {
      return 'Default capacity must not exceed 50 characters';
    }
  }

  if (description !== undefined && description !== null) {
    if (String(description).trim().length > 500) {
      return 'Description must not exceed 500 characters';
    }
  }

  if (sort_order !== undefined && sort_order !== '' && sort_order !== null) {
    const num = Number(sort_order);
    if (!Number.isInteger(num) || num < 0) {
      return 'Sort order must be a whole number (0 or greater)';
    }
  }

  if (status !== undefined && status !== 'active' && status !== 'inactive') {
    return "Status must be 'active' or 'inactive'";
  }

  if (image !== undefined && image !== null && image !== '') {
    if (typeof image !== 'string') {
      return 'Invalid image format';
    }
    const isValidFormat =
      image.startsWith('/uploads/') ||
      image.startsWith('http://') ||
      image.startsWith('https://') ||
      /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(image);
    if (!isValidFormat) {
      return 'Image must be PNG, JPG, WEBP, or SVG';
    }
  }

  return null;
}

async function getPublicVehicleTypes(req, res, next) {
  try {
    const vehicleTypes = await listPublicVehicleTypes();
    return sendSuccess(res, {
      message: 'Vehicle types fetched successfully',
      data: { vehicleTypes },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminVehicleTypes(req, res, next) {
  try {
    const { search = '', status = 'all' } = req.query;
    const vehicleTypes = await listAdminVehicleTypes({ search, status });
    return sendSuccess(res, {
      message: 'Admin vehicle types fetched successfully',
      data: { vehicleTypes },
    });
  } catch (error) {
    return next(error);
  }
}

async function addAdminVehicleType(req, res, next) {
  try {
    const validationError = validateVehicleTypePayload(req.body, { isUpdate: false });
    if (validationError) {
      return sendError(res, { statusCode: 400, message: validationError });
    }

    const {
      name,
      slug = null,
      default_capacity = null,
      description = null,
      image = null,
      status = 'active',
      sort_order = 0,
    } = req.body;

    const created = await createVehicleType({
      name: String(name).trim(),
      slug,
      default_capacity,
      description,
      image,
      status,
      sort_order,
    });

    void notifyNewVehicleType({ vehicleType: created, admin: req.admin });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Vehicle type added successfully',
      data: { vehicleType: created },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'Vehicle type already exists' });
    }
    return next(error);
  }
}

async function editAdminVehicleType(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle type ID' });
    }

    const validationError = validateVehicleTypePayload(req.body, { isUpdate: true });
    if (validationError) {
      return sendError(res, { statusCode: 400, message: validationError });
    }

    const { name, slug, default_capacity, description, image, status, sort_order } = req.body || {};
    const updated = await updateVehicleType(id, {
      name,
      slug,
      default_capacity,
      description,
      image,
      status,
      sort_order,
    });
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Vehicle type not found' });
    }

    return sendSuccess(res, {
      message: 'Vehicle type updated successfully',
      data: { vehicleType: updated },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'Vehicle type already exists' });
    }
    return next(error);
  }
}

async function toggleAdminVehicleTypeStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle type ID' });
    }
    if (status !== 'active' && status !== 'inactive') {
      return sendError(res, { statusCode: 400, message: "Status must be 'active' or 'inactive'" });
    }

    const updated = await updateVehicleTypeStatus(id, status);
    if (!updated) {
      return sendError(res, { statusCode: 404, message: 'Vehicle type not found' });
    }

    return sendSuccess(res, {
      message: `Vehicle type marked as ${status}`,
      data: { vehicleType: updated },
    });
  } catch (error) {
    return next(error);
  }
}

async function removeAdminVehicleType(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, { statusCode: 400, message: 'Invalid vehicle type ID' });
    }

    const deleted = await deleteVehicleType(id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Vehicle type not found' });
    }

    return sendSuccess(res, { message: 'Vehicle type deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPublicVehicleTypes,
  getAdminVehicleTypes,
  addAdminVehicleType,
  editAdminVehicleType,
  toggleAdminVehicleTypeStatus,
  removeAdminVehicleType,
};
