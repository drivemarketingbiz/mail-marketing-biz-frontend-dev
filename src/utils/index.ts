export function mapElementType(type: string): "text" | "multipleChoice" | "phone" | "calendar" {
   const typeMap: Record<string, "text" | "multipleChoice" | "phone" | "calendar"> = {
      select: "multipleChoice",
      radio: "multipleChoice",
      checkbox: "multipleChoice",
      text: "text",
      email: "text",
      textarea: "text",
      phone: "phone",
      calendar: "calendar",
      multipleChoice: "multipleChoice",
   };
   return typeMap[type] || "text";
}