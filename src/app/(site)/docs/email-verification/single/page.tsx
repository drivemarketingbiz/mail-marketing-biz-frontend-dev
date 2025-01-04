import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const verifyExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/verify/email', {
  method: 'POST',
  headers: {
    'x-api-key': 'mk_your_api_key_here',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com'
  })
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "email": "user@example.com",
//     "isValid": true,
//     "isDisposable": false,
//     "hasMxRecord": true,
//     "hasValidSyntax": true
//   }
// }`;

export default function SingleVerificationPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Single Email Verification</h1>
				<p className="text-gray-600">
					Learn how to verify individual email addresses using the{" "}
					{siteConfig.name}
					API.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`POST https://api.${siteConfig.domain}/v1/verify/email`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Request Parameters</h2>
				<div className="space-y-2">
					<p className="font-medium">Body Parameters:</p>
					<ul className="list-disc list-inside space-y-2 text-gray-600">
						<li>email (string, required): The email address to verify</li>
					</ul>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={verifyExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>email: The email address that was verified</li>
					<li>isValid: Overall validity of the email address</li>
					<li>isDisposable: Whether the email is from a disposable provider</li>
					<li>hasMxRecord: Whether the domain has valid MX records</li>
					<li>hasValidSyntax: Whether the email follows proper format</li>
				</ul>
			</div>
		</div>
	);
}
