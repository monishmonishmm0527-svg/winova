const express = require('express');
const StockItem = require('../models/StockItem');
const StockHistory = require('../models/StockHistory');

const router = express.Router();

const MOCK_STOCK = [
  {id:"CHM-001",name:"Hydrochloric Acid (HCl)",cat:"chemical",qty:240,unit:"L",unitPrice:85,minStock:50,hazard:"corrosive",location:"Zone A-1"},
  {id:"CHM-002",name:"Sodium Hydroxide (NaOH)",cat:"chemical",qty:180,unit:"kg",unitPrice:120,minStock:40,hazard:"corrosive",location:"Zone A-2"},
  {id:"CHM-003",name:"Sulfuric Acid (H₂SO₄)",cat:"chemical",qty:320,unit:"L",unitPrice:95,minStock:30,hazard:"corrosive",location:"Zone B-1"},
  {id:"CHM-004",name:"Ethanol 95%",cat:"chemical",qty:180,unit:"L",unitPrice:140,minStock:60,hazard:"flammable",location:"Zone B-2"},
  {id:"RAW-001",name:"Distilled Water",cat:"raw",qty:2000,unit:"L",unitPrice:8,minStock:500,hazard:"none",location:"Tank-1"},
  {id:"RAW-002",name:"Caustic Soda Flakes",cat:"raw",qty:500,unit:"kg",unitPrice:45,minStock:100,hazard:"corrosive",location:"Store-R1"},
  {id:"BTL-001",name:"Bottle 100ml (Amber)",cat:"bottle",qty:500,unit:"pcs",unitPrice:12,minStock:100,hazard:"none",location:"Store-B1"},
  {id:"BTL-002",name:"Bottle 250ml (Amber)",cat:"bottle",qty:800,unit:"pcs",unitPrice:18,minStock:150,hazard:"none",location:"Store-B1"},
  {id:"PKG-001",name:"Shrink Cover 100ml",cat:"package",qty:2000,unit:"pcs",unitPrice:1.0,minStock:400,hazard:"none",location:"Pack-1"},
  {id:"STK-001",name:"Label – Corrosive",cat:"sticker",qty:8500,unit:"pcs",unitPrice:0.8,minStock:1000,hazard:"none",location:"Label-1"}
];

const MOCK_ORDERS = [
  {id:"ORD-001",company:"Acme Chemicals",productName:"Hand Wash (Rose)",batchNo:"BT-2026-0601",productType:"Soap",totalQty:600,unit:"L",total:45000,stage:"in_progress",items:[{stockId:"RAW-001",name:"Distilled Water",qty:400,unit:"L"}],createdAt:"2026-01-15"}
];

const formatHistoryItem = (item) => ({
  stockId: item.stockId,
  action: item.action,
  changes: item.changes,
  name: item.name,
  timestamp: new Date(item.timestamp).toLocaleString('en-IN', { hour12: false })
});

router.get('/', async (req, res, next) => {
  try {
    let stock;
    try {
      stock = await StockItem.find().sort({ name: 1 });
      if (!stock || stock.length === 0) {
        stock = MOCK_STOCK;
      }
    } catch {
      stock = MOCK_STOCK;
    }
    res.json(stock);
  } catch (error) {
    next(error);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    let history = [];
    try {
      history = await StockHistory.find().sort({ timestamp: -1 }).limit(200);
    } catch {
      history = [];
    }
    res.json(history.map(formatHistoryItem));
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const existing = await StockItem.findOne({ id: req.body.id });
    if (existing) return res.status(409).json({ message: 'Stock item already exists' });

    const item = await StockItem.create(req.body);
    await StockHistory.create({
      stockId: item.id,
      action: 'created',
      changes: { ...item.toObject() },
      name: item.name,
      timestamp: new Date()
    });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const item = await StockItem.findOne({ id: req.params.id });
    if (!item) return res.status(404).json({ message: 'Stock item not found' });

    const changes = {};
    const updated = req.body;

    ['name', 'cat', 'qty', 'unit', 'unitPrice', 'gstRate', 'supplier', 'minStock', 'hazard', 'location'].forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(updated, field) && item[field] !== updated[field]) {
        changes[field] = { from: item[field], to: updated[field] };
        item[field] = updated[field];
      }
    });

    await item.save();

    if (Object.keys(changes).length) {
      await StockHistory.create({
        stockId: item.id,
        action: 'updated',
        changes,
        name: item.name,
        timestamp: new Date()
      });
    }

    res.json(item);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const item = await StockItem.findOneAndDelete({ id: req.params.id });
    if (!item) return res.status(404).json({ message: 'Stock item not found' });

    await StockHistory.create({
      stockId: item.id,
      action: 'deleted',
      changes: { name: item.name },
      name: item.name,
      timestamp: new Date()
    });

    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
