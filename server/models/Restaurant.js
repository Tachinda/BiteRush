import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema({

 owner: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true,
  unique: true
},
  name: {
    type: String,
    required: true
  },

  description: {
    type: String
  },

  address: {
    type: String,
    required: true
  },

  phone: {
    type: String,
    required: true
  },

  cuisine: {
    type: String,
    required: true
  },

  logo: {
    type: String
  },
  isActive: {
  type: Boolean,
  default: true
}

}, { timestamps: true });

const Restaurant = mongoose.model('Restaurant', restaurantSchema);

export default Restaurant;