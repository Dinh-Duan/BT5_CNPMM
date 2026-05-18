const express = require('express');
const router = express.Router();
const { getHomepageData, getProducts, getProductBySlug } = require('../controllers/productController');

router.get('/homepage', getHomepageData);
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

module.exports = router;
