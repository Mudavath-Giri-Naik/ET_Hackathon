import { ChatWindow } from "@/components/ChatWindow";

export default function ChatbotPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-white">Citizen Fraud Shield Chatbot</h1>
        <p className="mt-2 text-slate-400">
          Multilingual reassurance and next actions for suspicious situations.
        </p>
      </div>
      <ChatWindow />
    </div>
  );
}
