"use client";

import { useState } from "react";
import GoogleIcon from "@/components/icons/google";
import LinkedinIcon from "@/components/icons/linkedin";
import { Input } from "@/components/ui/input";

interface FormValues {
	email: string;
	password: string;
}

const Login = () => {
	const [formValues, setFormValues] = useState<FormValues>({
		email: "",
		password: "",
	});

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
	};

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		console.log(formValues);
	};

	return (
		<>
			<h2 className="text-2xl font-bold">Log in to your account</h2>

			<div className="flex items-center justify-start gap-4">
				<button className="w-full px-4 py-2 bg-white text-black rounded-md border border-gray-300 focus:outline-none hover:bg-gray-100 flex items-center justify-center gap-2">
					<GoogleIcon />
					Google
				</button>
				<button className="w-full px-4 py-2 bg-white text-black rounded-md border border-gray-300 focus:outline-none hover:bg-gray-100 flex items-center justify-center gap-2">
					<LinkedinIcon />
					Linkedin
				</button>
			</div>

			<p className="text-sm font-semibold text-gray-500">OR</p>

			<form
				className="flex flex-col items-start gap-6 w-full"
				onSubmit={handleSubmit}
			>
				<Input
					placeholder="Your email"
					name="email"
					value={formValues.email}
					onChange={handleInputChange}
					required
				/>
				<Input
					placeholder="Your password"
					name="password"
					type="password"
					value={formValues.password}
					onChange={handleInputChange}
					required
				/>

				<div className="w-full flex flex-col items-center justify-center gap-4">
					<button
						type="submit"
						className="w-full p-2 bg-black text-white rounded-md hover:bg-black/90 focus:outline-none bg-gradient-to-br from-blue-500 to-blue-600"
					>
						Log In
					</button>
				</div>
			</form>

			<div className="flex items-center justify-between w-full">
				<a
					href="/auth/forgot-password"
					className="text-blue-500 font-semibold text-sm"
				>
					Forgot password?
				</a>
				<p className="text-sm text-gray-500">
					Don&apos;t have an account?{" "}
					<a href="/auth/register" className="text-blue-500 font-semibold">
						Sign up
					</a>
				</p>
			</div>
		</>
	);
};

export default Login;
