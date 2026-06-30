import mongoose, { Schema, Document } from 'mongoose'

export interface IEmail extends Document {
  customerName: string
  customerEmail: string
  subject: string
  content: string
  status: 'unread' | 'read' | 'replied'
  priority: 'low' | 'medium' | 'high'
  createdAt: Date
  updatedAt: Date
}

const EmailSchema = new Schema<IEmail>(
  {
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['unread', 'read', 'replied'], default: 'unread' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true }
)

export default mongoose.models.Email || mongoose.model<IEmail>('Email', EmailSchema)
