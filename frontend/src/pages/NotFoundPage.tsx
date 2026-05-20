import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Zap } from 'lucide-react';
import { Button } from '../components/ui';

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
    <div className="text-center max-w-md animate-slide-up">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-100 rounded-2xl mb-6">
        <Zap className="w-8 h-8 text-brand-600" />
      </div>
      <h1 className="text-6xl font-display font-700 text-surface-900 mb-2">404</h1>
      <p className="text-lg font-semibold text-surface-700 mb-2">Page not found</p>
      <p className="text-sm text-surface-500 mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard">
        <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Back to Dashboard
        </Button>
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
