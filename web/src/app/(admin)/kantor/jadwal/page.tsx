import type { Metadata } from "next";
import { Holidays } from "@/components/company/holidays";
import { ScheduleForm } from "@/components/company/schedule-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { holidayYears } from "@/lib/server/admin/company";
import { requireHr } from "@/lib/server/admin/session";
import { listHolidays } from "@/lib/server/holidays";

export const metadata: Metadata = { title: "Jam kerja dan libur" };

export default async function SchedulePage() {
  const user = await requireHr();
  const years = holidayYears(user);
  const holidays = await listHolidays(
    user.companyId,
    `${years[0]}-01-01`,
    `${years[1]}-12-31`,
  );
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <FreshOnReturn>
        <ScheduleForm
          workStart={user.workStart.slice(0, 5)}
          workEnd={user.workEnd.slice(0, 5)}
          timezone={user.timezone}
        />
      </FreshOnReturn>
      <FreshOnReturn>
        <Holidays holidays={holidays} years={years} />
      </FreshOnReturn>
    </div>
  );
}
