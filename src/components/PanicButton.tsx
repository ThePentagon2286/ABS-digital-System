import React, { useState } from "react";
import { AlertTriangle, Phone, ExternalLink, ShieldAlert, HeartHandshake, EyeOff, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function PanicButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Absolute Urgent Help Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center space-x-2.5 rounded-full bg-blue-700 hover:bg-blue-600 border border-blue-500/30 px-5 py-3 text-xs text-white uppercase tracking-widest font-mono font-bold shadow-xl shadow-blue-900/30 transition-all cursor-pointer"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-400"></span>
        </span>
        <span>Urgent Help</span>
      </button>

      {/* Distress Intervention Drawer / Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-[#05070a]/90 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-lg overflow-hidden border border-blue-900/20 bg-[#0c121d] pb-6 pt-5 px-6 shadow-2xl rounded-2xl"
            >
              {/* Top Warning Banner */}
              <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
                <div className="flex items-center space-x-2 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <ShieldAlert className="h-4 w-4 text-blue-500 animate-pulse" />
                  <span>Immediate Safety Intervention</span>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="rounded-full p-1.5 hover:bg-gray-800 text-gray-500 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-sans font-bold text-gray-100 text-base leading-tight">
                    You are in a safe, protected space.
                  </h3>
                  <p className="mt-1.5 text-xs text-gray-400 leading-relaxed font-sans">
                    If you are feeling unsafe, experiencing severe distress, or need an immediate response to make the bullying stop right now, please use the contacts below.
                  </p>
                </div>

                {/* Direct Action Contacts */}
                <div className="space-y-3">
                  <div className="border border-blue-900/30 bg-blue-950/10 p-4 rounded-xl flex items-start space-x-3.5">
                    <div className="mt-0.5 rounded-lg bg-blue-950 border border-blue-800/20 p-2 text-blue-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-200 font-sans">School Crisis Helpline (Counsellor Desk)</div>
                      <div className="font-mono text-xs font-semibold text-blue-400 mt-1">Dial ext. 4140 (From school handsets)</div>
                      <p className="text-[10px] text-gray-500 mt-1 leading-relaxed font-sans">
                        Monitored continuously by duty counsellors Monday through Friday.
                      </p>
                    </div>
                  </div>

                  <div className="border border-gray-850 bg-[#05070a] p-4 rounded-xl flex items-start space-x-3.5">
                    <div className="mt-0.5 rounded-lg bg-[#0c121d] border border-gray-800 p-2 text-blue-400">
                      <HeartHandshake className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-200 font-sans">24/7 Peer Guardian Support</div>
                      <div className="font-mono text-xs text-blue-400 mt-1">Call/SMS: 1-800-422-HELP</div>
                      <p className="text-[10px] text-gray-500 mt-1 leading-relaxed font-sans">
                        Free anonymous professional support. Completely private resources.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Urgent Safety Protocol Advice */}
                <div className="rounded-xl bg-[#05070a] border border-gray-800 p-4 text-[11px] text-gray-400 space-y-1.5 font-sans leading-relaxed">
                  <div className="font-bold text-gray-300">De-escalation Steps:</div>
                  <p>1. **Find public spaces**: Stay in classrooms or near staff areas like the library or admin foyer.</p>
                  <p>2. **Do not retaliate or engage**: Bullies seek reactions. Walk directly to an administrator.</p>
                  <p>3. **Record details**: Write down dates, names, locations. Submit them securely via the portal.</p>
                </div>

                {/* Secret Quick-Escape Button (For student safety if someone walks past) */}
                <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                  <div className="flex items-center text-[10px] text-gray-500 font-mono uppercase tracking-wider">
                    <EyeOff className="h-4 w-4 mr-1.5" />
                    <span>Secure Escape Protection</span>
                  </div>
                  <button
                    onClick={() => {
                      window.location.href = "https://www.google.com";
                    }}
                    className="flex items-center space-x-1.5 rounded-full bg-[#05070a] hover:bg-[#0c121d] border border-gray-800 hover:border-gray-700 px-4 py-2 text-xs text-gray-300 transition-all font-mono cursor-pointer"
                  >
                    <span>Instant Escape [ESC]</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
