import { redirect } from "next/navigation";

// The volunteer landing page lives at /volunteer/register (where all existing links point).
export default function page() {
  redirect("/volunteer/register");
}
