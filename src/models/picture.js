import mongoose, { Schema } from 'mongoose'

// Pictures uploaded through the site, already made smaller, as WebP.
export default mongoose.models.Picture ||
  mongoose.model('Picture', new Schema({ data: { type: Buffer, required: true } }, { timestamps: true, autoCreate: false, autoIndex: false }))
