import mongoose, { Schema } from 'mongoose'

// Letters from the contact page. `_id` is made by the page that sends, so a
// letter sent twice is kept once. `forwarded` is the moment it was passed on to
// Rain by email; null is still to do. `visitor` is not an address, only a mark
// that is the same for one visitor for a day (lib/letters/post.js).
export default mongoose.models.Letter ||
  mongoose.model(
    'Letter',
    new Schema(
      {
        _id: String,
        message: { type: String, required: true },
        email: { type: String, default: '' },
        visitor: { type: String, default: '' },
        forwarded: { type: Date, default: null },
      },
      { timestamps: true, autoCreate: false, autoIndex: false },
    ),
  )
