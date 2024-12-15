"use client";

import { useApiRefetch } from "@/hooks/useApi";
import { User } from "@/lib/getCurrentUser";
import { initializePaddle, Paddle } from "@paddle/paddle-js";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export interface CheckoutProps {
	user?: User;
}

export function Checkout({ user }: CheckoutProps) {
	const router = useRouter();
	const searchParams = useSearchParams();

	const lifetime = searchParams.get("lifetime");

	const refetch = useApiRefetch();

	const [paddle, setPaddle] = useState<Paddle>();

	useEffect(() => {
		// Don't worry about initializing it multiple times between navigations.
		// Paddle library will be initialized as a singleton instance in a global variable.
		// Subsequent calls to `initializePaddle` will return the same instance.
		initializePaddle({
			environment: process.env.NEXT_PUBLIC_PADDLE_ENVIRONMENT as
				| "sandbox"
				| "production",
			token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN as string,
			eventCallback(event) {
				switch (event.name) {
					// Redirect to home page after checkout is closed
					case "checkout.closed":
						refetch(["subscription"]);
						refetch(["transactions"]);
						refetch(["plans"]);
						refetch(["usage"]);
						router.back();
						break;
				}
			},
		}).then((paddleInstance) => {
			if (paddleInstance) {
				setPaddle(paddleInstance);
			}
		});
	}, []);

	useEffect(() => {
		// This is passed by Paddle when the customer clicks a payment method update link.
		// The link is included in payment confirmation emails.
		// The link can also be retrieved from the Paddle API in `subscription.management_urls.update_payment_method`
		// You can also manually pass the transaction ID for the same purpose.
		let transactionId = searchParams.get("_ptxn");

		if (transactionId) {
			paddle?.Checkout.open({
				settings: {
					allowLogout: false,
				},
				transactionId,
			});
			return;
		}

		// Pass the priceId as a search parameter to the checkout page.
		let priceId = searchParams.get("priceId");

		if (priceId && user) {
			paddle?.Checkout.open({
				settings: {
					// Prevent user from changing their email
					allowLogout: false,
				},
				items: [{ priceId, quantity: 1 }],
				customer: {
					// You can pass the customer ID if you have it
					// This is the Paddle customer ID, not the user ID from your database
					id: user?.id || "",
					// You can pass the customer email if you have it
					// You can't use it if you're passing id.
					// email: user.email,
				},
				// You can pass additional data to the subscription
				customData: {
					user_id: user?.id || "",
				},
			});
			return;
		} else if (priceId && lifetime) {
			paddle?.Checkout.open({
				settings: {
					allowLogout: false,
				},
				items: [{ priceId: priceId, quantity: 1 }],
			});
			return;
		}

		// Redirect to the home page if no transactionId or priceId
		if (lifetime) {
			router.push("https://app.formberry.io/lifetime");
		} else {
			router.push("/");
		}
	}, [paddle?.Checkout, searchParams]);

	return <p>Preparing checkout...</p>;
}
