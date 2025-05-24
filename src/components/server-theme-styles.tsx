import { getUserPreferencesServer } from "@/lib/get-user-preferences-server";
import { ColorTokens } from "@/hooks/use-theme-preferences";

function generateThemeCSS(colorTokens: ColorTokens): string {
	let cssRules = ":root {\n";
	Object.entries(colorTokens).forEach(([cssVar, hslValue]) => {
		cssRules += `  ${cssVar}: ${hslValue} !important;\n`;
	});
	cssRules += "}";
	return cssRules;
}

export default async function ServerThemeStyles() {
	const preferences = await getUserPreferencesServer();

	if (!preferences?.themePreferences?.colorTokens) {
		return null;
	}

	const cssContent = generateThemeCSS(preferences.themePreferences.colorTokens);

	return (
		<style
			id="ssr-theme-styles"
			dangerouslySetInnerHTML={{ __html: cssContent }}
		/>
	);
}
