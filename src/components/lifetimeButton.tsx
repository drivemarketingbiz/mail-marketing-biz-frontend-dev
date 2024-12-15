"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export const LifetimeButton = ({ priceId }: { priceId: string }) => {
	const router = useRouter();

	const handleCheckout = () => {
		router.push(`/checkout?priceId=${priceId}&lifetime=true`);
	};

	return <Button onClick={handleCheckout}>Get Lifetime Access</Button>;
};
