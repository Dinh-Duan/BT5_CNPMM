const Product = require('../models/Product');
require('../models/ProductMedia');
require('../models/ProductVariant');
const Category = require('../models/Category');
const Campaign = require('../models/Campaign');
const Shop = require('../models/Shop');
const { successResponse } = require('../utils/responseHelper');

// @desc    Get homepage data: new arrivals, bestsellers, on-sale, categories, banners
// @route   GET /api/products/homepage
// @access  Public
const getHomepageData = async (req, res, next) => {
  try {
    // Fetch categories
    const categoriesDocs = await Category.find().limit(8);
    const categories = categoriesDocs.map(doc => doc.toObject({ virtuals: true }));

    // Fetch newest products (last 8 created)
    const newArrivalsDocs = await Product.find({ is_active: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('category_id', 'name slug')
      .populate('media');
    const newArrivals = newArrivalsDocs.map(doc => doc.toObject({ virtuals: true }));

    // Fetch bestsellers - products with most sold_count
    const bestsellersDocs = await Product.find({ is_active: true })
      .sort({ sold_count: -1, createdAt: -1 })
      .limit(10)
      .populate('category_id', 'name slug')
      .populate('media');
    const bestsellers = bestsellersDocs.map(doc => doc.toObject({ virtuals: true }));

    // Fetch most viewed products
    const mostViewedDocs = await Product.find({ is_active: true })
      .sort({ view_count: -1, createdAt: -1 })
      .limit(10)
      .populate('category_id', 'name slug')
      .populate('media');
    const mostViewed = mostViewedDocs.map(doc => doc.toObject({ virtuals: true }));

    // Fetch active campaigns/promotions
    const now = new Date();
    const campaignsDocs = await Campaign.find({
      status: 'active',
      start_at: { $lte: now },
      end_at: { $gte: now }
    }).limit(4);
    const campaigns = campaignsDocs.map(doc => doc.toObject({ virtuals: true }));

    // Featured products
    const featuredDocs = await Product.find({ is_active: true })
      .sort({ average_rating: -1 })
      .skip(8)
      .limit(4)
      .populate('category_id', 'name slug')
      .populate('media');
    const featured = featuredDocs.map(doc => doc.toObject({ virtuals: true }));

    return successResponse(res, 'Homepage data fetched', {
      categories,
      newArrivals,
      bestsellers,
      mostViewed,
      campaigns,
      featured
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      sort = 'newest',
      min_price,
      max_price
    } = req.query;

    const query = { is_active: true };

    if (category) query.category_id = category;
    if (search) query.$text = { $search: search };
    if (min_price || max_price) {
      query.selling_price = {};
      if (min_price) query.selling_price.$gte = Number(min_price);
      if (max_price) query.selling_price.$lte = Number(max_price);
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { selling_price: 1 },
      price_desc: { selling_price: -1 },
      rating: { average_rating: -1 }
    };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(query);

    const productsDocs = await Product.find(query)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('category_id', 'name slug')
      .populate('media');
      
    const products = productsDocs.map(doc => doc.toObject({ virtuals: true }));

    return successResponse(res, 'Products fetched', 
      { products },
      {
        pagination: {
          total,
          count: products.length,
          perPage: Number(limit),
          currentPage: Number(page),
          totalPages: Math.ceil(total / Number(limit))
        }
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = async (req, res, next) => {
  try {
    const productDoc = await Product.findOne({ slug: req.params.slug, is_active: true })
      .populate('category_id', 'name slug')
      .populate('shop_id', 'name')
      .populate('media')
      .populate('variants');

    if (!productDoc) {
      return res.status(404).json({
        success: false,
        code: 404,
        message: 'Product not found'
      });
    }

    // Increment view count
    await Product.findByIdAndUpdate(productDoc._id, { $inc: { view_count: 1 } });
    
    const product = productDoc.toObject({ virtuals: true });

    // Related products from same category
    let related = [];
    if (product.category_id && product.category_id._id) {
      const relatedDocs = await Product.find({
        category_id: product.category_id._id,
        _id: { $ne: product._id },
        is_active: true
      })
        .populate('media')
        .limit(4);
      related = relatedDocs.map(doc => doc.toObject({ virtuals: true }));
    }

    return successResponse(res, 'Product fetched', { product, related });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHomepageData, getProducts, getProductBySlug };
