import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/site";
type Props={message:string;label?:string;className?:string};
export function WhatsAppLink({message,label="Enquire on WhatsApp",className="button button-dark"}:Props){return <a className={className} href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>{label}</a>;}