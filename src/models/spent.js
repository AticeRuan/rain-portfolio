import mongoose, { Schema } from 'mongoose'

// Sign-in codes and refresh tokens that have been used, so none works twice.
// Each is forgotten once it would have run out anyway.
export default mongoose.models.Spent ||
  mongoose.model('Spent', new Schema({ _id: String, until: { type: Date, expires: 0 } }))
