const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { findAdminById } = require('../models/adminAuthModel');
const {
  createBlog,
  createBlogCategory,
  deleteBlog,
  getBlogById,
  getBlogBySlug,
  listBlogCategories,
  listBlogs,
  persistBlogImage,
  updateBlog,
} = require('../models/blogModel');
const { sendError, sendSuccess } = require('../utils/apiResponse');

async function isOptionalAdminRequest(req) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) return false;
    const token = authHeader.slice(7).trim();
    if (!token) return false;
    const decoded = jwt.verify(token, env.jwt.secret);
    if (!decoded?.id || decoded.role !== 'admin') return false;
    const admin = await findAdminById(decoded.id);
    return Boolean(admin && admin.status === 'active');
  } catch {
    return false;
  }
}

async function getPublicBlogs(req, res, next) {
  try {
    const isAdmin = await isOptionalAdminRequest(req);
    const {
      page = 1,
      limit = 50,
      search = '',
      status = 'Published',
      categoryId = 'All',
      featured = false,
    } = req.query;

    const result = await listBlogs({
      page,
      limit,
      search,
      status,
      categoryId,
      featured,
      isAdmin,
    });

    return sendSuccess(res, {
      message: 'Blogs fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function getPublicBlogBySlug(req, res, next) {
  try {
    const isAdmin = await isOptionalAdminRequest(req);
    const blog = await getBlogBySlug(req.params.slug, { isAdmin });
    if (!blog) {
      return sendError(res, { statusCode: 404, message: 'Blog not found' });
    }
    return sendSuccess(res, {
      message: 'Blog fetched successfully',
      data: { blog },
    });
  } catch (error) {
    return next(error);
  }
}

async function getPublicBlogCategories(req, res, next) {
  try {
    const categories = await listBlogCategories();
    return sendSuccess(res, {
      message: 'Blog categories fetched successfully',
      data: { categories },
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminBlogs(req, res, next) {
  try {
    const {
      page = 1,
      limit = 20,
      search = '',
      status = 'All',
      categoryId = 'All',
    } = req.query;

    const result = await listBlogs({
      page,
      limit,
      search,
      status,
      categoryId,
      isAdmin: true,
    });

    return sendSuccess(res, {
      message: 'Admin blogs fetched successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

async function getAdminBlogById(req, res, next) {
  try {
    const blog = await getBlogById(req.params.id, { isAdmin: true });
    if (!blog) {
      return sendError(res, { statusCode: 404, message: 'Blog not found' });
    }
    return sendSuccess(res, {
      message: 'Blog fetched successfully',
      data: { blog },
    });
  } catch (error) {
    return next(error);
  }
}

async function addAdminBlog(req, res, next) {
  try {
    const { title = '', content = '' } = req.body || {};
    if (!String(title).trim()) {
      return sendError(res, { statusCode: 400, message: 'Blog title is required' });
    }
    if (!String(content).trim()) {
      return sendError(res, { statusCode: 400, message: 'Blog content is required' });
    }

    const blog = await createBlog(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: blog?.status === 'Published' ? 'Blog published successfully' : 'Draft saved successfully',
      data: { blog },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'A blog with this slug already exists' });
    }
    return next(error);
  }
}

async function editAdminBlog(req, res, next) {
  try {
    const { title = '', content = '' } = req.body || {};
    if (!String(title).trim()) {
      return sendError(res, { statusCode: 400, message: 'Blog title is required' });
    }
    if (!String(content).trim()) {
      return sendError(res, { statusCode: 400, message: 'Blog content is required' });
    }

    const blog = await updateBlog(req.params.id, req.body);
    if (!blog) {
      return sendError(res, { statusCode: 404, message: 'Blog not found' });
    }
    return sendSuccess(res, {
      message: 'Blog updated successfully',
      data: { blog },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return sendError(res, { statusCode: 409, message: 'A blog with this slug already exists' });
    }
    return next(error);
  }
}

async function removeAdminBlog(req, res, next) {
  try {
    const deleted = await deleteBlog(req.params.id);
    if (!deleted) {
      return sendError(res, { statusCode: 404, message: 'Blog not found' });
    }
    return sendSuccess(res, { message: 'Blog deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

async function addAdminBlogCategory(req, res, next) {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name || name.length < 2) {
      return sendError(res, {
        statusCode: 400,
        message: 'Category name is required (at least 2 characters)',
      });
    }
    const category = await createBlogCategory({ name, slug: req.body?.slug });
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Blog category created successfully',
      data: { category },
    });
  } catch (error) {
    return next(error);
  }
}

async function uploadBlogEditorImage(req, res, next) {
  try {
    const { image } = req.body || {};
    if (!image || typeof image !== 'string') {
      return sendError(res, { statusCode: 400, message: 'Image payload is required' });
    }
    const url = persistBlogImage(image, 'editor');
    if (!url) {
      return sendError(res, { statusCode: 400, message: 'Invalid image payload' });
    }
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Image uploaded successfully',
      data: { url },
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPublicBlogs,
  getPublicBlogBySlug,
  getPublicBlogCategories,
  getAdminBlogs,
  getAdminBlogById,
  addAdminBlog,
  editAdminBlog,
  removeAdminBlog,
  addAdminBlogCategory,
  uploadBlogEditorImage,
};
