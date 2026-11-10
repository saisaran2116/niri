import type { Metadata } from "next";
import { AccountEntry } from "../../components/account-entry";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return <AccountEntry mode="login" />;
}
