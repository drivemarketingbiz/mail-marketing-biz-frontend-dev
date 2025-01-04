import { Alert, AlertDescription } from "@/components/ui/alert";
import { siteConfig } from "@/config/site";

export default function APIKeysPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-8">
			<div className="space-y-4">
				<h1 className="text-4xl font-bold">API Keys</h1>
				<p className="text-gray-600">
					Learn how to manage your {siteConfig.name} API keys.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Getting Your API Key</h2>
				<p className="text-gray-600">
					You can obtain your API key from the {siteConfig.name} dashboard under
					Settings → API Keys. Each API key has full access to your account's
					resources.
				</p>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">API Key Types</h2>
				<div className="space-y-2 text-gray-600">
					<p>
						<strong>Production Keys:</strong> Use these for your live
						environment.
					</p>
					<p>
						<strong>Test Keys:</strong> Use these for development and testing.
						Test keys are prefixed with "mk_test_".
					</p>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-2xl font-semibold">Key Management</h2>
				<ul className="list-disc list-inside space-y-2 text-gray-600">
					<li>
						Create multiple API keys for different applications or services
					</li>
					<li>Monitor API key usage in your dashboard</li>
					<li>Revoke compromised keys immediately</li>
					<li>Implement key rotation policies</li>
				</ul>
			</div>

			<Alert>
				<AlertDescription>
					Never share your API keys or store them in public repositories. If a
					key is compromised, revoke it immediately and generate a new one.
				</AlertDescription>
			</Alert>
		</div>
	);
}
