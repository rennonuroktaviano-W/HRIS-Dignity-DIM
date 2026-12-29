"use server";

import { runHrAction } from "@/lib/server/admin/action";
import {
  deleteCoordination,
  saveCoordination,
} from "@/lib/server/admin/coordinations";
import { readId } from "@/lib/server/admin/id";
import {
  deleteDepartment,
  deleteDivision,
  deletePosition,
  saveDepartment,
  saveDivision,
  savePlacement,
  savePosition,
} from "@/lib/server/admin/structure";

const newOrId = (id: number | null) => (id === null ? null : readId(id));

export async function saveDepartmentAction(id: number | null, form: FormData) {
  return runHrAction((user) => saveDepartment(user, newOrId(id), form));
}

export async function deleteDepartmentAction(id: number) {
  return runHrAction((user) => deleteDepartment(user, readId(id)));
}

export async function saveDivisionAction(id: number | null, form: FormData) {
  return runHrAction((user) => saveDivision(user, newOrId(id), form));
}

export async function deleteDivisionAction(id: number) {
  return runHrAction((user) => deleteDivision(user, readId(id)));
}

export async function savePositionAction(
  id: number | null,
  name: string,
  level: number,
) {
  return runHrAction((user) => savePosition(user, newOrId(id), name, level));
}

export async function deletePositionAction(id: number) {
  return runHrAction((user) => deletePosition(user, readId(id)));
}

export async function savePlacementAction(id: number, form: FormData) {
  return runHrAction((user) => savePlacement(user, readId(id), form));
}

export async function saveCoordinationAction(form: FormData) {
  return runHrAction((user) => saveCoordination(user, form));
}

export async function deleteCoordinationAction(id: number) {
  return runHrAction((user) => deleteCoordination(user, readId(id)));
}
