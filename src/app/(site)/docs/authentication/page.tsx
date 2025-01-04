import { Alert, AlertDescription } from "@/components/ui/alert";
import CodeBlock from "../_components/codeBlock";
import { siteConfig } from "@/config/site";

const authExample = `const response = await fetch('https://api.${siteConfig.domain}/v1/verify', {
  method: 'POST',
  headers: {
    'x-api-key': 'mk_your_api_key_here',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'user@example.com'
  })
});`;

export default function AuthenticationPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">Authentication</h1>
				<p className="text-gray-600">
					Learn how to authenticate your requests to the {siteConfig.name} API.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">API Key Authentication</h2>
				<p className="text-gray-600">
					All requests to the {siteConfig.name} API must include your API key in
					the
					<code className="px-1 py-0.5 bg-gray-100 rounded">
						x-api-key
					</code>{" "}
					header.
				</p>
				<Alert>
					<AlertDescription>
						Keep your API keys secure and never share them in publicly
						accessible areas such as GitHub or client-side code.
					</AlertDescription>
				</Alert>
				<CodeBlock code={authExample} language="javascript" />
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">API Key Best Practices</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>Store API keys securely in environment variables</li>
					<li>Never commit API keys to version control</li>
					<li>Rotate API keys periodically for enhanced security</li>
					<li>Use different API keys for development and production</li>
				</ul>
			</div>
		</div>
	);
}
