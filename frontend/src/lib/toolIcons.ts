/** Dark versions of logos that are uploaded in white, so they vanish on a white tile. */
const DARK: Record<string, string> = { railway: "/Logo/tools/railway.svg" };

/** The icon to use for a tool on a white background. */
export const iconOnWhite = (name: string, icon: string) => DARK[name.trim().toLowerCase()] ?? icon;
