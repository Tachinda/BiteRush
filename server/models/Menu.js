import mongoose from 'mongoose';

const menuSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },

  name: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  price: {
    type: Number,
    required: true
  },

  category: {
    type: String,
    required: true
  },

  image: {
    type: String
  },

  available: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });

const Menu = mongoose.model('Menu', menuSchema);

export default Menu;