import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExternalLink, BookOpen } from 'lucide-react';

export default function DocsPage() {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/">
            <div className="text-2xl font-bold text-blue-600 cursor-pointer">SkillLink</div>
          </Link>
          <Link href="/auth/login">
            <Button variant="outline">Log In</Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-slate-900 mb-4">API Documentation</h1>
          <p className="text-xl text-slate-600">
            Access the SkillLink backend API documentation and schemas
          </p>
        </div>

        {/* Documentation Links */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* Interactive Docs */}
          <Card className="p-8 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">Interactive API Docs</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Explore and test all API endpoints using Swagger UI. Try out requests with live responses.
                </p>
                <a
                  href={`${apiBaseUrl}/docs`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Open Swagger UI <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </Card>

          {/* OpenAPI Schema */}
          <Card className="p-8 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 mb-2">OpenAPI Schema</h3>
                <p className="text-slate-600 text-sm mb-4">
                  Download the OpenAPI specification (JSON) for use with code generators and tools.
                </p>
                <a
                  href={`${apiBaseUrl}/openapi.json`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Download OpenAPI.json <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          </Card>
        </div>

        {/* API Information */}
        <Card className="p-8 bg-slate-50">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">API Information</h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-medium text-slate-900">Base URL:</p>
              <code className="bg-white px-3 py-2 rounded border border-slate-200 block mt-1 text-slate-700 break-all">
                {apiBaseUrl}
              </code>
            </div>
            <div>
              <p className="font-medium text-slate-900">Authentication:</p>
              <p className="text-slate-600 mt-1">
                All authenticated endpoints require a JWT Bearer token in the <code className="bg-white px-2 py-1 rounded">Authorization</code> header:
              </p>
              <code className="bg-white px-3 py-2 rounded border border-slate-200 block mt-2 text-slate-700 text-xs">
                Authorization: Bearer {'<access_token>'}
              </code>
            </div>
            <div>
              <p className="font-medium text-slate-900">Response Format:</p>
              <p className="text-slate-600 mt-1">All responses are JSON-formatted.</p>
            </div>
          </div>
        </Card>

        {/* Quick Start */}
        <Card className="p-8 mt-6 bg-blue-50 border border-blue-200">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Quick Start</h2>
          <ol className="space-y-3 text-slate-700">
            <li className="flex gap-3">
              <span className="font-semibold text-blue-600">1.</span>
              <span>Create an account on <Link href="/auth/register" className="text-blue-600 hover:underline">the registration page</Link></span>
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-blue-600">2.</span>
              <span>Log in to receive your JWT access token</span>
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-blue-600">3.</span>
              <span>Use the token in the <code className="bg-white px-2 py-1 rounded text-sm">Authorization</code> header for API requests</span>
            </li>
            <li className="flex gap-3">
              <span className="font-semibold text-blue-600">4.</span>
              <span>Explore the <a href={`${apiBaseUrl}/docs`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">interactive documentation</a> to test endpoints</span>
            </li>
          </ol>
        </Card>

        {/* Navigation */}
        <div className="mt-12 text-center space-y-4">
          <p className="text-slate-600">Ready to get started?</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Create Account
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline">
                Log In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
