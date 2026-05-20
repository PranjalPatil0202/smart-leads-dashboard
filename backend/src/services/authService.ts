import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { IUser, JwtPayload, UserRole } from '../types';
import { AppError } from '../middleware/errorHandler';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResult {
  token: string;
  user: Omit<IUser, 'password'>;
}

const generateToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string => {
  const jwtSecret = process.env['JWT_SECRET'];
  const expiresIn = process.env['JWT_EXPIRES_IN'] ?? '7d';

  if (!jwtSecret) {
    throw new AppError('JWT secret not configured', 500);
  }

  return jwt.sign(payload, jwtSecret, { expiresIn } as jwt.SignOptions);
};

export const registerUser = async (input: RegisterInput): Promise<AuthResult> => {
  const existingUser = await User.findOne({ email: input.email.toLowerCase() });

  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password,
    role: input.role ?? 'sales',
  });

  const token = generateToken({
    id: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  const userObj = user.toJSON() as Omit<IUser, 'password'>;

  return { token, user: userObj };
};

export const loginUser = async (input: LoginInput): Promise<AuthResult> => {
  const user = await (User as unknown as { findByEmail: (email: string) => Promise<(typeof User.prototype) | null> }).findByEmail(input.email);

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await (user as unknown as { comparePassword: (p: string) => Promise<boolean> }).comparePassword(input.password);

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = generateToken({
    id: user._id.toString(),
    email: user.email as string,
    role: user.role as UserRole,
  });

  const userObj = user.toJSON() as Omit<IUser, 'password'>;

  return { token, user: userObj };
};
