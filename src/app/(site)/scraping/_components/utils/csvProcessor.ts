export async function extractUrlsFromCsv(file: File): Promise<string[]> {
   return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
         try {
            const text = event.target?.result as string;
            const lines = text.split("\n");
            const headers = lines[0].toLowerCase().split(",");
            const urlColumnIndex = headers.findIndex(
               (header) => header.trim() === "linkedin_url" || header.trim() === "url"
            );

            if (urlColumnIndex === -1) {
               throw new Error("CSV file must contain a 'linkedin_url' or 'url' column");
            }

            const urls = lines
               .slice(1)
               .map((line) => line.split(",")[urlColumnIndex]?.trim())
               .filter((url) => url && url.length > 0);

            resolve(urls);
         } catch (error) {
            reject(error);
         }
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
   });
} 