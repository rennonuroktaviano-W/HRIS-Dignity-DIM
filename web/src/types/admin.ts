export type ActionResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

/** Data login yang hanya ditampilkan sekali. */
export type NewLogin = {
  employeeId: number;
  companyCode: string;
  name: string;
  password: string;
};

export type Office = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  employees: number;
};

export type Option = { id: number; name: string };

export type EmployeeDetail = {
  id: number;
  name: string;
  /** Kosong kalau karyawan belum punya akun. */
  loginName: string | null;
  number: string;
  position: string;
  division: string;
  joinedOn: string | null;
  officeId: number | null;
  office: string | null;
  managerId: number | null;
  manager: string | null;
  canWorkOutside: boolean;
  isHr: boolean;
  isActive: boolean;
  companyCode: string;
};
