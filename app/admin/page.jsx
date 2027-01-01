
"use client";

import React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Users,
  Eye,
  Plus,
  Settings,
  ArrowUpRight,
  BookOpen,
  Image,
  CalendarDays,
  ShieldCheck,
  Bell,
  ChevronRight,
} from "lucide-react";
import GenrateQnaButton from "@/components/GenrateQnaButton";

const Page = () => {
  const stats = [
    {
      title: "Total Notes",
      value: "—",
      description: "Manage your published notes",
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Users",
      value: "—",
      description: "Registered platform users",
      icon: Users,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Views",
      value: "—",
      description: "Views across all notes",
      icon: Eye,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Total Articles",
      value: "—",
      description: "Published articles",
      icon: BookOpen,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const quickActions = [
    {
      title: "Manage Notes",
      description: "Create, edit and manage notes.",
      href: "/admin/notes",
      icon: FileText,
    },
    {
      title: "Manage Articles",
      description: "Manage website articles.",
      href: "/admin/articles",
      icon: BookOpen,
    },
    {
      title: "Manage Users",
      description: "View and manage users.",
      href: "/admin/users",
      icon: Users,
    },
    {
      title: "Website Settings",
      description: "Manage website configuration.",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
              <ChevronRight size={14} />
              <span className="text-slate-900">Overview</span>
            </div>
          </div>

          <button className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-600 shadow-sm transition hover:bg-slate-100">
            <Bell size={19} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
          </button>
        </div>

        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-7 text-white shadow-xl sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100">
              <ShieldCheck size={14} />
              Administrator Panel
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome to Admin Dashboard!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Manage your website, publish educational notes, control articles
              and monitor platform activity from one place.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/admin/notes"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
              >
                <LayoutDashboard size={17} />
                Go to Dashboard
                <ArrowUpRight size={16} />
              </Link>

              <Link
                href="/admin/notes/create"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Plus size={17} />
                Create New Note
              </Link>
              <GenrateQnaButton />
            </div>
          </div>

          {/* Decorative background */}
          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-36 right-32 h-80 w-80 rounded-full border-[45px] border-white/5" />

          <div className="absolute right-12 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="flex h-40 w-40 items-center justify-center rounded-3xl border border-white/15 bg-white/10 backdrop-blur-md">
              <LayoutDashboard size={76} strokeWidth={1.2} className="text-white/90" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Website Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your platform statistics at a glance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${item.color}`}>
                      <Icon size={22} />
                    </div>
                    <ArrowUpRight size={18} className="text-slate-400" />
                  </div>

                  <h3 className="mt-5 text-sm font-medium text-slate-500">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {item.value}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Access frequently used admin features.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;

              return (
                <Link
                  href={action.href}
                  key={index}
                  className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
                >
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {action.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={18}
                    className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                  />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {/* Admin Tips */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Admin Control Center
                </h3>
                <p className="text-xs text-slate-500">
                  Keep your platform organised.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {[
                "Keep your notes and articles updated.",
                "Review user-submitted content regularly.",
                "Check uploaded images before publishing.",
                "Monitor website activity and engagement.",
              ].map((tip, index) => (
                <div key={index} className="flex items-start gap-3 text-sm text-slate-600">
                  <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-500" />
                  {tip}
                </div>
              ))}
            </div>
          </div>

          {/* Account Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">
              Admin Information
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Your administration workspace.
            </p>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm text-slate-500">Account Type</span>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Administrator
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm text-slate-500">Access Level</span>
                <span className="text-sm font-semibold text-slate-800">
                  Full Access
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Workspace Status</span>
                <span className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Admin Panel. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <CalendarDays size={13} />
            Manage your platform efficiently.
          </p>
        </div>

      </div>
    </div>
  );
};

export default Page;
