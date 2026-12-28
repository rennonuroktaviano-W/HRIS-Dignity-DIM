import type { ThemeName } from "@/utils/themes";

/** Mewarnai seluruh halaman dengan tema perusahaan lewat globals.css. */
export const AppTheme = ({ name }: { name: ThemeName | "menunggu" }) => (
  <span hidden data-app-theme={name} />
);
