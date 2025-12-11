# Restaurant Dish Search Service

Simple Express + SQLite backend to search restaurants by dish name within a required price range and rank them by order volume.

## Requirements
- Node.js 18+
- npm (bundled with Node)

## Setup
1) Install dependencies  
`npm install`

2) Seed the SQLite database with sample data  
`npm run seed`

3) Start the server  
- Production: `npm start`  
- Dev with reload: `npm run dev`

The SQLite database file is stored at `data/database.sqlite`. Schema is auto-created on startup or during seeding.

## API
### Search dishes
`GET /search/dishes?name=biryani&minPrice=150&maxPrice=300`

**Query params (all required)**
- `name`: Dish name (partial match, case-insensitive)
- `minPrice`: Minimum price (integer, inclusive)
- `maxPrice`: Maximum price (integer, inclusive)

**Response**
```
{
  "results": [
    {
      "restaurant": {
        "id": 1,
        "name": "Spice Hub",
        "address": "12 MG Road",
        "cuisine": "Indian"
      },
      "dishName": "Chicken Biryani",
      "dishPrice": 220,
      "totalOrders": 8
    }
    // up to 10 entries, ordered by totalOrders desc
  ]
}
```

### Health check
`GET /health` → `{ "status": "ok" }`

## Notes
- Prices are stored as integer currency units (e.g., rupees).
- Order counts aggregate `orders.quantity` per restaurant + dish and return the top 10 matches within the price bounds.

