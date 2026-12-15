const express = require('express');
const Recipe = require('../models/Recipe');

const router = express.Router();
const yieldUnits = new Set(['L', 'ml', 'kg', 'g', 'pcs']);

router.get('/', async (req, res, next) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 });
    res.json(recipes);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const payload = req.body;
    if (!payload || !payload.name || !Array.isArray(payload.lines)) {
      return res.status(400).json({ message: 'Invalid recipe payload' });
    }
    if (payload.yieldUnit && !yieldUnits.has(payload.yieldUnit)) {
      return res.status(400).json({ message: 'Invalid recipe yield unit' });
    }
    const recipe = await Recipe.create(payload);
    res.status(201).json(recipe);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });

    const { name, lines, yieldUnit } = req.body;
    if (yieldUnit !== undefined && !yieldUnits.has(yieldUnit)) {
      return res.status(400).json({ message: 'Invalid recipe yield unit' });
    }
    if (name) recipe.name = name;
    if (Array.isArray(lines)) recipe.lines = lines;
    if (yieldUnit) recipe.yieldUnit = yieldUnit;

    await recipe.save();
    res.json(recipe);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    await recipe.deleteOne();
    res.json({ id: req.params.id, message: 'Recipe deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
