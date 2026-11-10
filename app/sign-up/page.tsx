import type { Metadata } from "next";
import { AccountEntry } from "../../components/account-entry";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return <AccountEntry mode="signup" />;
}
