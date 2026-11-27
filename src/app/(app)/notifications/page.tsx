"use client";

import { useState } from "react";
import { Bell, Mail, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotificationsPage() {
  const [pushEnabled, setPushEnabled] = useState(false);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  const requestPush = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setStatus("Web Push notifications are not supported in this browser.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      setPushEnabled(true);
      setStatus("Browser push notifications enabled.");
    } else {
      setStatus(`Notification permission: ${perm}.`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notification Center</h1>
        <p className="text-sm text-muted-foreground">
          Manage in-app reminders, Web Push alerts, and Resend email digests.
        </p>
      </div>

      {status && (
        <div role="status" className="rounded-lg border border-border bg-surface-muted px-4 py-2.5 text-sm">
          {status}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Delivery Preferences</CardTitle>
          <CardDescription>Control how VSP 2.0 notifies you of deadlines and reviews.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm">
              <Smartphone className="h-4 w-4 text-primary" />
              <span>Browser Push Notifications</span>
            </div>
            <Button
              size="sm"
              variant={pushEnabled ? "secondary" : "default"}
              onClick={requestPush}
            >
              {pushEnabled ? "Enabled" : "Enable Push"}
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-sm">
              <Mail className="h-4 w-4 text-primary" />
              <span>Weekly Summary Emails (Resend)</span>
            </div>
            <Button
              size="sm"
              variant={emailEnabled ? "default" : "outline"}
              onClick={() => setEmailEnabled(!emailEnabled)}
            >
              {emailEnabled ? "On" : "Off"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Notifications</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
          <Bell className="h-8 w-8 mb-2 opacity-50" />
          You&apos;re all caught up. No unread notifications.
        </CardContent>
      </Card>
    </div>
  );
}
