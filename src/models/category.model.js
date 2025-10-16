import mongoose, { Schema } from "mongoose";
import slugify from "slugify";

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    industry: {
      type: Schema.Types.ObjectId,
      ref: "Industry",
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
categorySchema.pre("save", async function (next) {
  if (!this.isModified("name")) return next();

  const baseSlug = slugify(this.name, {
    lower: true,
    strict: true,
    trim: true,
  });

  // Check if a category with this slug already exists
  let slug = baseSlug;
  let count = 1;

  const Category = mongoose.model("Category");
  while (await Category.findOne({ slug })) {
    slug = `${baseSlug}-${count++}`;
  }

  this.slug = slug;
  next();
});

export const Category = mongoose.model("Category", categorySchema);
