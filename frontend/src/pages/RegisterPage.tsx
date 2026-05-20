import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react';
import { AxiosError } from 'axios';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please provide a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and a number'
    ),
  role: z.enum(['admin', 'sales']),
});

type RegisterForm = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'sales' },
  });

  const onSubmit = async (data: RegisterForm) => {
    setServerError('');
    try {
      const res = await authApi.register(data);
      if (res.success && res.data) {
        setAuth(res.data.user, res.data.token);
        navigate('/dashboard');
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string; errors?: string[] }>;
      setServerError(
        axiosError.response?.data?.errors?.[0] ??
          axiosError.response?.data?.message ??
          'Registration failed. Please try again.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/3 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.03) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }} />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-600 rounded-2xl mb-4">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-display text-2xl font-700 text-white">Create Account</h1>
          <p className="text-surface-400 text-sm mt-1">Join Smart Leads Dashboard</p>
        </div>

        <div className="bg-surface-800/60 backdrop-blur border border-surface-700/50 rounded-2xl p-8 shadow-modal">
          {serverError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-6 animate-fade-in">
              {serverError}
            </div>
          )}

          <form
            onSubmit={(e) => { void handleSubmit(onSubmit)(e); }}
            className="space-y-4"
            noValidate
          >
            {[
              { name: 'name' as const, label: 'Full Name', type: 'text', placeholder: 'John Doe' },
              { name: 'email' as const, label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">
                  {field.label}
                </label>
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  className={`w-full px-3.5 py-2.5 bg-surface-700/50 border rounded-lg text-sm text-white placeholder:text-surface-500 transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors[field.name]
                      ? 'border-red-500/50 focus:ring-red-500/20'
                      : 'border-surface-600/50 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  {...register(field.name)}
                />
                {errors[field.name] && (
                  <p className="text-xs text-red-400 mt-1">{errors[field.name]?.message}</p>
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 chars, upper, lower, number"
                  className={`w-full px-3.5 py-2.5 pr-10 bg-surface-700/50 border rounded-lg text-sm text-white placeholder:text-surface-500 transition-all duration-200 focus:outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-red-500/50 focus:ring-red-500/20'
                      : 'border-surface-600/50 focus:border-brand-500 focus:ring-brand-500/20'
                  }`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-300 mb-1.5">Role</label>
              <select
                className="w-full px-3.5 py-2.5 bg-surface-700/50 border border-surface-600/50 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:border-brand-500 focus:ring-brand-500/20"
                {...register('role')}
              >
                <option value="sales">Sales User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-medium py-2.5 rounded-lg transition-all duration-200 disabled:opacity-50 mt-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-surface-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
