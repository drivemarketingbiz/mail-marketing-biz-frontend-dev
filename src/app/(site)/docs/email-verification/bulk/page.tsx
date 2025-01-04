import CodeBlock from "../../_components/codeBlock";
import { siteConfig } from "@/config/site";

const bulkVerifyExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/verify/bulk', {
  method: 'POST',
  headers: {
    'x-api-key': 'mk_your_api_key_here',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    emails: [
      'user1@example.com',
      'user2@example.com',
      'user3@example.com'
    ]
  })
});

const data = await response.json();
// {
//   "success": true,
//   "data": {
//     "jobId": "vj_123abc",
//     "totalEmails": 3,
//     "status": "processing"
//   }
// }`;

export default function BulkVerificationPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Bulk Email Verification</h1>
				<p className="text-gray-600">
					Verify multiple email addresses in a single request.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Endpoint</h2>
				<CodeBlock
					code={`POST https://api.${siteConfig.domain}/v1/verify/bulk`}
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Request Parameters</h2>
				<div className="space-y-2">
					<p className="font-medium">Body Parameters:</p>
					<ul className="list-disc list-inside space-y-2 text-gray-600">
						<li>emails (array, required): List of email addresses to verify</li>
						<li>
							webhookUrl (string, optional): URL for verification completion
							notification
						</li>
					</ul>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Example Request</h2>
				<CodeBlock code={bulkVerifyExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Fields</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>jobId: Unique identifier for the verification job</li>
					<li>totalEmails: Number of emails to be verified</li>
					<li>status: Current status of the verification job</li>
				</ul>
			</div>
		</div>
	);
}
