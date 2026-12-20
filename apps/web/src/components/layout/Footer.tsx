import { Link } from 'react-router-dom';
import { BRAND } from '@/config/brand';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-text-primary">
            <BrandLogo size="sm" />
            <span className="text-sm font-bold tracking-tight">{BRAND.name}</span>
          </div>
          <p className="mt-1 text-xs text-text-muted">{BRAND.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-text-secondary">
          <Link to="/" className="hover:text-text-primary transition-colors">
            Home
          </Link>
          <Link to="/library" className="hover:text-text-primary transition-colors">
            Practice
          </Link>
          <Link to="/dashboard" className="hover:text-text-primary transition-colors">
            My Learning
          </Link>
          <Link to="/labs" className="hover:text-text-primary transition-colors">
            Labs
          </Link>
          <Link to="/profile" className="hover:text-text-primary transition-colors">
            Profile
          </Link>
        </div>

        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} {BRAND.name}
        </p>
      </div>
    </footer>
  );
}
