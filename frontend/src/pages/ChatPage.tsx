import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/utils/api";
import { ChatSession, Message } from "@/types";
import { Plus, Send, Loader2, Trash2, MessageSquare, Database } from "lucide-react";
import SQLBlock from "@/components/query/SQLBlock";
import ReactMarkdown from "react-markdown";
import { cn } from "@/utils/cn";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";

export default function ChatPage() {
  const qc = useQueryClient();
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: sessions = [] } = useQuery<ChatSession[]>({
    queryKey: ["sessions"],
    queryFn: () => api.get("/chat/sessions").then(r => r.data),
  });

  const { data: messages = [], isLoading: msgLoading } = useQuery<Message[]>({
    queryKey: ["messages", activeId],
    queryFn: () => api.get(`/chat/sessions/${activeId}/messages`).then(r => r.data),
    enabled: !!activeId,
  });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const createSession = useMutation({
    mutationFn: () => api.post<ChatSession>("/chat/sessions", { title: "New Conversation" }).then(r => r.data),
    onSuccess: (s) => { qc.invalidateQueries({ queryKey: ["sessions"] }); setActiveId(s.id); },
  });

  const deleteSession = useMutation({
    mutationFn: (id: number) => api.delete(`/chat/sessions/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sessions"] }); setActiveId(null); toast.success("Conversation deleted"); },
  });

  const sendMsg = useMutation({
    mutationFn: (msg: string) => api.post<Message>("/chat/send", { message: msg, session_id: activeId }).then(r => r.data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["messages", activeId] }); qc.invalidateQueries({ queryKey: ["sessions"] }); },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeId || sendMsg.isPending) return;
    const msg = input.trim(); setInput("");
    sendMsg.mutate(msg);
  };

  return (
    <div className="flex h-full">
      {/* Session sidebar */}
      <div className="w-64 border-r border-slate-800 flex flex-col bg-slate-900/50">
        <div className="p-3 border-b border-slate-800">
          <button onClick={() => createSession.mutate()} disabled={createSession.isPending}
            className="btn-primary w-full justify-center text-sm py-2">
            <Plus className="w-4 h-4" /> New chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.length === 0 && (
            <p className="text-xs text-slate-600 text-center mt-6">No conversations yet</p>
          )}
          {sessions.map(s => (
            <div key={s.id}
              onClick={() => setActiveId(s.id)}
              className={cn("group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors",
                activeId === s.id ? "bg-blue-600/20 text-blue-300" : "hover:bg-slate-800 text-slate-400 hover:text-slate-200")}>
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs flex-1 truncate">{s.title}</span>
              <button onClick={e => { e.stopPropagation(); deleteSession.mutate(s.id); }}
                className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition-all">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {!activeId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center">
              <Database className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Start a conversation</h2>
              <p className="text-sm text-slate-400 mt-1">Create a new chat or select one from the sidebar</p>
            </div>
            <button onClick={() => createSession.mutate()} className="btn-primary">
              <Plus className="w-4 h-4" /> New conversation
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {msgLoading && <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-blue-500" /></div>}
              {messages.map(msg => (
                <div key={msg.id} className={cn("flex gap-3 animate-fade-in", msg.role === "user" ? "justify-end" : "justify-start")}>
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Database className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className={cn("max-w-2xl space-y-2", msg.role === "user" ? "items-end" : "items-start")}>
                    <div className={cn("px-4 py-2.5 rounded-2xl text-sm",
                      msg.role === "user"
                        ? "bg-blue-600 text-white rounded-br-sm"
                        : "bg-slate-800 text-slate-200 rounded-bl-sm")}>
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                    {msg.sql_query && <SQLBlock sql={msg.sql_query} />}
                    <span className="text-xs text-slate-600">
                      {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))}
              {sendMsg.isPending && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                  </div>
                  <div className="px-4 py-3 rounded-2xl bg-slate-800 rounded-bl-sm">
                    <div className="flex gap-1">
                      {[0,1,2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"
                          style={{ animationDelay: `${i*0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="border-t border-slate-800 p-3 flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)}
                className="input flex-1 text-sm" placeholder="Ask about your data..." />
              <button type="submit" disabled={!input.trim() || sendMsg.isPending} className="btn-primary px-4">
                {sendMsg.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
