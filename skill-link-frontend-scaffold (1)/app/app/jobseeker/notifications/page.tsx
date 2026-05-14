'use client';

import { useAuthGuard } from '@/hooks/use-auth-guard';
import { useState, useEffect } from 'react';
import { notificationsService } from '@/lib/api-services';
import { Notification } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
  useAuthGuard(['job_seeker', 'student']);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const result = await notificationsService.getNotifications();
        setNotifications(result || []);
      } catch (error) {
        console.error('Error loading notifications:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'job_match':
        return 'bg-blue-50 border-blue-200';
      case 'application_update':
        return 'bg-green-50 border-green-200';
      case 'program_interest':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-slate-50 border-slate-200';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
        <p className="text-slate-600 mt-2">Stay updated on your job search</p>
      </div>

      {/* Notifications */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <Card className="p-12 text-center">
          <Bell className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No notifications</h3>
          <p className="text-slate-600 mt-2">
            You&apos;ll get notified when there are job matches or updates on your applications
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const isExternal = !!notif.link && /^https?:\/\//i.test(notif.link);
            return (
              <div key={notif.id}>
                <Card
                  className={`p-4 border-l-4 transition-shadow hover:shadow-md ${getNotificationColor(
                    notif.type
                  )} ${!notif.read ? 'border-l-blue-500 font-semibold' : 'border-l-slate-300'}`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900">{notif.title}</h3>
                        <Badge variant="outline" className="text-xs">
                          {getTypeLabel(notif.type)}
                        </Badge>
                        {!notif.read && (
                          <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{notif.message}</p>
                      {notif.link ? (
                        <div className="mt-3">
                          {isExternal ? (
                            <a
                              href={notif.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block px-3 py-1 bg-blue-600 text-white rounded"
                            >
                              Join meeting
                            </a>
                          ) : (
                            <Link href={notif.link} className="inline-block px-3 py-1 bg-blue-600 text-white rounded">
                              View
                            </Link>
                          )}
                        </div>
                      ) : null}
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(notif.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
