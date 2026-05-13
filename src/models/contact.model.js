const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

const contactSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    company: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: ["lead", "customer", "partner", "archived"],
      default: "lead",
      index: true,
    },
    address: {
      city: {
        type: String,
        trim: true,
        maxlength: 80,
      },
      country: {
        type: String,
        trim: true,
        maxlength: 80,
      },
    },
    notes: [noteSchema],
  },
  {
    timestamps: true,
  }
);

contactSchema.index({ owner: 1, email: 1 }, { unique: true });
contactSchema.index({ owner: 1, status: 1, updatedAt: -1 });

const Contact = mongoose.model("Contact", contactSchema);

module.exports = Contact;
