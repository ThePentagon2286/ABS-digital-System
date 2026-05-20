import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, AlertTriangle, ShieldCheck, HeartHandshake, Phone, ArrowLeftRight, ArrowRight, Activity, LifeBuoy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage } from "../types";

export default function SupportChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-init",
      sender: "bot",
      text: "Hello. I am the ABS Supportive Assistant. This is a private, safe space. Please share what you are experiencing. I am here to listen and help you find supportive steps.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [safetyAlertTriggered, setSafetyAlertTriggered] = useState(false);
  const [suggestedCopingBullets, setSuggestedCopingBullets] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsgText = input.trim();
    setInput("");
    setLoading(true);

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages.concat(userMessage),
          currentMessage: userMsgText
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Internal Server Response Error");
      }

      const botMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: "bot",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isFlagged: data.riskFlagged
      };

      setMessages((prev) => [...prev, botMessage]);

      if (data.riskFlagged) {
        setSafetyAlertTriggered(true);
        if (data.suggestedCoping) {
          setSuggestedCopingBullets(data.suggestedCoping);
        }
      }
    } catch (error) {
      console.error("Chat fetch error:", error);
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: "system",
        text: "I am having temporary trouble connecting to the network, but please remember we care about you. If you need immediate counseling support, dial extension 4140 or contact our ABS counselors in Office 14B.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-4 font-sans grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
      
      {/* LEFT PANEL: Safety guidance & Distress Alerts */}
      <div className="space-y-4 lg:col-span-1">
        
        {/* Urgent Crisis recommendation (displayed immediately if flagged or triggered) */}
        <AnimatePresence>
          {safetyAlertTriggered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="border border-blue-600 bg-[#0c121d] p-5 rounded-2xl space-y-3 shadow-lg"
            >
              <div className="flex items-center space-x-2 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="h-4 w-4 text-blue-500 animate-pulse" />
                <span>URGENT COUNSEL ALERT</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed font-sans">
                Our support bot detected high-distress indicators. Your school counselors are immediately available.
              </p>
              <div className="border-t border-gray-800 pt-2.5 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-white">
                  <Phone className="h-4 w-4 text-blue-400" />
                  <span>Call Emergency Duty Office</span>
                </div>
                <div className="text-xs font-mono text-blue-400 bg-[#05070a] border border-gray-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span>Counselor Station:</span>
                  <span className="font-bold">Ext. 4140</span>
                </div>
                <div className="text-[10px] text-gray-500 font-mono">
                  Available immediately • Confidential • Free
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Regular Calm supportive counsel box */}
        <div className="border border-blue-900/15 bg-[#0c121d] p-5 rounded-2xl space-y-3 font-sans shadow-md">
          <span className="inline-flex items-center text-[10px] font-mono font-bold text-blue-400 uppercase tracking-widest bg-blue-950/20 px-2.5 py-1 rounded-full border border-blue-900/20">
            <Activity className="h-3 w-3 mr-1.5 animate-pulse" />
            <span>CONFIDENTIAL COPING LAB</span>
          </span>
          <h4 className="text-xs font-bold text-gray-100 uppercase tracking-wide">De-escalating Stress</h4>
          <p className="text-xs text-gray-400 leading-normal">
            School tension is difficult to handle, but talking is the first step toward safety. Focus on small, controllable elements:
          </p>
          <ul className="space-y-1.5 text-xs text-gray-400 list-disc list-inside font-sans">
            <li>Write raw observations in a private note</li>
            <li>Take three slow deep diaphragmatic breaths</li>
            <li>Mute the bullying targets on chat</li>
          </ul>

          {suggestedCopingBullets && (
            <div className="mt-3.5 pt-3.5 border-t border-gray-800">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block mb-1">Recommended Action:</span>
              <p className="text-xs text-gray-300 italic bg-[#05070a] p-2.5 border border-gray-800 rounded-lg leading-relaxed">
                {suggestedCopingBullets}
              </p>
            </div>
          )}
        </div>
        
        {/* Confidentiality Pledge */}
        <div className="border border-blue-900/15 bg-[#0c121d] p-5 rounded-2xl text-center text-xs text-gray-505 font-sans shadow-sm">
          <ShieldCheck className="h-6 w-6 text-blue-500 mx-auto mb-2" />
          <span className="font-bold text-gray-350 text-[11px] block tracking-wide">CONFIDENTIALITY GUARANTEE</span>
          <p className="text-[11px] leading-relaxed mt-1.5 text-gray-500">
            Your chat transcripts are client-side buffered only to support active diagnostic conversation loops. No credentials or permanent logs are written.
          </p>
        </div>

      </div>

      {/* RIGHT PANEL: Dynamic Chat Interface */}
      <div className="lg:col-span-2 border border-blue-900/15 bg-[#0c121d] p-5 flex flex-col h-[520px] rounded-2xl shadow-xl shadow-blue-950/10 relative">
        
        {/* Chat top header details */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-3.5 mb-4">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">ABS SUPPORT PANEL CHAT</span>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">CONFIDENTIAL CHAT LIVE</span>
        </div>

        {/* Messages scroll zone */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-4 font-sans text-xs scrollbar-thin scrollbar-thumb-blue-900 scrollbar-track-[#05070a]">
          {messages.map((m) => {
            if (m.sender === "system") {
              return (
                <div key={m.id} className="border border-blue-900/30 bg-blue-950/20 px-4 py-3 text-xs text-blue-300 font-mono rounded-lg space-y-1.5">
                  <div className="flex items-center font-bold uppercase tracking-wider text-[11px] space-x-1.5">
                    <LifeBuoy className="h-3.5 w-3.5 text-blue-400" />
                    <span>SYSTEM COUNSEL ADVICE</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">{m.text}</p>
                </div>
              );
            }

            const isBot = m.sender === "bot";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isBot ? "items-start" : "items-end"} space-y-1`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 text-xs select-text leading-relaxed ${
                    isBot
                      ? "bg-[#05070a] border border-gray-800 text-[#e0e2e6] rounded-2xl rounded-tl-none"
                      : "bg-blue-700 text-white rounded-2xl rounded-tr-none shadow-md shadow-blue-950/20"
                  }`}
                >
                  {m.text}
                </div>
                <div className="flex items-center space-x-1.5 text-[9px] font-mono text-gray-550 px-1">
                  <span>{isBot ? "Support Bot" : "Student"}</span>
                  <span>•</span>
                  <span>{m.timestamp}</span>
                  {m.isFlagged && (
                    <span className="text-blue-500 font-bold ml-1 uppercase">[Telemetry Flagged]</span>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex flex-col items-start space-y-1">
              <div className="max-w-[80px] bg-[#05070a] border border-gray-800 px-4 py-2 rounded-2xl rounded-tl-none text-xs text-gray-500 font-mono">
                <span className="inline-flex space-x-1">
                  <span className="animate-bounce delay-100 font-bold text-blue-400">•</span>
                  <span className="animate-bounce delay-200 font-bold text-blue-400">•</span>
                  <span className="animate-bounce delay-300 font-bold text-blue-400">•</span>
                </span>
              </div>
              <span className="text-[9px] font-mono text-gray-600 px-1">Generating guidance...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input submission bar */}
        <form onSubmit={handleSend} className="mt-4 pt-3.5 border-t border-gray-800 flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Type your message or concerns safely here..."
            className="flex-1 bg-[#05070a] border border-gray-800 px-4 py-2.5 text-xs text-[#e0e2e6] placeholder-gray-600 focus:outline-none focus:border-blue-500 rounded-full h-11 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="h-11 w-11 shrink-0 bg-blue-700 hover:bg-blue-600 disabled:bg-[#05070a] disabled:text-gray-600 transition-all flex items-center justify-center text-white font-bold rounded-full cursor-pointer shadow shadow-blue-900/10"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
