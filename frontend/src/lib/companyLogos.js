/**
 * Logos drawn for a white background, kept in public/Logo/companies. These win
 * over the CMS logo: Polish Station's upload there is made for black. Remove an
 * entry to go back to the CMS. Shared with scripts/prerender.mjs.
 */
import { orgKey } from "./orgName.js";

const ON_WHITE = {
  "team sudda": "/Logo/companies/team-sudda.png",
  "polish station": "/Logo/companies/polish-station.png",
  "icta information and communication technology agency of sri lanka": "/Logo/companies/icta.png",
};

/** The logo to show for a company: ours if there is one, else the CMS upload. */
export const companyLogo = (name, cmsLogo) => ON_WHITE[orgKey(name)] ?? (cmsLogo || undefined);
