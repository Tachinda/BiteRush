import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },

  items: [
    {
      meal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Menu',
        required: true
      },

      name: {
        type: String,
        required: true
      },

      price: {
        type: Number,
        required: true
      },

      quantity: {
        type: Number,
        required: true
      }
    }
  ],

  totalPrice: {
    type: Number,
    required: true
  },

  deliveryAddress: {
    type: String,
    required: true
  },
customerPhone: {
  type: String,
  required: true
},

paymentMethod: {
  type: String,
  default: 'Cash on Delivery'
},

paymentStatus: {
  type: String,
  enum: ['Pending', 'Paid'],
  default: 'Pending'
},
  status: {
  type: String,
  enum: [
    'Pending',
    'Accepted',
    'Rejected',
    'Preparing',
    'Ready',
    'Out for Delivery',
    'Delivered'
  ],
  default: 'Pending'
},
  clearedByCustomer: {
  type: Boolean,
  default: false
},

clearedByRestaurant: {
  type: Boolean,
  default: false
}

}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);

export default Order;