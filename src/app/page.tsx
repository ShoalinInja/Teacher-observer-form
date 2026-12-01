import ObservationForm from "@/components/ObservationForm";
import { parseDomains } from "@/lib/schema";

// ALLOWED_EMAIL_DOMAINS is read at build time here (the API route re-checks at runtime). Redeploy after changing it.
export default function Page() {
  return <ObservationForm allowedDomains={parseDomains(process.env.ALLOWED_EMAIL_DOMAINS)} />;
}
