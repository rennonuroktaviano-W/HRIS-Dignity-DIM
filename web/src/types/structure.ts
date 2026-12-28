export type OrgPerson = {
  id: number;
  name: string;
  position: string;
  divisionId: number | null;
  managerId: number | null;
};

export type OrgDepartment = { id: number; name: string };

export type OrgDivision = {
  id: number;
  name: string;
  departmentId: number | null;
  headId: number | null;
};

export type OrgPosition = { id: number; name: string; employees: number };

export type OrgData = {
  people: OrgPerson[];
  departments: OrgDepartment[];
  divisions: OrgDivision[];
  positions: OrgPosition[];
};
