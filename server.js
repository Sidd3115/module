require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize DB if it doesn't exist
const defaultDB = {
    products: [
        { id: 1, name: 'Organic Wheat', category: 'Grains', price: 2500, quantity: '100 kg', farmer: 'Raj Patil', location: 'Pune', image: '🌾' },
        { id: 2, name: 'Fresh Apples', category: 'Fruits', price: 120, quantity: '50 kg', farmer: 'Amit Singh', location: 'Shimla', image: '🍎' },
        { id: 3, name: 'Tomatoes', category: 'Vegetables', price: 40, quantity: '200 kg', farmer: 'Suresh Rao', location: 'Nashik', image: '🍅' },
        { id: 4, name: 'Basmati Rice', category: 'Grains', price: 5500, quantity: '100 quintal', farmer: 'Ramesh Kumar', location: 'Karnal', image: '🍚' }
    ],
    orders: []
};

if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2));
}

// Helper to read/write DB
const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- API ROUTES ---

// PRODUCTS
app.get('/api/products', (req, res) => {
    const db = readDB();
    res.json(db.products);
});

app.post('/api/products', (req, res) => {
    const db = readDB();
    const newProduct = { ...req.body, id: Date.now() };
    db.products.push(newProduct);
    writeDB(db);
    res.status(201).json(newProduct);
});

app.delete('/api/products/:id', (req, res) => {
    const db = readDB();
    const { id } = req.params;
    db.products = db.products.filter(p => p.id !== parseInt(id));
    writeDB(db);
    res.json({ message: 'Deleted successfully' });
});

// ORDERS
app.get('/api/orders', (req, res) => {
    const db = readDB();
    const { buyerName, farmerName } = req.query;
    
    let orders = db.orders;
    if (buyerName) {
        orders = orders.filter(o => o.buyerName === buyerName);
    }
    if (farmerName) {
        orders = orders.filter(o => o.farmerName === farmerName);
    }
    
    res.json(orders);
});

app.post('/api/orders', (req, res) => {
    const db = readDB();
    const newOrder = { 
        ...req.body, 
        orderId: Math.floor(100000 + Math.random() * 900000),
        date: new Date().toISOString()
    };
    db.orders.push(newOrder);
    writeDB(db);
    res.status(201).json(newOrder);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

// CONFIG (for Google Maps API key)
app.get('/api/config', (req, res) => {
    res.json({
        googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || ''
    });
});
