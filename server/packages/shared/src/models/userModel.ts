import mongoose, { type HydratedDocument, type Model } from 'mongoose';

export type UserAttrs = {
  username: string;
  passwordHash?: string;
  // legacy plaintext password, upgraded to passwordHash on next successful login
  password?: string;
};

export type UserDoc = HydratedDocument<UserAttrs>;

const userSchema = new mongoose.Schema<UserAttrs>(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String },
    password: { type: String }
  },
  {
    optimisticConcurrency: true
  }
);

export const User: Model<UserAttrs> = mongoose.model<UserAttrs>('User', userSchema);
