import { Link } from 'react-router-dom';
import {
  FileText,
  UserCheck,
  Activity,
  BarChart3,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth, getDashboardPathByRole } from '../context/AuthContext';

const FEATURES = [
  {
    icon: FileText,
    title: 'Easy Grievance Submission',
    description:
      'Citizens can lodge complaints with department categorization, priority level, location details, and image/PDF evidence.',
  },
  {
    icon: UserCheck,
    title: 'Smart Department Routing',
    description:
      'Administrators review incoming complaints and assign them directly to active department officers for fast resolution.',
  },
  {
    icon: Activity,
    title: 'Real-Time Trackable Timeline',
    description:
      'Every status update and officer remark is recorded chronologically so citizens never lose visibility.',
  },
  {
    icon: BarChart3,
    title: 'Actionable Analytics',
    description:
      'Interactive charts track resolution times, department workloads, priority distribution, and monthly trends.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Transparent Civic Resolution Platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Smart Complaint Management System
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Submit public grievances in seconds, route them to the right municipal
              department, and track every resolution milestone on an auditable timeline.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {isAuthenticated && user ? (
                <Link
                  to={getDashboardPathByRole(user.role)}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    Submit a Complaint
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Workflow Steps */}
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Role Overview */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">Built for Every Stakeholder</h2>
            <p className="mt-2 text-sm text-slate-600">
              Role-based portals keep citizens informed, officers focused, and administrators in control.
            </p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                Citizen Portal
              </span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Submit &amp; Track Issues
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                File complaints with attachments, filter by status, and follow step-by-step updates from submission to closure.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <span className="rounded-md bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700">
                Officer Portal
              </span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Resolve Assigned Cases
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                View complaints assigned to your department queue, post field remarks, and transition statuses accurately.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <span className="rounded-md bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                Admin Console
              </span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">
                Assign &amp; Analyze
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Manage departments, categories, and user accounts while monitoring live KPIs and resolution trends.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
