"use server";

import { invalid } from "@/lib/server/api";
import { runHrAction } from "@/lib/server/admin/action";
import { readId } from "@/lib/server/admin/id";
import { setManager } from "@/lib/server/admin/structure";

const MAX_PEOPLE = 500;

export async function setManagerAction(
  ids: number[],
  managerId: number | null,
) {
  return runHrAction((user) => {
    if (!Array.isArray(ids) || ids.length > MAX_PEOPLE) {
      throw invalid("Pilih karyawan dulu");
    }
    return setManager(
      user,
      ids.map(readId),
      managerId === null ? null : readId(managerId),
    );
  });
}
