import VolunteerApplicationReceived from "@/components/page-features/volunteer/sewa/VolunteerApplicationReceived";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("/volunteer/application-received");

export default function page() {
  return <VolunteerApplicationReceived />;
}
