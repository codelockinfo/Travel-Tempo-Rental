const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

const UPLOADS_SETTINGS_DIR = path.resolve(__dirname, '../../uploads/settings');

const IMAGE_FIELDS = ['site_logo', 'share_banner', 'site_favicon'];
const TEXT_FIELDS = [
  'seo_title',
  'seo_description',
  'seo_keywords',
  'site_name',
  'facebook_url',
  'twitter_url',
  'instagram_url',
  'linkedin_url',
  'youtube_url',
  'contact_email',
  'contact_phone',
  'office_address',
  'developed_by_text',
  'developed_by_link',
  'header_scripts',
  'footer_scripts',
];

function persistSettingsImage(value, key) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    return null;
  }

  const match = value.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,(.+)$/i);
  if (!match) {
    return value.trim() || null;
  }

  fs.mkdirSync(UPLOADS_SETTINGS_DIR, { recursive: true });
  const rawType = match[1].toLowerCase();
  const ext =
    rawType === 'jpeg'
      ? 'jpg'
      : rawType === 'svg+xml'
      ? 'svg'
      : rawType === 'x-icon' || rawType === 'vnd.microsoft.icon'
      ? 'ico'
      : rawType;

  const fileName = `${key}_${Date.now()}.${ext}`;
  const filePath = path.join(UPLOADS_SETTINGS_DIR, fileName);
  fs.writeFileSync(filePath, Buffer.from(match[2], 'base64'));
  return `/uploads/settings/${fileName}`;
}

async function ensureSettingsRow() {
  await pool.query(
    `INSERT IGNORE INTO site_settings (
       id, seo_title, seo_description, seo_keywords, site_name,
       contact_email, contact_phone, office_address,
       show_developed_by, developed_by_text, developed_by_link
     ) VALUES (
       1,
       'Happy Traveller | Tempo Rental Near You in Surat',
       'Book verified local Mini Tempos, Tata Ace, 12-17 Ft carriers, and luxury Tempo Travellers across Surat with direct owner calling and zero brokerage.',
       'Happy Traveller, tempo rental Surat, mini tempo, Tata Ace, Tempo Traveller, goods carrier',
       'Happy Traveller',
       'support@happytraveller.in',
       '+91 98765 43210',
       'Adajan, Surat, Gujarat 395009',
       1,
       'Codelock Solutions',
       'https://codelocksolutions.com/'
     )`
  );
}

async function getSiteSettings() {
  await ensureSettingsRow();
  const [rows] = await pool.query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
  const row = rows[0];
  if (!row) return null;

  return {
    ...row,
    show_developed_by: Boolean(row.show_developed_by),
  };
}

async function updateSiteSettings(payload = {}) {
  await ensureSettingsRow();

  const updates = [];
  const params = [];

  for (const field of TEXT_FIELDS) {
    if (payload[field] !== undefined) {
      const val = payload[field] === null ? null : String(payload[field]);
      if (field === 'header_scripts' || field === 'footer_scripts') {
        updates.push(`${field} = ?`);
        params.push(val && val.trim() ? val : null);
      } else {
        const trimmed = val ? val.trim() : '';
        updates.push(`${field} = ?`);
        params.push(trimmed || null);
      }
    }
  }

  for (const imgField of IMAGE_FIELDS) {
    if (payload[imgField] !== undefined) {
      updates.push(`${imgField} = ?`);
      params.push(persistSettingsImage(payload[imgField], imgField));
    }
  }

  if (payload.show_developed_by !== undefined) {
    updates.push('show_developed_by = ?');
    params.push(payload.show_developed_by ? 1 : 0);
  }

  if (updates.length > 0) {
    await pool.query(`UPDATE site_settings SET ${updates.join(', ')} WHERE id = 1`, params);
  }

  return getSiteSettings();
}

module.exports = {
  getSiteSettings,
  updateSiteSettings,
};
