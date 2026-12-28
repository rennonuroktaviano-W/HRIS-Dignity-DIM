export type OrgPerson = {
  id: number;
  name: string;
  picture: string | null;
  position: string;
  divisionId: number | null;
  departmentId: number | null;
  /** 1 untuk CEO, 2 untuk Direktur, kosong kalau bukan BOD. */
  boardLevel: number | null;
  managerId: number | null;
};

export type OrgDepartment = {
  id: number;
  name: string;
  divisionId: number | null;
};

export type OrgDivision = {
  id: number;
  name: string;
  headId: number | null;
};

export type OrgPosition = {
  id: number;
  name: string;
  boardLevel: number | null;
  employees: number;
};

export type OrgData = {
  people: OrgPerson[];
  departments: OrgDepartment[];
  divisions: OrgDivision[];
  positions: OrgPosition[];
};
