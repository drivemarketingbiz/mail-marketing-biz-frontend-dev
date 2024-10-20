"use client";

import { useState } from "react";
import GoogleIcon from "@/components/icons/google";
import LinkedinIcon from "@/components/icons/linkedin";
import { Input } from "@/components/ui/input";

interface FormValues {
	name: string;
	email: string;
	password: string;
	confirmPassword: string;
}

const Register = () => {
	const [formValues, setFormValues] = useState<FormValues>({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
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
			<h2 className="text-2xl font-bold">Start your 14-day free trial</h2>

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
					placeholder="Your name"
					name="name"
					value={formValues.name}
					onChange={handleInputChange}
					required
				/>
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
				<Input
					placeholder="Confirm password"
					name="confirmPassword"
					type="password"
					value={formValues.confirmPassword}
					onChange={handleInputChange}
					required
				/>

				<div className="w-full flex flex-col items-center justify-center gap-4">
					<button
						type="submit"
						className="w-full p-2 bg-black text-white rounded-md hover:bg-black/90 focus:outline-none bg-gradient-to-br from-blue-500 to-blue-600"
					>
						Create Account
					</button>
				</div>
			</form>

			<div className="flex items-center justify-center w-full">
				<p className="text-sm text-gray-500">
					Already have an account?{" "}
					<a href="/auth/login" className="text-blue-500 font-semibold">
						Login
					</a>
				</p>
			</div>
		</>
	);
};

export default Register;
