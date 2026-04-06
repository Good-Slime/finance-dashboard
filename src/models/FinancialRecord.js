import mongoose from 'mongoose';

const TYPES = ['income', 'expense'];

const CATEGORIES = [
  'Salary',
  'Freelance',
  'Investment',
  'Rent',
  'Utilities',
  'Food',
  'Travel',
  'Healthcare',
  'Education',
  'Entertainment',
  'Other',
];

const financialRecordSchema = new mongoose.Schema(
 {
    amount:{
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type:{
      type: String,
      required: [true, 'Type is required'],
      enum:{ values: TYPES, message: `Type must be one of: ${TYPES.join(', ')}` },
    },
    category:{
      type: String,
      required: [true, 'Category is required'],
      enum:{ values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(', ')}` },
    },
    date:{
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    notes:{
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    createdBy:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted:{
      type: Boolean,
      default: false,
      select: false,
    },
    deletedAt:{
      type: Date,
      default: null,
      select: false,
    },
  },
 {
    timestamps: true,
    toJSON:{
      transform(_, ret){
        delete ret.__v;
        delete ret.isDeleted;
        delete ret.deletedAt;
        return ret;
      },
    },
  }
);

financialRecordSchema.pre(/^find/, function (next){
  this.where({ isDeleted:{ $ne: true } });
  next();
});

financialRecordSchema.index({ type: 1, date: -1 });
financialRecordSchema.index({ category: 1 });
financialRecordSchema.index({ createdBy: 1, date: -1 });
financialRecordSchema.index({ date: -1 });

export{ TYPES, CATEGORIES };
export default mongoose.model('FinancialRecord', financialRecordSchema);