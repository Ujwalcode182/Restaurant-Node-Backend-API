const { db, initialize } = require('../src/db');

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function runCallback(err) {
      if (err) {
        return reject(err);
      }
      resolve(this);
    });
  });
}

async function seed() {
  await initialize();

  const restaurants = [
    { name: 'Spice Hub', address: '12 MG Road', cuisine: 'Indian' },
    { name: 'Coastal Breeze', address: '8 Beach Avenue', cuisine: 'Seafood' },
    { name: 'Urban Grill', address: '21 Central Plaza', cuisine: 'BBQ' },
    { name: 'Green Garden', address: '5 Lakeview Road', cuisine: 'Vegetarian' },
  ];

  const menuItems = [
    { restaurantName: 'Spice Hub', name: 'Chicken Biryani', price: 220 },
    { restaurantName: 'Spice Hub', name: 'Paneer Biryani', price: 200 },
    { restaurantName: 'Spice Hub', name: 'Masala Dosa', price: 120 },
    { restaurantName: 'Coastal Breeze', name: 'Prawn Biryani', price: 280 },
    { restaurantName: 'Coastal Breeze', name: 'Fish Curry', price: 250 },
    { restaurantName: 'Urban Grill', name: 'Smoky Biryani', price: 260 },
    { restaurantName: 'Urban Grill', name: 'BBQ Chicken', price: 300 },
    { restaurantName: 'Green Garden', name: 'Veg Biryani', price: 180 },
    { restaurantName: 'Green Garden', name: 'Falafel Bowl', price: 190 },
  ];

  const orders = [
    { restaurantName: 'Spice Hub', dishName: 'Chicken Biryani', quantity: 5 },
    { restaurantName: 'Spice Hub', dishName: 'Chicken Biryani', quantity: 3 },
    { restaurantName: 'Spice Hub', dishName: 'Paneer Biryani', quantity: 4 },
    { restaurantName: 'Coastal Breeze', dishName: 'Prawn Biryani', quantity: 6 },
    { restaurantName: 'Coastal Breeze', dishName: 'Prawn Biryani', quantity: 2 },
    { restaurantName: 'Urban Grill', dishName: 'Smoky Biryani', quantity: 7 },
    { restaurantName: 'Urban Grill', dishName: 'Smoky Biryani', quantity: 1 },
    { restaurantName: 'Green Garden', dishName: 'Veg Biryani', quantity: 9 },
    { restaurantName: 'Green Garden', dishName: 'Veg Biryani', quantity: 2 },
  ];

  try {
    await run('DELETE FROM orders');
    await run('DELETE FROM menu_items');
    await run('DELETE FROM restaurants');

    const restaurantIdMap = new Map();
    for (const restaurant of restaurants) {
      const result = await run(
        'INSERT INTO restaurants (name, address, cuisine) VALUES (?, ?, ?)',
        [restaurant.name, restaurant.address, restaurant.cuisine]
      );
      restaurantIdMap.set(restaurant.name, result.lastID);
    }

    const menuItemIdMap = new Map();
    for (const item of menuItems) {
      const restaurantId = restaurantIdMap.get(item.restaurantName);
      const result = await run(
        'INSERT INTO menu_items (restaurant_id, name, price) VALUES (?, ?, ?)',
        [restaurantId, item.name, item.price]
      );
      menuItemIdMap.set(`${item.restaurantName}|${item.name.toLowerCase()}`, {
        id: result.lastID,
        restaurantId,
      });
    }

    for (const order of orders) {
      const key = `${order.restaurantName}|${order.dishName.toLowerCase()}`;
      const menuItem = menuItemIdMap.get(key);
      if (!menuItem) {
        continue;
      }
      await run(
        'INSERT INTO orders (restaurant_id, menu_item_id, quantity) VALUES (?, ?, ?)',
        [menuItem.restaurantId, menuItem.id, order.quantity]
      );
    }

    console.log('Database seeded with sample data.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed', error);
    process.exit(1);
  }
}

seed();

