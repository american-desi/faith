import { redirect } from "next/navigation";

export default function HomePage() {
  // The lighthouse: every visit lands on Now. Other surfaces are reachable from there.
  redirect("/now");
}
