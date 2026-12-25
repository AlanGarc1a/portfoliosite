import { SUPPORT_EMAIL } from "@/data/site";

/** The address as text that one click selects, for anyone without a mail program. */
const SupportEmail = () => (
  <p className="select-all w-fit max-w-full break-all bg-white border border-light-blue rounded-md px-4 py-3 text-navy font-semibold">
    {SUPPORT_EMAIL}
  </p>
);

export default SupportEmail;
