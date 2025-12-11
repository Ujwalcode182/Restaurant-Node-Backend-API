const express = require('express');
const { db, initialize } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/search/dishes', (req, res) => {
  const { name, minPrice, maxPrice } = req.query;

  if (!name || minPrice === undefined || maxPrice === undefined) {
    return res.status(400).json({
      message: 'Query params "name", "minPrice", and "maxPrice" are required.',
    });
  }

  const min = Number(minPrice);
  const max = Number(maxPrice);

  if (Number.isNaN(min) || Number.isNaN(max)) {
    return res.status(400).json({ message: 'Price filters must be numbers.' });
  }

  if (min > max) {
    return res
      .status(400)
      .json({ message: '"minPrice" must be less than or equal to "maxPrice".' });
  }

  const searchTerm = `%${name.trim().toLowerCase()}%`;
  const sql = `
    SELECT
      r.id AS restaurantId,
      r.name AS restaurantName,
      r.address AS restaurantAddress,
      r.cuisine AS restaurantCuisine,
      mi.name AS dishName,
      mi.price AS dishPrice,
      COALESCE(SUM(o.quantity), 0) AS orderCount
    FROM menu_items mi
    JOIN restaurants r ON mi.restaurant_id = r.id
    LEFT JOIN orders o ON o.menu_item_id = mi.id
    WHERE LOWER(mi.name) LIKE ? AND mi.price BETWEEN ? AND ?
    GROUP BY r.id, mi.id
    ORDER BY orderCount DESC
    LIMIT 10;
  `;

  db.all(sql, [searchTerm, min, max], (err, rows) => {
    if (err) {
      // Surface a clean error while logging details for debugging.
      console.error('Error executing dish search', err);
      return res.status(500).json({ message: 'Internal server error' });
    }

    const results = rows.map((row) => ({
      restaurant: {
        id: row.restaurantId,
        name: row.restaurantName,
        address: row.restaurantAddress,
        cuisine: row.restaurantCuisine,
      },
      dishName: row.dishName,
      dishPrice: row.dishPrice,
      totalOrders: row.orderCount,
    }));

    return res.json({ results });
  });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database', err);
    process.exit(1);
  });

