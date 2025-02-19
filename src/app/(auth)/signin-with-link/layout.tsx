import { Suspense } from "react";

export default function SignInWithLinkLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return <Suspense fallback={<div>Loading...</div>}>{children}</Suspense>;
}
