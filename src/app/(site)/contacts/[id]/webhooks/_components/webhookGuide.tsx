import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function WebhookGuide() {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Integration Guide</CardTitle>
				<CardDescription>
					Learn how to integrate webhooks with your application
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Tabs defaultValue="payload">
					<TabsList className="grid w-full grid-cols-3">
						<TabsTrigger value="payload">Payload</TabsTrigger>
						<TabsTrigger value="security">Security</TabsTrigger>
						<TabsTrigger value="code">Code</TabsTrigger>
					</TabsList>
					<TabsContent value="payload" className="space-y-4">
						<div className="space-y-2">
							<h3 className="text-sm font-medium">Webhook Payload Format</h3>
							<pre className="rounded-md bg-muted p-4 overflow-x-auto">
								<code>{`{
  "email": "required@example.com",
  "name": "optional",
  "phone": "optional",
  "customField1": "optional"
}`}</code>
							</pre>
						</div>
					</TabsContent>
					<TabsContent value="security" className="space-y-4">
						<div className="space-y-2">
							<h3 className="text-sm font-medium">Verifying Webhooks</h3>
							<p className="text-sm text-muted-foreground">
								We sign all webhook requests with a SHA-256 HMAC using your
								secret key. The signature is included in the X-Webhook-Signature
								header.
							</p>
						</div>
					</TabsContent>
					<TabsContent value="code" className="space-y-4">
						<div className="space-y-2">
							<h3 className="text-sm font-medium">Example Implementation</h3>
							<pre className="rounded-md bg-muted p-4 overflow-x-auto">
								<code>{`const crypto = require('crypto');

function verifyWebhookSignature(
  payload,
  signature,
  secretKey
) {
  const hmac = crypto
    .createHmac('sha256', secretKey)
    .update(JSON.stringify(payload))
    .digest('hex');
    
  return hmac === signature;
}`}</code>
							</pre>
						</div>
					</TabsContent>
				</Tabs>
			</CardContent>
		</Card>
	);
}
