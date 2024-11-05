"use client";

import { Checkout } from "@/components/checkout";
import { useApiQuery } from "@/hooks/useApi";
import { Response } from "@/interfaces/response";
import { User } from "@/lib/getCurrentUser";

export default function Page() {
	const { data: userData, isFetching: fetchingUser } = useApiQuery<
		Response<User>
	>(["user"], "/users/me");

	if (!userData || fetchingUser) return <div>Loading...</div>;

	return <Checkout user={userData.data} />;
}
