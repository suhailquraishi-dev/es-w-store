/* Sets window.esEmail (the reader's hashed email) on ranker pages from the same sources as
   the article page: stored newsletter / GrowthCode HEM, the SSO user, the newsletter and
   Athena lookups, newsletter UTMs, else GrowthCode's gc_hem from the dataLayer.
   Renders inside <UserProvider> so an SSO sign-in counts too. onResolved reports where the
   HEM came from (the page fires <Prefix>RankerHemResolved with hem_source). */

import { usePopulateHashedEmail, type HemSource } from "../../utilities/hashed-email";

export default function PopulateHem({ slug, onResolved }: { slug: string; onResolved?: (source: HemSource) => void }) {
  usePopulateHashedEmail(slug, undefined, onResolved);
  return null;
}
