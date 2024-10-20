"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";

const ForgotPassword = () => {
	const [email, setEmail] = useState("");

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		console.log(email);
	};

	return (
		<>
			<h2 className="text-2xl font-bold">Forgot your password?</h2>
			<p className="text-sm text-gray-500">
				Enter your email address and we&apos;ll send you a link to reset your
				password.
			</p>

			<form
				className="flex flex-col items-start gap-6 w-full"
				onSubmit={handleSubmit}
			>
				<Input
					placeholder="Your email"
					name="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					required
				/>

				<div className="w-full flex flex-col items-center justify-center gap-4">
					<button
						type="submit"
						className="w-full p-2 bg-black text-white rounded-md hover:bg-black/90 focus:outline-none bg-gradient-to-br from-blue-500 to-blue-600"
					>
						Send Reset Link
					</button>
				</div>
			</form>

			<div className="flex items-center justify-center w-full">
				<p className="text-sm text-gray-500">
					Remember your password?{" "}
					<a href="/auth/login" className="text-blue-500 font-semibold">
						Log in
					</a>
				</p>
			</div>
		</>
	);
};

export default ForgotPassword;
