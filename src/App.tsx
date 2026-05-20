import React, { useState, useEffect } from "react";
import { ShieldAlert, Heart, ClipboardList, UserSquare2, Home, MessageSquare, ShieldAlert as WarningIcon, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import LandingPage from "./components/LandingPage";
import ReportForm from "./components/ReportForm";
import SupportChat from "./components/SupportChat";
import AdminPanel from "./components/AdminPanel";
import PanicButton from "./components/PanicButton";
import Footer from "./components/Footer";

export default function App() {
  const [activeTab, setActiveTab] = useState<"landing" | "report" | "chat" | "admin">("landing");
  const [currentTime, setCurrentTime] = useState("");

  // Update real-time clock indicator in UTC as requested
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString().replace("GMT", "UTC"));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#05070a] text-[#e0e2e6] flex flex-col justify-between selection:bg-blue-500 selection:text-black">
      
      {/* GLOBAL BACKGROUND METADATA */}
      <div className="absolute top-0 left-0 w-full h-[600px] bg-gradient-to-b from-blue-900/5 to-transparent pointer-events-none -z-10" />

      {/* TOP NAVIGATION HEADER */}
      <header className="sticky top-0 z-30 border-b border-gray-800 bg-[#05070a]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
          
          {/* Platform Identity */}
          <div 
            onClick={() => setActiveTab("landing")}
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="flex h-10 w-10 items-center justify-center bg-blue-600 rounded-xl shadow shadow-blue-950/50 group-hover:bg-blue-500 transition-all">
              <span className="font-bold text-white text-base">A</span>
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-extrabold text-sm text-white tracking-wider">ABS SUPPORT</span>
              <span className="font-mono text-[9px] text-blue-400 tracking-widest leading-none">ANTI-BULLYING SQUAD</span>
            </div>
          </div>

          {/* Center navigation tabs */}
          <nav className="hidden md:flex items-center space-x-2">
            <button
              onClick={() => setActiveTab("landing")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 font-sans font-medium text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === "landing" 
                  ? "text-blue-400 border-b-2 border-blue-500 pb-1" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Launch Deck</span>
            </button>
            <button
              onClick={() => setActiveTab("report")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 font-sans font-medium text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === "report" 
                  ? "text-blue-400 border-b-2 border-blue-500 pb-1" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              <span>File Report</span>
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex items-center space-x-1.5 px-3 py-1.5 font-sans font-medium text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === "chat" 
                  ? "text-blue-400 border-b-2 border-blue-500 pb-1" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>AI Support Bot</span>
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex items-center space-x-1.5 px-4 py-1.5 bg-blue-950/40 text-blue-405 border border-blue-900/30 rounded-full hover:bg-blue-900/20 transition-all text-xs uppercase font-semibold tracking-wider cursor-pointer ${
                activeTab === "admin" ? "bg-blue-600 hover:bg-blue-500 text-white border-blue-500/50 shadow-md shadow-blue-950/20" : ""
              }`}
            >
              <UserSquare2 className="h-3.5 w-3.5 inline mr-1" />
              <span>Counsellor Desk</span>
            </button>
          </nav>

          {/* Right side status telemetry clock */}
          <div className="flex items-center space-x-4">
            <div className="hidden lg:flex items-center space-x-2 text-[10px] text-gray-500 font-mono">
              <Globe className="h-3.5 w-3.5 text-blue-900/70" />
              <span className="uppercase">{currentTime || "UTC Clock Active"}</span>
            </div>
            
            {/* Quick Mobile trigger action */}
            <div className="md:hidden flex items-center space-x-2">
              <button
                onClick={() => setActiveTab(activeTab === "admin" ? "landing" : "admin")}
                className="px-3.5 py-1.5 bg-blue-900/20 border border-blue-800/40 text-[10px] text-blue-400 rounded-full uppercase font-medium tracking-wider cursor-pointer"
              >
                {activeTab === "admin" ? "Exit Staff" : "Staff Panel"}
              </button>
            </div>
          </div>

        </div>

        {/* Mobile quick scroll category nav */}
        <div className="md:hidden border-t border-gray-850 bg-[#05070a] py-2.5 px-6 flex items-center justify-between text-[11px] font-mono text-gray-500">
          <button 
            onClick={() => setActiveTab("landing")}
            className={`cursor-pointer ${activeTab === "landing" ? "text-blue-400 font-bold border-b border-blue-500" : ""}`}
          >
            LANDING
          </button>
          <button 
            onClick={() => setActiveTab("report")}
            className={`cursor-pointer ${activeTab === "report" ? "text-blue-400 font-bold border-b border-blue-500" : ""}`}
          >
            REPORT
          </button>
          <button 
            onClick={() => setActiveTab("chat")}
            className={`cursor-pointer ${activeTab === "chat" ? "text-blue-400 font-bold border-b border-blue-500" : ""}`}
          >
            CHAT BOT
          </button>
        </div>
      </header>

      {/* DETAILED SERVICE CONTENT ZONE */}
      <main className="flex-1 w-full bg-[#05070a]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 md:py-10">
          <AnimatePresence mode="wait">
            
            {activeTab === "landing" && (
              <motion.div
                key="landing-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <LandingPage onNavigate={(tab) => setActiveTab(tab)} />
              </motion.div>
            )}

            {activeTab === "report" && (
              <motion.div
                key="report-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <ReportForm />
              </motion.div>
            )}

            {activeTab === "chat" && (
              <motion.div
                key="chat-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <SupportChat />
              </motion.div>
            )}

            {activeTab === "admin" && (
              <motion.div
                key="admin-view"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <AdminPanel />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* FLOATING ACTION PANIC AND FOOTER MARGINS */}
      <PanicButton />
      <Footer />

    </div>
  );
}
