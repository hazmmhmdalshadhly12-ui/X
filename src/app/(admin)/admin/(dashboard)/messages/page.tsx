import { getAdminMessages } from "@/lib/data/site-data";
import { MessagesManager } from "@/components/admin/messages-manager";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await getAdminMessages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-espresso">رسائل العملاء</h1>
        <p className="mt-1 text-sm text-ink/55">
          الرسائل الواردة من نموذج «تواصل معنا» ({messages.length}).
        </p>
      </div>
      <MessagesManager messages={messages} />
    </div>
  );
}
