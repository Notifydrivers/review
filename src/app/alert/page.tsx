import { redirect } from "next/navigation";

export default function AlertIndex() {
  // In production, /alert should not be accessed directly.
  // QR codes link to /alert/[unique-token]
  // Redirect to a demo token for development
  redirect("/alert/demo");
}
