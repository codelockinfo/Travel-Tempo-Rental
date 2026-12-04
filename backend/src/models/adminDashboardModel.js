const { pool } = require('../config/db');

const RANGE_DAYS = {
  today: 0,
  '7d': 7,
  '30d': 30,
  all: null,
};

function buildDateFilter(column, range) {
  if (range === 'today') {
    return `${column} >= CURDATE()`;
  }
  const days = RANGE_DAYS[range];
  if (typeof days === 'number' && days > 0) {
    return `${column} >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)`;
  }
  return '1=1';
}

async function getDashboardSummary(range = 'all') {
  const safeRange = Object.prototype.hasOwnProperty.call(RANGE_DAYS, range) ? range : 'all';
  const merchantDateWhere = buildDateFilter('created_at', safeRange);
  const vehicleDateWhere = buildDateFilter('created_at', safeRange);
  const joinedVehicleDateWhere = buildDateFilter('v.created_at', safeRange);

  const [[merchantStats]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'active'), 0) AS active,
       COALESCE(SUM(status = 'blocked'), 0) AS blocked
     FROM merchants
     WHERE ${merchantDateWhere}`
  );

  const [[tempoStats]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'active'), 0) AS active,
       COALESCE(SUM(status != 'active'), 0) AS inactive
     FROM vehicles
     WHERE ${vehicleDateWhere}`
  );

  const [[vehicleTypeStats]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'active'), 0) AS active,
       COALESCE(SUM(status != 'active'), 0) AS inactive
     FROM vehicle_types
     WHERE ${buildDateFilter('created_at', safeRange)}`
  );

  const [[inquiryStats]] = await pool.query(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(status = 'new'), 0) AS new_count,
       COALESCE(SUM(status = 'resolved'), 0) AS resolved_count
     FROM inquiries
     WHERE ${buildDateFilter('created_at', safeRange)}`
  );

  let activityTrend = [];

  if (safeRange === 'today') {
    const HOUR_BUCKETS = [
      { bucket: 0, label: '12 AM', tooltipLabel: '12 AM - 4 AM' },
      { bucket: 4, label: '4 AM', tooltipLabel: '4 AM - 8 AM' },
      { bucket: 8, label: '8 AM', tooltipLabel: '8 AM - 12 PM' },
      { bucket: 12, label: '12 PM', tooltipLabel: '12 PM - 4 PM' },
      { bucket: 16, label: '4 PM', tooltipLabel: '4 PM - 8 PM' },
      { bucket: 20, label: '8 PM', tooltipLabel: '8 PM - 12 AM' },
    ];

    const [merchantHourRows] = await pool.query(
      `SELECT FLOOR(HOUR(created_at) / 4) * 4 AS bucket, COUNT(*) AS count
       FROM merchants
       WHERE created_at >= CURDATE()
       GROUP BY bucket`
    );

    const [tempoHourRows] = await pool.query(
      `SELECT FLOOR(HOUR(created_at) / 4) * 4 AS bucket, COUNT(*) AS count
       FROM vehicles
       WHERE created_at >= CURDATE()
       GROUP BY bucket`
    );

    const hourMap = new Map(
      HOUR_BUCKETS.map((b) => [
        b.bucket,
        { date: String(b.bucket), label: b.label, tooltipLabel: b.tooltipLabel, merchants: 0, tempos: 0 },
      ])
    );

    for (const row of merchantHourRows) {
      const entry = hourMap.get(Number(row.bucket));
      if (entry) entry.merchants = Number(row.count);
    }
    for (const row of tempoHourRows) {
      const entry = hourMap.get(Number(row.bucket));
      if (entry) entry.tempos = Number(row.count);
    }

    activityTrend = Array.from(hourMap.values());
  } else {
    const trendWhere =
      safeRange === '7d'
        ? `created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)`
        : safeRange === '30d'
        ? `created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)`
        : '1=1';

    const [merchantTrendRows] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date_key, COUNT(*) AS count
       FROM merchants
       WHERE ${trendWhere}
       GROUP BY date_key
       ORDER BY date_key ASC`
    );

    const [tempoTrendRows] = await pool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS date_key, COUNT(*) AS count
       FROM vehicles
       WHERE ${trendWhere}
       GROUP BY date_key
       ORDER BY date_key ASC`
    );

    const trendMap = new Map();
    if (safeRange === '7d') {
      const [dayRows] = await pool.query(
        `SELECT DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL seq.n DAY), '%Y-%m-%d') AS date_key
         FROM (
           SELECT 6 AS n UNION ALL SELECT 5 UNION ALL SELECT 4 UNION ALL
           SELECT 3 UNION ALL SELECT 2 UNION ALL SELECT 1 UNION ALL SELECT 0
         ) seq
         ORDER BY date_key ASC`
      );
      for (const d of dayRows) {
        trendMap.set(d.date_key, { date: d.date_key, merchants: 0, tempos: 0 });
      }
    }

    for (const row of merchantTrendRows) {
      const existing = trendMap.get(row.date_key) || { date: row.date_key, merchants: 0, tempos: 0 };
      existing.merchants = Number(row.count);
      trendMap.set(row.date_key, existing);
    }
    for (const row of tempoTrendRows) {
      const existing = trendMap.get(row.date_key) || { date: row.date_key, merchants: 0, tempos: 0 };
      existing.tempos = Number(row.count);
      trendMap.set(row.date_key, existing);
    }
    activityTrend = Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  const [categoryBreakdown] = await pool.query(
    `SELECT
       vehicle_name AS category,
       COUNT(*) AS total,
       COALESCE(SUM(status = 'active'), 0) AS active
     FROM vehicles
     WHERE ${vehicleDateWhere}
     GROUP BY vehicle_name
     ORDER BY total DESC`
  );

  const [recentMerchants] = await pool.query(
    `SELECT
       m.id,
       m.name,
       m.mobile_number,
       m.email,
       m.city,
       m.area,
       m.status,
       m.created_at,
       COUNT(v.id) AS tempo_count
     FROM merchants m
     LEFT JOIN vehicles v ON v.merchant_id = m.id
     WHERE ${buildDateFilter('m.created_at', safeRange)}
     GROUP BY m.id
     ORDER BY m.created_at DESC, m.id DESC
     LIMIT 5`
  );

  const [recentTempos] = await pool.query(
    `SELECT
       v.id,
       v.vehicle_name,
       v.vehicle_capacity,
       v.city,
       v.area,
       v.status,
       v.created_at,
       m.id AS merchant_id,
       m.name AS merchant_name,
       m.status AS merchant_status
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE ${joinedVehicleDateWhere}
     ORDER BY v.created_at DESC, v.id DESC
     LIMIT 5`
  );

  return {
    range: safeRange,
    merchants: {
      total: Number(merchantStats?.total || 0),
      active: Number(merchantStats?.active || 0),
      blocked: Number(merchantStats?.blocked || 0),
    },
    tempos: {
      total: Number(tempoStats?.total || 0),
      active: Number(tempoStats?.active || 0),
      inactive: Number(tempoStats?.inactive || 0),
    },
    vehicleTypes: {
      total: Number(vehicleTypeStats?.total || 0),
      active: Number(vehicleTypeStats?.active || 0),
      inactive: Number(vehicleTypeStats?.inactive || 0),
    },
    inquiries: {
      total: Number(inquiryStats?.total || 0),
      newCount: Number(inquiryStats?.new_count || 0),
      resolvedCount: Number(inquiryStats?.resolved_count || 0),
    },
    charts: {
      activityTrend,
      categoryBreakdown: categoryBreakdown.map((c) => ({
        category: c.category,
        total: Number(c.total || 0),
        active: Number(c.active || 0),
      })),
    },
    recentMerchants: recentMerchants.map((m) => ({
      ...m,
      tempo_count: Number(m.tempo_count || 0),
    })),
    recentTempos,
  };
}

module.exports = {
  getDashboardSummary,
};
