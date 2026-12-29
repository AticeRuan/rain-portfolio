import mongoose, { Schema } from 'mongoose'

// This prevents multiple model compilations
const PortfolioItem =
  mongoose.models.PortfolioItem ||
  mongoose.model(
    'PortfolioItem',
    new Schema(
      {
        category: {
          type: String,
          required: true,
          enum: ['development', 'design', 'media'],
          default: 'development',
        },
        title: {
          type: String,
          required: true,
          trim: true,
        },
        desc: {
          type: String,
          required: true,
        },
        img: {
          type: String,
          required: true,
        },
        hashtag: {
          type: String,
          default: null,
        },
        link: [
          {
            url: {
              type: String,
              required: true,
            },
            site: {
              type: String,
              required: true,
              enum: ['figma', 'website', 'github', 'youtube'],
            },
          },
        ],
        skills: [
          {
            type: String,
            required: true,
          },
        ],
        subtitle: { type: String, trim: true }, // the project's own name
        // The rest is optional; lib/portfolio/schema.js says what each may hold.
        name: String, // printed on the package; made from the title without it
        date: Date, // when the project was finished; the shelves go by it
        fill: String, // the package's colour; chosen from the picture without it
        status: Schema.Types.Mixed,
        story: Schema.Types.Mixed,
        glance: { type: [Schema.Types.Mixed], default: undefined },
        flow: { type: [Schema.Types.Mixed], default: undefined },
        timeline: { type: [Schema.Types.Mixed], default: undefined },
        leaveOut: { type: [String], default: undefined }, // parts Rain does not want shown
        blocks: { type: [Schema.Types.Mixed], default: undefined }, // its page
      },
      {
        timestamps: true,
      },
    ),
  )

// Create indexes for common query fields
if (!PortfolioItem.collection.indexes().length) {
  PortfolioItem.collection.createIndex({ category: 1 })
  PortfolioItem.collection.createIndex({ title: 'text' })
}

export default PortfolioItem
