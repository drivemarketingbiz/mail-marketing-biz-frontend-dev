export function mapElementType(type: string) {
   switch (type) {
      case "text":
         return "text";
      case "email":
         return "email";
      case "multipleChoice":
         return "multipleChoice";
      case "phone":
         return "phone";
      case "calendar":
         return "calendar";
      case "address":
         return "address";
      default:
         return "text";
   }
}