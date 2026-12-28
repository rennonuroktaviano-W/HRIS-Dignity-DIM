/** Alamat logo untuk web admin. Berubah saat logonya diganti. */
export const logoUrl = (path: string | null) =>
  path && `/kantor/logo?v=${encodeURIComponent(path.split("/").at(-1)!)}`;
