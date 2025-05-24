import PageHeader from "@/components/pageheader";
import { ContactListsTable } from "../_components/contactListsTable";

const ContactLists = () => {
	return (
		<div className="w-full h-full flex flex-col items-start gap-4 sm:gap-6 rounded-lg">
			<PageHeader title="" backButton />

			<ContactListsTable />
		</div>
	);
};

export default ContactLists;
