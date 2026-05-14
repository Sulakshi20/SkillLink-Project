'use client';

import { useAuth } from '@/lib/auth-context';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowRight, Briefcase, Users, GraduationCap, BarChart3 } from 'lucide-react';

export default function Page() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/app');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-600">SkillLink</div>
          <div className="flex gap-3">
            <Link href="/auth/login">
              <Button variant="outline">Log In</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-blue-600 hover:bg-blue-700">Sign Up</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 text-balance">
          Connect Skills to <span className="text-blue-600">Opportunities</span>
        </h1>
        <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto text-balance">
          SkillLink is the career marketplace where job seekers, employers, and educational institutions connect to create meaningful career pathways.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/auth/register">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/docs">
            <Button size="lg" variant="outline">
              View API Docs
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">Features</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {/* Feature 1 */}
          <Card className="p-6">
            <Briefcase className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="font-semibold text-slate-900 mb-2">For Job Seekers</h3>
            <p className="text-slate-600 text-sm">
              Find AI-matched job opportunities, upload your resume, and track your applications in one place.
            </p>
          </Card>

          {/* Feature 2 */}
          <Card className="p-6">
            <Users className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="font-semibold text-slate-900 mb-2">For Employers</h3>
            <p className="text-slate-600 text-sm">
              Post jobs, discover top candidates, and build your dream team with precision matching.
            </p>
          </Card>

          {/* Feature 3 */}
          <Card className="p-6">
            <GraduationCap className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="font-semibold text-slate-900 mb-2">For Institutions</h3>
            <p className="text-slate-600 text-sm">
              Connect educational programs with interested learners and track program engagement.
            </p>
          </Card>

          {/* Feature 4 */}
          <Card className="p-6">
            <BarChart3 className="h-8 w-8 text-blue-600 mb-4" />
            <h3 className="font-semibold text-slate-900 mb-2">Analytics</h3>
            <p className="text-slate-600 text-sm">
              Get insights into job market trends, top skills, and platform metrics.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Career?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Join thousands of professionals and companies on SkillLink today.
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50">
              Create Account Now
            </Button>
          </Link>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-600">
          <p>&copy; 2024 SkillLink. All rights reserved.</p>
          <p className="mt-2 text-sm">
            <Link href="/docs" className="text-blue-600 hover:underline">
              API Documentation
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
