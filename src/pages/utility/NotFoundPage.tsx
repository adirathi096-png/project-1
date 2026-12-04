import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Button } from '@/components/ui/Primitives';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-surface-main text-ink-primary flex flex-col items-center justify-center p-6 text-center">
      <div className="mb-8">
        <BrandLogo />
      </div>
      <div className="max-w-md space-y-4">
        <div className="h-14 w-14 rounded-2xl bg-brand-light text-brand flex items-center justify-center mx-auto">
          <Compass className="h-7 w-7" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand">Error 404</p>
        <h1 className="text-3xl font-extrabold text-ink-primary">Page not found</h1>
        <p className="text-sm text-ink-secondary">
          The page you’re looking for doesn’t exist or has moved. Return to your DukaanOS AI dashboard or homepage.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="outline" onClick={() => navigate(-1)} icon={<ArrowLeft className="h-4 w-4" />}>
            Go Back
          </Button>
          <Button onClick={() => navigate('/app')} icon={<Home className="h-4 w-4" />}>
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};
