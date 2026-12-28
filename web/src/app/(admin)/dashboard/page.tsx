import type { Metadata } from "next";
import { LatestAnnouncement } from "@/components/dashboard/latest-announcement";
import { TodayCard } from "@/components/dashboard/today-card";
import { TodoList } from "@/components/dashboard/todo-list";
import { WeekChart } from "@/components/dashboard/week-chart";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons } from "@/components/ui/styles";
import { dashboard } from "@/lib/server/admin/dashboard";
import { findEmployee } from "@/lib/server/admin/employees";
import { requireHr } from "@/lib/server/admin/session";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Dashboard" };

function greeting(hour: number) {
  if (hour < 11) return "Pagi";
  if (hour < 15) return "Siang";
  return hour < 18 ? "Sore" : "Malam";
}

export default async function DashboardPage() {
  const user = await requireHr();
  const [data, employee] = await Promise.all([
    dashboard(user),
    findEmployee(user, user.employeeId),
  ]);
  const { now, today, day, pending, week, announcement } = data;
  const firstName = employee?.name.trim().split(/\s+/)[0] ?? "HR";
  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`${greeting(Number(now.slice(11, 13)))}, ${firstName}. ${longDate(today, true)}`}
      >
        <Link href="/pengumuman/tulis" className={buttons.soft}>
          <Icon name="megaphone" size={20} />
          Tulis pengumuman
        </Link>
        <Link href="/karyawan/tambah" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Tambah karyawan
        </Link>
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <TodayCard {...day} />
        <TodoList pending={pending} />
        <WeekChart days={week} employees={day.everyone.length} />
        <LatestAnnouncement announcement={announcement} />
      </div>
    </>
  );
}
