const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  owner_user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  slug: { type: String, unique: true },
  address: { type: String },
  phone: { type: String },
  logo_url: { type: String },
  banner_url: { type: String },
  status: { type: String, default: 'active' },
  description: { type: String },
  rating: { type: Number, default: 0 },
  followers: { type: Number, default: 0 },
  response_rate: { type: Number, default: 100 },
  joined_at: { type: Date, default: Date.now },
  response_time: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Shop', shopSchema);
