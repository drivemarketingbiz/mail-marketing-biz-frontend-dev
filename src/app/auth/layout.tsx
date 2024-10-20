import React from "react";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
	return (
		<div className="h-screen w-full bg-white text-black flex items-start lg:flex-row flex-col">
			<div className="h-full lg:w-1/3 w-full flex items-center flex-col justify-center p-4">
				<div className="flex items-start justify-center flex-col gap-8 w-full max-w-md md:px-6 flex-grow h-full">
					{children}
				</div>
				<p className="text-sm text-gray-500 text-center mt-auto pb-10">
					By signing up, you agree to our{" "}
					<a href="#" className="text-blue-500 font-semibold">
						Terms of Service
					</a>{" "}
					and{" "}
					<a href="#" className="text-blue-500 font-semibold">
						Privacy Policy
					</a>
				</p>
			</div>
			<div className="h-full w-full lg:w-2/3 items-center justify-center relative p-6 lg:p-10 md:flex hidden bg-gradient-to-br from-blue-500 to-blue-600 text-white text-center">
				<div className="w-full flex flex-col items-center justify-center gap-10">
					<h1 className="lg:text-5xl text-4xl font-bold">
						Employee Engagement Platform
					</h1>
					<h4 className="text-3xl font-medium leading-snug">
						Engage deeply with team insights. <br /> Drive actionable
						improvements.
					</h4>
					<div className="max-w-3xl w-full h-[420px] lg:h-[520px] rounded-lg bg-[conic-gradient(at_right,_var(--tw-gradient-stops))] from-blue-900 via-violet-200 to-blue-500 relative overflow-hidden"></div>
				</div>
			</div>
		</div>
	);
};

export default AuthLayout;
