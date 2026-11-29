"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction, type AuthActionResult } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<AuthActionResult, FormData>(
    async (_prev, formData) => resetPasswordAction(formData),
    {}
  );

  return (
    <div className="flex min-h-full items-center justify-center px-5 py-10 sm:px-10">
      <Card className="w-full max-w-md border-0 bg-transparent shadow-none">
        <CardHeader>
          <CardTitle className="text-3xl">Reset your password</CardTitle>
          <CardDescription>
            We&apos;ll send a secure recovery link to your email address.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
            {state.error && (
              <div
                role="alert"
                className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
              >
                {state.error}
              </div>
            )}
            {state.success && (
              <div
                role="status"
                className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
              >
                {state.success}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </div>

            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Sending link..." : "Send reset link"}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Remembered your password?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Back to sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
