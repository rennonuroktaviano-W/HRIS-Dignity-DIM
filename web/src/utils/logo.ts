const version = (path: string) => encodeURIComponent(path.split("/").at(-1)!);

/** Alamat logo untuk web admin. Berubah saat logonya diganti. */
export const logoUrl = (path: string | null) =>
  path && `/kantor/logo?v=${version(path)}`;

/** Alamat logo klien di panel pemilik. */
export const clientLogoUrl = (id: number, path: string | null) =>
  path && `/pemilik/klien/${id}/logo?v=${version(path)}`;
