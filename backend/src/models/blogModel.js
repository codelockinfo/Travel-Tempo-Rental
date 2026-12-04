const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const UPLOADS_BLOGS_DIR = path.resolve(__dirname, '../../uploads/blogs');

function slugify(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function persistBlogImage(value, prefix = 'blog') {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!match) {
    return trimmed;
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 8 * 1024 * 1024) {
    const err = new Error('Blog image must be 8 MB or smaller');
    err.statusCode = 400;
    throw err;
  }

  fs.mkdirSync(UPLOADS_BLOGS_DIR, { recursive: true });
  const rawType = match[1].toLowerCase();
  const ext = rawType === 'jpeg' ? 'jpg' : rawType;
  const fileName = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
  const filePath = path.join(UPLOADS_BLOGS_DIR, fileName);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/blogs/${fileName}`;
}

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function computeExcerpt(shortDescription, content = '') {
  if (shortDescription && String(shortDescription).trim()) {
    return String(shortDescription).trim();
  }
  return String(content || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

function formatBlogRow(row) {
  if (!row) return null;
  const tags = parseJsonArray(row.tags)
    .map((t) => String(t).trim())
    .filter(Boolean);

  const wordCount = String(row.content || '')
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const publishedDate = row.published_at ? new Date(row.published_at) : new Date(row.created_at);
  const isScheduled =
    row.status === 'Published' &&
    !Number.isNaN(publishedDate.getTime()) &&
    publishedDate.getTime() > Date.now();

  const category = row.category_id
    ? {
        id: row.category_id,
        name: row.category_name || 'General',
        slug: row.category_slug || slugify(row.category_name || 'general'),
      }
    : null;

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: computeExcerpt(row.short_description, row.content),
    rawShortDescription: row.short_description || '',
    content: row.content || '',
    status: row.status || 'Draft',
    isScheduled,
    bannerImage: row.banner_image || null,
    featuredImage: row.featured_image || null,
    featuredImageAlt: row.featured_image_alt || '',
    authorName: row.author_name || 'Happy Traveller Team',
    tags,
    isFeatured: Boolean(row.is_featured),
    seoTitle: row.seo_title || '',
    metaDescription: row.meta_description || '',
    focusKeyword: row.focus_keyword || '',
    canonicalUrl: row.canonical_url || '',
    metaRobots: row.meta_robots || 'index, follow',
    ogTitle: row.og_title || '',
    ogDescription: row.og_description || '',
    ogImage: row.og_image || null,
    publishedAt: row.published_at || row.created_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    categoryId: row.category_id || null,
    category,
    readingTime: `${readingMinutes} min read`,
    readingMinutes,
  };
}

async function listBlogCategories() {
  const [rows] = await pool.query(
    `SELECT id, name, slug, created_at
     FROM blog_categories
     ORDER BY name ASC`
  );
  return rows;
}

async function createBlogCategory({ name, slug = '' }) {
  const cleanName = String(name || '').trim();
  const cleanSlug = slugify(slug || cleanName);

  const [existing] = await pool.query(
    `SELECT id, name, slug FROM blog_categories WHERE LOWER(name) = LOWER(?) OR slug = ? LIMIT 1`,
    [cleanName, cleanSlug]
  );
  if (existing[0]) return existing[0];

  const [result] = await pool.query(
    `INSERT INTO blog_categories (name, slug) VALUES (?, ?)`,
    [cleanName, cleanSlug]
  );
  const [createdRows] = await pool.query(
    `SELECT id, name, slug, created_at FROM blog_categories WHERE id = ? LIMIT 1`,
    [result.insertId]
  );
  return createdRows[0] || null;
}

async function listBlogs({
  page = 1,
  limit = 12,
  search = '',
  status = 'All',
  categoryId = 'All',
  featured = false,
  isAdmin = false,
} = {}) {
  const conditions = [];
  const params = [];

  if (!isAdmin) {
    conditions.push("b.status = 'Published' AND b.published_at <= NOW()");
  } else if (status === 'Scheduled') {
    conditions.push("b.status = 'Published' AND b.published_at > NOW()");
  } else if (status === 'Published' || status === 'Draft') {
    conditions.push('b.status = ?');
    params.push(status);
  }

  if (featured === true || featured === 'true') {
    conditions.push('b.is_featured = 1');
  }

  if (categoryId && categoryId !== 'All') {
    conditions.push('b.category_id = ?');
    params.push(Number(categoryId));
  }

  const trimmedSearch = String(search || '').trim();
  if (trimmedSearch) {
    const like = `%${trimmedSearch}%`;
    conditions.push(
      '(b.title LIKE ? OR b.slug LIKE ? OR b.short_description LIKE ? OR b.content LIKE ?)'
    );
    params.push(like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;

  const [[countRow]] = await pool.query(
    `SELECT COUNT(*) AS total FROM blogs b ${whereClause}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT
       b.*,
       bc.name AS category_name,
       bc.slug AS category_slug
     FROM blogs b
     LEFT JOIN blog_categories bc ON bc.id = b.category_id
     ${whereClause}
     ORDER BY b.is_featured DESC, b.published_at DESC, b.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const total = Number(countRow?.total || 0);
  return {
    blogs: rows.map(formatBlogRow),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function fetchRelatedTempos(limit = 3) {
  const [rows] = await pool.query(
    `SELECT
       v.id,
       v.merchant_id,
       v.vehicle_name,
       v.slug,
       v.vehicle_capacity,
       v.description,
       v.vehicle_photos,
       v.city,
       v.area,
       v.address,
       m.name AS owner_name,
       m.mobile_number AS owner_mobile,
       COUNT(r.id) AS review_count,
       ROUND(AVG(r.rating), 1) AS avg_rating
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     LEFT JOIN reviews r ON r.vehicle_id = v.id AND r.status = 'approved'
     WHERE v.status = 'active' AND m.status = 'active'
     GROUP BY v.id
     ORDER BY review_count DESC, v.created_at DESC
     LIMIT ?`,
    [limit]
  );

  return rows.map((row) => ({
    ...row,
    review_count: Number(row.review_count || 0),
    avg_rating: row.avg_rating !== null ? Number(row.avg_rating) : 5.0,
  }));
}

async function getBlogById(id, { isAdmin = false } = {}) {
  const conditions = ['b.id = ?'];
  const params = [Number(id)];
  if (!isAdmin) {
    conditions.push("b.status = 'Published' AND b.published_at <= NOW()");
  }

  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     LEFT JOIN blog_categories bc ON bc.id = b.category_id
     WHERE ${conditions.join(' AND ')}
     LIMIT 1`,
    params
  );

  const formatted = formatBlogRow(rows[0]);
  if (!formatted) return null;
  formatted.relatedVehicles = await fetchRelatedTempos(3);
  return formatted;
}

async function getBlogBySlug(slug, { isAdmin = false } = {}) {
  const conditions = ['b.slug = ?'];
  const params = [String(slug || '').trim()];
  if (!isAdmin) {
    conditions.push("b.status = 'Published' AND b.published_at <= NOW()");
  }

  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     LEFT JOIN blog_categories bc ON bc.id = b.category_id
     WHERE ${conditions.join(' AND ')}
     LIMIT 1`,
    params
  );

  const formatted = formatBlogRow(rows[0]);
  if (!formatted) return null;
  formatted.relatedVehicles = await fetchRelatedTempos(3);
  return formatted;
}

function normalizeBlogPayload(body = {}) {
  const title = String(body.title || '').trim();
  const slug = slugify(body.slug || title);
  const shortDescription = body.shortDescription ? String(body.shortDescription).trim() : null;
  const content = String(body.content || '').trim();
  const status = body.status === 'Published' ? 'Published' : 'Draft';
  const authorName = String(body.authorName || '').trim() || 'Happy Traveller Team';
  const isFeatured = Boolean(
    body.isFeatured === true || body.isFeatured === 'true' || body.isFeatured === 1
  );

  let publishedAt = new Date();
  if (body.publishedAt) {
    const parsed = new Date(body.publishedAt);
    if (!Number.isNaN(parsed.getTime())) {
      publishedAt = parsed;
    }
  }

  let tags = [];
  if (Array.isArray(body.tags)) {
    tags = body.tags.map((t) => String(t).trim()).filter(Boolean);
  } else if (typeof body.tags === 'string' && body.tags.trim()) {
    tags = parseJsonArray(body.tags);
    if (tags.length === 0) {
      tags = body.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }
  }

  const featuredImage = persistBlogImage(body.featuredImage, 'featured');
  const bannerImage = persistBlogImage(body.bannerImage, 'banner');
  const ogImage = persistBlogImage(body.ogImage, 'og');

  return {
    title,
    slug,
    shortDescription,
    content,
    status,
    bannerImage,
    featuredImage,
    featuredImageAlt: body.featuredImageAlt ? String(body.featuredImageAlt).trim() : null,
    authorName,
    tags,
    isFeatured: isFeatured ? 1 : 0,
    seoTitle: body.seoTitle ? String(body.seoTitle).trim() : null,
    metaDescription: body.metaDescription ? String(body.metaDescription).trim() : null,
    focusKeyword: body.focusKeyword ? String(body.focusKeyword).trim() : null,
    canonicalUrl: body.canonicalUrl ? String(body.canonicalUrl).trim() : null,
    metaRobots: String(body.metaRobots || 'index, follow').trim(),
    ogTitle: body.ogTitle ? String(body.ogTitle).trim() : null,
    ogDescription: body.ogDescription ? String(body.ogDescription).trim() : null,
    ogImage,
    publishedAt,
    categoryId: body.categoryId ? Number(body.categoryId) : null,
  };
}

async function createBlog(body) {
  const data = normalizeBlogPayload(body);

  const [result] = await pool.query(
    `INSERT INTO blogs (
       title, slug, short_description, content, status,
       banner_image, featured_image, featured_image_alt,
       author_name, tags, is_featured,
       seo_title, meta_description, focus_keyword, canonical_url, meta_robots,
       og_title, og_description, og_image, published_at, category_id
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.slug,
      data.shortDescription,
      data.content,
      data.status,
      data.bannerImage,
      data.featuredImage,
      data.featuredImageAlt,
      data.authorName,
      JSON.stringify(data.tags),
      data.isFeatured,
      data.seoTitle,
      data.metaDescription,
      data.focusKeyword,
      data.canonicalUrl,
      data.metaRobots,
      data.ogTitle,
      data.ogDescription,
      data.ogImage,
      data.publishedAt,
      data.categoryId,
    ]
  );

  return getBlogById(result.insertId, { isAdmin: true });
}

async function updateBlog(id, body) {
  const existing = await getBlogById(id, { isAdmin: true });
  if (!existing) return null;

  const data = normalizeBlogPayload(body);

  await pool.query(
    `UPDATE blogs SET
       title = ?,
       slug = ?,
       short_description = ?,
       content = ?,
       status = ?,
       banner_image = ?,
       featured_image = ?,
       featured_image_alt = ?,
       author_name = ?,
       tags = ?,
       is_featured = ?,
       seo_title = ?,
       meta_description = ?,
       focus_keyword = ?,
       canonical_url = ?,
       meta_robots = ?,
       og_title = ?,
       og_description = ?,
       og_image = ?,
       published_at = ?,
       category_id = ?
     WHERE id = ?`,
    [
      data.title,
      data.slug,
      data.shortDescription,
      data.content,
      data.status,
      data.bannerImage,
      data.featuredImage,
      data.featuredImageAlt,
      data.authorName,
      JSON.stringify(data.tags),
      data.isFeatured,
      data.seoTitle,
      data.metaDescription,
      data.focusKeyword,
      data.canonicalUrl,
      data.metaRobots,
      data.ogTitle,
      data.ogDescription,
      data.ogImage,
      data.publishedAt,
      data.categoryId,
      Number(id),
    ]
  );

  return getBlogById(id, { isAdmin: true });
}

async function deleteBlog(id) {
  const [rows] = await pool.query(
    `SELECT featured_image, banner_image, og_image FROM blogs WHERE id = ? LIMIT 1`,
    [Number(id)]
  );
  const existing = rows[0];
  if (!existing) return false;

  const [result] = await pool.query('DELETE FROM blogs WHERE id = ?', [Number(id)]);
  if (result.affectedRows === 0) return false;

  try {
    const candidates = [existing.featured_image, existing.banner_image, existing.og_image];
    for (const urlPath of new Set(candidates)) {
      if (typeof urlPath === 'string' && urlPath.startsWith('/uploads/blogs/')) {
        const filePath = path.join(UPLOADS_BLOGS_DIR, path.basename(urlPath));
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }
  } catch {
    // Ignore local file cleanup failure after DB delete
  }

  return true;
}

module.exports = {
  persistBlogImage,
  listBlogCategories,
  createBlogCategory,
  listBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
};
