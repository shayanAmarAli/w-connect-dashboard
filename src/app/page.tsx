import { redirect } from "next/navigation";

// No login yet: open the advocate dashboard.
export default function Home() {
  redirect("/advocate");
}
