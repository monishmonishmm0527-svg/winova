const mongoose = require('mongoose');
const dotenv = require('dotenv');
const StockItem = require('./models/StockItem');
const StockHistory = require('./models/StockHistory');

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/chemstock';

const initialStock = [
  { id: 'CHM-001', name: 'Hydrochloric Acid (HCl)', cat: 'chemical', qty: 240, unit: 'L', unitPrice: 85, minStock: 50, hazard: 'corrosive', location: 'Zone A-1' },
  { id: 'CHM-002', name: 'Sodium Hydroxide (NaOH)', cat: 'chemical', qty: 180, unit: 'kg', unitPrice: 120, minStock: 40, hazard: 'corrosive', location: 'Zone A-2' },
  { id: 'CHM-003', name: 'Sulfuric Acid (H₂SO₄)', cat: 'chemical', qty: 320, unit: 'L', unitPrice: 95, minStock: 30, hazard: 'corrosive', location: 'Zone B-1' },
  { id: 'CHM-004', name: 'Ethanol 95%', cat: 'chemical', qty: 180, unit: 'L', unitPrice: 140, minStock: 60, hazard: 'flammable', location: 'Zone B-2' },
  { id: 'CHM-005', name: 'Acetone', cat: 'chemical', qty: 95, unit: 'L', unitPrice: 110, minStock: 30, hazard: 'flammable', location: 'Zone C-1' },
  { id: 'CHM-006', name: 'Isopropyl Alcohol', cat: 'chemical', qty: 60, unit: 'L', unitPrice: 130, minStock: 40, hazard: 'flammable', location: 'Zone C-2' },
  { id: 'CHM-007', name: 'Hydrogen Peroxide 30%', cat: 'chemical', qty: 45, unit: 'L', unitPrice: 160, minStock: 20, hazard: 'oxidizing', location: 'Zone D-1' },
  { id: 'RAW-001', name: 'Distilled Water', cat: 'raw', qty: 2000, unit: 'L', unitPrice: 8, minStock: 500, hazard: 'none', location: 'Tank-1' },
  { id: 'RAW-002', name: 'Caustic Soda Flakes', cat: 'raw', qty: 500, unit: 'kg', unitPrice: 45, minStock: 100, hazard: 'corrosive', location: 'Store-R1' },
  { id: 'RAW-003', name: 'Salt (NaCl) Industrial', cat: 'raw', qty: 800, unit: 'kg', unitPrice: 18, minStock: 200, hazard: 'none', location: 'Store-R2' },
  { id: 'RAW-004', name: 'Citric Acid Powder', cat: 'raw', qty: 120, unit: 'kg', unitPrice: 75, minStock: 50, hazard: 'none', location: 'Store-R3' },
  { id: 'RAW-005', name: 'SLES (Surfactant)', cat: 'raw', qty: 300, unit: 'kg', unitPrice: 95, minStock: 80, hazard: 'none', location: 'Store-R4' },
  { id: 'RAW-006', name: 'CDEA (Cocamide DEA)', cat: 'raw', qty: 150, unit: 'kg', unitPrice: 210, minStock: 40, hazard: 'none', location: 'Store-R4' },
  { id: 'RAW-007', name: 'Fragrance Concentrate', cat: 'raw', qty: 80, unit: 'kg', unitPrice: 450, minStock: 20, hazard: 'flammable', location: 'Store-R5' },
  { id: 'RAW-008', name: 'Preservative (Paraben)', cat: 'raw', qty: 40, unit: 'kg', unitPrice: 380, minStock: 10, hazard: 'none', location: 'Store-R5' },
  { id: 'BTL-001', name: 'Bottle 100ml (Amber)', cat: 'bottle', qty: 500, unit: 'pcs', unitPrice: 12, minStock: 100, hazard: 'none', location: 'Store-B1' },
  { id: 'BTL-002', name: 'Bottle 250ml (Amber)', cat: 'bottle', qty: 800, unit: 'pcs', unitPrice: 18, minStock: 150, hazard: 'none', location: 'Store-B1' },
  { id: 'BTL-003', name: 'Bottle 500ml (Amber)', cat: 'bottle', qty: 1200, unit: 'pcs', unitPrice: 25, minStock: 200, hazard: 'none', location: 'Store-B1' },
  { id: 'BTL-004', name: 'Bottle 1L (Amber)', cat: 'bottle', qty: 400, unit: 'pcs', unitPrice: 38, minStock: 100, hazard: 'none', location: 'Store-B2' },
  { id: 'BTL-005', name: 'Bottle 250ml (HDPE)', cat: 'bottle', qty: 600, unit: 'pcs', unitPrice: 8, minStock: 100, hazard: 'none', location: 'Store-B2' },
  { id: 'BTL-006', name: 'Bottle 500ml (HDPE)', cat: 'bottle', qty: 750, unit: 'pcs', unitPrice: 12, minStock: 150, hazard: 'none', location: 'Store-B2' },
  { id: 'BTL-007', name: 'Bottle 1L (HDPE)', cat: 'bottle', qty: 500, unit: 'pcs', unitPrice: 18, minStock: 100, hazard: 'none', location: 'Store-B3' },
  { id: 'BTL-008', name: 'Bottle 5L (HDPE)', cat: 'bottle', qty: 200, unit: 'pcs', unitPrice: 42, minStock: 50, hazard: 'none', location: 'Store-B3' },
  { id: 'BTL-009', name: 'Jerry Can 20L', cat: 'bottle', qty: 80, unit: 'pcs', unitPrice: 120, minStock: 30, hazard: 'none', location: 'Store-B4' },
  { id: 'BTL-010', name: 'Drum 200L (Steel)', cat: 'bottle', qty: 42, unit: 'pcs', unitPrice: 1800, minStock: 10, hazard: 'none', location: 'Store-B4' },
  { id: 'PKG-001', name: 'Shrink Cover 100ml', cat: 'package', qty: 2000, unit: 'pcs', unitPrice: 1.0, minStock: 400, hazard: 'none', location: 'Pack-1' },
  { id: 'PKG-002', name: 'Shrink Cover 250ml', cat: 'package', qty: 2000, unit: 'pcs', unitPrice: 1.5, minStock: 400, hazard: 'none', location: 'Pack-1' },
  { id: 'PKG-003', name: 'Shrink Cover 500ml', cat: 'package', qty: 1800, unit: 'pcs', unitPrice: 2.0, minStock: 400, hazard: 'none', location: 'Pack-1' },
  { id: 'PKG-004', name: 'Shrink Cover 1L', cat: 'package', qty: 1500, unit: 'pcs', unitPrice: 2.8, minStock: 300, hazard: 'none', location: 'Pack-1' },
  { id: 'PKG-005', name: 'Shrink Cover 5L', cat: 'package', qty: 800, unit: 'pcs', unitPrice: 5.0, minStock: 200, hazard: 'none', location: 'Pack-2' },
  { id: 'PKG-006', name: 'Cardboard Box Small', cat: 'package', qty: 3400, unit: 'pcs', unitPrice: 15, minStock: 500, hazard: 'none', location: 'Pack-2' },
  { id: 'PKG-007', name: 'Cardboard Box Medium', cat: 'package', qty: 1200, unit: 'pcs', unitPrice: 22, minStock: 300, hazard: 'none', location: 'Pack-2' },
  { id: 'PKG-008', name: 'Cardboard Box Large', cat: 'package', qty: 600, unit: 'pcs', unitPrice: 35, minStock: 150, hazard: 'none', location: 'Pack-3' },
  { id: 'PKG-009', name: 'Box Sealing Tape 48mm', cat: 'package', qty: 450, unit: 'rolls', unitPrice: 28, minStock: 50, hazard: 'none', location: 'Pack-3' },
  { id: 'PKG-010', name: 'Stretch Wrap Film Roll', cat: 'package', qty: 120, unit: 'rolls', unitPrice: 180, minStock: 20, hazard: 'none', location: 'Pack-3' },
  { id: 'STK-001', name: 'Label – Corrosive', cat: 'sticker', qty: 8500, unit: 'pcs', unitPrice: 0.8, minStock: 1000, hazard: 'none', location: 'Label-1' },
  { id: 'STK-002', name: 'Label – Flammable', cat: 'sticker', qty: 4200, unit: 'pcs', unitPrice: 0.8, minStock: 1000, hazard: 'none', location: 'Label-1' },
  { id: 'STK-003', name: 'Label – Oxidizing', cat: 'sticker', qty: 2100, unit: 'pcs', unitPrice: 0.8, minStock: 500, hazard: 'none', location: 'Label-1' },
  { id: 'STK-004', name: 'Product Barcode Label', cat: 'sticker', qty: 12000, unit: 'pcs', unitPrice: 0.5, minStock: 2000, hazard: 'none', location: 'Label-2' },
  { id: 'STK-005', name: 'GHS Safety Label', cat: 'sticker', qty: 3600, unit: 'pcs', unitPrice: 1.2, minStock: 500, hazard: 'none', location: 'Label-2' },
  { id: 'STK-006', name: 'Batch / Expiry Label', cat: 'sticker', qty: 5000, unit: 'pcs', unitPrice: 0.6, minStock: 1000, hazard: 'none', location: 'Label-3' }
];

async function seed() {
  await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB for seeding');

  await StockItem.deleteMany({});
  await StockHistory.deleteMany({});

  for (const item of initialStock) {
    await StockItem.create(item);
    await StockHistory.create({
      stockId: item.id,
      action: 'created',
      changes: { ...item },
      name: item.name,
      timestamp: new Date()
    });
  }

  console.log(`Seeded ${initialStock.length} stock items`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
