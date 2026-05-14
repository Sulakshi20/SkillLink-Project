'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { analyticsService } from '@/lib/api-services';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SkillTrendItem, EmploymentTypeTrend } from '@/lib/types';
import { Loader2 } from 'lucide-react';

export default function AnalyticsPage() {
  useAuthGuard(['admin']);

  const [skills, setSkills] = useState<SkillTrendItem[]>([]);
  const [employmentTypes, setEmploymentTypes] = useState<EmploymentTypeTrend[]>([]);
  const [jobsByCompany, setJobsByCompany] = useState<Array<{ company_name: string; job_count: number }>>([]);
  const [programsByInstitution, setProgramsByInstitution] = useState<Array<{ institution_name: string; program_count: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [skillsData, typesData, jobsCompanyData, programsInstitutionData] = await Promise.all([
          analyticsService.getTopSkills(),
          analyticsService.getJobsByEmploymentType(),
          analyticsService.getJobsByCompany(),
          analyticsService.getProgramsByInstitution(),
        ]);
        setSkills(skillsData || []);
        setEmploymentTypes(typesData || []);
        setJobsByCompany(jobsCompanyData || []);
        setProgramsByInstitution(programsInstitutionData || []);
      } catch (error) {
        console.error('Error loading analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
        <p className="text-slate-600">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-600 mt-2">Platform trends and insights</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Skills */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Top Skills in Demand</h2>
          {skills.length > 0 ? (
            <div className="space-y-3">
              {skills.slice(0, 10).map((item, index) => (
                <div key={item.skill} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{item.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">{item.count}</span>
                    {item.trend_pct > 0 && (
                      <Badge className="bg-green-100 text-green-800">
                        +{Math.round(item.trend_pct)}%
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">No data available</p>
          )}
        </Card>

        {/* Employment Type Distribution */}
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Jobs by Employment Type</h2>
          {employmentTypes.length > 0 ? (
            <div className="space-y-3">
              {employmentTypes.map((item) => (
                <div key={item.employment_type} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900 capitalize mb-1">
                      {item.employment_type}
                    </p>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(item.count / Math.max(...employmentTypes.map((t) => t.count))) * 100}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900 ml-3">{item.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">No data available</p>
          )}
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Jobs by Company</h2>
          {jobsByCompany.length > 0 ? (
            <div className="space-y-3">
              {jobsByCompany.map((item) => (
                <div key={item.company_name} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{item.company_name}</span>
                  <span className="text-sm font-bold text-slate-900">{item.job_count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">No data available</p>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Programs by Institution</h2>
          {programsByInstitution.length > 0 ? (
            <div className="space-y-3">
              {programsByInstitution.map((item) => (
                <div key={item.institution_name} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{item.institution_name}</span>
                  <span className="text-sm font-bold text-slate-900">{item.program_count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600">No data available</p>
          )}
        </Card>
      </div>
    </div>
  );
}
