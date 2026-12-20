import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, GitCompare, GraduationCap } from 'lucide-react';
import { Card } from '@/components/ui/Card';

const LABS = [
  {
    to: '/compare',
    title: 'Algorithm Comparison Lab',
    description:
      'Run two or three algorithms side-by-side on identical inputs and compare execution steps, comparisons, and theoretical complexity.',
    icon: GitCompare,
    cta: 'Open Compare Lab',
  },
  {
    to: '/complexity',
    title: 'Complexity Growth Lab',
    description:
      'Vary input size n and inspect measured operation counts against O(1), O(log n), O(n), O(n log n), and O(n²) curves.',
    icon: BarChart3,
    cta: 'Open Complexity Lab',
  },
  {
    to: '/interview',
    title: 'Interview Prep Mode',
    description:
      'Practice timed topic quizzes, complexity checks, output prediction, and interview follow-up questions.',
    icon: GraduationCap,
    cta: 'Open Interview Prep',
  },
];

export function LabsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Interactive Learning Labs
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Experiment with algorithm trade-offs, empirical growth curves, and interview readiness.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <Card key={lab.to} className="flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-blue/10 text-accent-blue">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-base font-semibold text-text-primary">{lab.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                  {lab.description}
                </p>
              </div>
              <div className="mt-5">
                <Link
                  to={lab.to}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-blue hover:underline"
                >
                  {lab.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
