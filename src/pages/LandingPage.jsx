import { Link } from 'react-router-dom';
import { Navbar } from '../components/UI';
import { Stethoscope, Scissors, Briefcase, ArrowRight, CheckCircle2, Star, Shield, Zap } from 'lucide-react';

const features = [
  { icon: Shield,       title: 'Verified Providers',      desc: 'Every provider is reviewed and approved by our admin team before going live.' },
  { icon: Zap,          title: 'Real-time Availability',   desc: 'See live slot availability — no more calling to check if a time works.' },
  { icon: CheckCircle2, title: 'Unified Dashboard',        desc: 'Manage all your appointments across hospitals, salons, and consultants in one place.' },
  { icon: Star,         title: 'Ratings & Reviews',        desc: 'Make informed choices with genuine reviews from verified customers.' },
];

const providerTypes = [
  { type: 'HOSPITAL',   icon: Stethoscope, label: 'Hospitals',   color: 'from-blue-500 to-cyan-500',   desc: 'OPD appointments, specialist consultations' },
  { type: 'SALON',      icon: Scissors,    label: 'Salons',       color: 'from-pink-500 to-rose-500',   desc: 'Hair, beauty, grooming services' },
  { type: 'CONSULTANT', icon: Briefcase,   label: 'Consultants',  color: 'from-violet-500 to-purple-500', desc: 'Legal, financial, professional advice' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-surface-950 via-brand-900 to-surface-900 text-white">
        {/* Grid bg */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '48px 48px' }} />

        <div className="relative max-w-5xl mx-auto px-4 py-28 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-slow" />
            Now serving hospitals, salons & consultants
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold tracking-tight mb-6 animate-fade-up" style={{ lineHeight: 1.1 }}>
            One platform for<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-cyan-400">
              all your appointments
            </span>
          </h1>
          <p className="text-lg text-white/70 max-w-xl mx-auto mb-10 animate-fade-up" style={{ animationDelay: '80ms' }}>
            Schedulink connects you with verified hospitals, salons, and professional consultants —
            book any service from a single, trusted platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: '160ms' }}>
            <Link to="/register" className="btn-primary text-base px-6 py-3 shadow-lift">
              Get started free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/providers" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-sm font-medium hover:bg-white/15 transition-all">
              Browse providers
            </Link>
          </div>
        </div>
      </section>

      {/* Provider types */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold text-surface-900 mb-3">Three verticals, one platform</h2>
          <p className="text-surface-500">Whether you need a doctor, a haircut, or expert advice — we have you covered.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger">
          {providerTypes.map(({ type, icon: Icon, label, color, desc }) => (
            <Link
              key={type}
              to={`/providers?type=${type}`}
              className="card p-6 hover:shadow-lift transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-surface-900 mb-1 group-hover:text-brand-600 transition-colors">{label}</h3>
              <p className="text-sm text-surface-500">{desc}</p>
              <div className="mt-4 flex items-center gap-1 text-brand-600 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                View providers <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface-100 py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-surface-900 mb-3">Why Schedulink?</h2>
            <p className="text-surface-500">Built for reliability, designed for everyone.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 stagger">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card-p flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-brand-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-900 mb-1">{title}</h3>
                  <p className="text-sm text-surface-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="text-3xl font-display font-bold text-surface-900 mb-4">Ready to simplify your bookings?</h2>
        <p className="text-surface-500 mb-8">Join thousands of customers already using Schedulink.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/register" className="btn-primary text-base px-6 py-3">Create free account</Link>
          <Link to="/register?type=provider" className="btn-secondary text-base px-6 py-3">List your business</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-200 py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-display font-bold text-surface-900">
            <span className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center text-white text-xs">S</span>
            Schedulink
          </div>
          <p className="text-sm text-surface-400">© 2026 Schedulink. GTE Team 1.</p>
        </div>
      </footer>
    </div>
  );
}
