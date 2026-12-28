import { Suspense } from "react";
import { AdminLoginForm } from "./login-form";

export const metadata = {
  title: "Login Admin"
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper-50" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
