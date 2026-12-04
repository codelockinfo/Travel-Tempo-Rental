const express = require('express');
const {
  getPublicBlogBySlug,
  getPublicBlogCategories,
  getPublicBlogs,
} = require('../controllers/blogController');

const router = express.Router();

router.get('/', getPublicBlogs);
router.get('/categories', getPublicBlogCategories);
router.get('/by-slug/:slug', getPublicBlogBySlug);

module.exports = router;
