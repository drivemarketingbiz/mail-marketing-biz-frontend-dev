"use client";

import { Checkout } from "@/components/checkout";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";
import { useSearchParams } from "next/navigation";

export default function Page() {
	const searchParams = useSearchParams();
	const lifetime = searchParams.get("lifetime");

	const { data: userData, isFetching: fetchingUser } = useApiQuery<
		Response<User>
	>(["user"], "/users/me", {
		enabled: !lifetime,
	});

	if ((!userData || fetchingUser) && !lifetime) return <div>Loading...</div>;

	return <Checkout user={userData?.data} />;
}
