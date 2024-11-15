import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import CodeBlock from "./_components/codeBlock";

const authenticationExample = `const headers = {
  'x-api-key': 'mk_your_api_key_here',
  'Content-Type': 'application/json'
};`;

export default function DocsPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Introduction</h1>
				<p className="text-gray-600">
					Welcome to the MooseMail API documentation. Our API enables you to
					programmatically access our email verification and data scraping
					services.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Base URL</h2>
				<CodeBlock
					code="https://api.moosemail.com/v1"
					language="bash"
					showLineNumbers={false}
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Authentication</h2>
				<p className="text-gray-600">
					All API requests require authentication using an API key. You can
					obtain an API key from your dashboard.
				</p>
				<Alert>
					<AlertDescription>
						Keep your API keys secure and never share them in publicly
						accessible areas such as GitHub or client-side code.
					</AlertDescription>
				</Alert>
				<CodeBlock code={authenticationExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Response Format</h2>
				<p className="text-gray-600">All responses follow a standard format:</p>
				<CodeBlock
					code={`{
  "success": boolean,
  "data": T | null,
  "error": {
    "code": string,
    "message": string
  } | null
}`}
					language="typescript"
				/>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Rate Limits</h2>
				<div className="flex items-center gap-2">
					<Badge>Free</Badge>
					<span className="text-gray-600">100 requests/hour</span>
				</div>
				<div className="flex items-center gap-2">
					<Badge variant="secondary">Pro</Badge>
					<span className="text-gray-600">1,000 requests/hour</span>
				</div>
				<div className="flex items-center gap-2">
					<Badge>Enterprise</Badge>
					<span className="text-gray-600">Custom limits</span>
				</div>
			</div>
		</div>
	);
}
