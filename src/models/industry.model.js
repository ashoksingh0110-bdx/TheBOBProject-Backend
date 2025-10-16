import mongoose, { Schema } from "mongoose";
import slugify from "slugify";

const industrySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Industry name is required"],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    status: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

//  Generate slug before saving
industrySchema.pre("save", async function (next) {
  if (!this.isModified("name")) return next();

  const baseSlug = slugify(this.name, {
    lower: true,
    strict: true,
    trim: true,
  });

  // Check if a category with this slug already exists
  let slug = baseSlug;
  let count = 1;

  const Industry = mongoose.model("Industry");
  while (await Industry.findOne({ slug })) {
    slug = `${baseSlug}-${count++}`;
  }

  this.slug = slug;
  next();
});

export const Industry = mongoose.model("Industry", industrySchema);
