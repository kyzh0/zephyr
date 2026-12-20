import mongoose, { type HydratedDocument, type Model } from 'mongoose';

export type UserAttrs = {
  username: string;
  passwordHash: string;
};

export type UserDoc = HydratedDocument<UserAttrs>;

const userSchema = new mongoose.Schema<UserAttrs>(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true }
  },
  {
    optimisticConcurrency: true
  }
);

export const User: Model<UserAttrs> = mongoose.model<UserAttrs>('User', userSchema);
