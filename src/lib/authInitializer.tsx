import { AuthProvider } from "@/context/authContext";
import { getCurrentUser } from "./getCurrentUser";

export default async function AuthInitializer({
	children,
}: {
	children: React.ReactNode;
}) {
	const user = {
		id: "1",
		email: "test@test.com",
		googleId: "123",
		firstName: "John",
		lastName: "Doe",
		picture: "https://via.placeholder.com/150",
		activeSubscriptionId: null,
		lastLoginAt: "2021-01-01",
		emailVerifiedAt: "2021-01-01",
		createdAt: "2021-01-01",
		updatedAt: "2021-01-01",
	};

	return <AuthProvider initialUser={user}>{children}</AuthProvider>;
}
