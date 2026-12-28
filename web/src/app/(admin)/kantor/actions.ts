"use server";

import { runHrAction } from "@/lib/server/admin/action";
import {
  addHolidays,
  removeHoliday,
  saveLogo,
  saveProfile,
  saveSchedule,
  saveTheme,
} from "@/lib/server/admin/company";
import { readId } from "@/lib/server/admin/id";
import { saveOffice } from "@/lib/server/admin/offices";
import {
  deleteRegulation,
  saveRegulation,
} from "@/lib/server/admin/regulations";

export async function saveOfficeAction(id: number | null, form: FormData) {
  return runHrAction(async (user) => {
    const officeId = await saveOffice(
      user,
      id === null ? null : readId(id),
      form,
    );
    return { officeId };
  });
}

export async function saveProfileAction(form: FormData) {
  return runHrAction((user) => saveProfile(user, form));
}

/** Tanpa file berarti logonya dihapus. */
export async function saveLogoAction(form: FormData) {
  return runHrAction((user) => saveLogo(user, form.get("logo")));
}

export async function saveThemeAction(form: FormData) {
  return runHrAction((user) => saveTheme(user, form));
}

export async function saveScheduleAction(form: FormData) {
  return runHrAction((user) => saveSchedule(user, form));
}

export async function addHolidaysAction(form: FormData) {
  return runHrAction((user) => addHolidays(user, form));
}

export async function removeHolidayAction(date: string) {
  return runHrAction((user) => removeHoliday(user, date));
}

export async function saveRegulationAction(id: number | null, form: FormData) {
  return runHrAction(async (user) => ({
    regulationId: await saveRegulation(
      user,
      id === null ? null : readId(id),
      form,
    ),
  }));
}

export async function deleteRegulationAction(id: number) {
  return runHrAction((user) => deleteRegulation(user, readId(id)));
}
