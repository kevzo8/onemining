import { redirect } from "next/navigation";

// The sample observability page was replaced by the live dashboard.
export default function Observability() {
  redirect("/dashboard");
}
