import React from "react";
import { ShieldCheck, Calendar, Users, HeartHandshake } from "lucide-react";

export default function Footer() {
  return (
    <footer id="footer-section" className="border-t border-gray-800/60 bg-[#05070a] py-12 text-xs text-gray-500 font-mono">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Logo Section */}
          <div className="flex flex-col space-y-3">
            <div className="flex items-center space-x-2 text-white">
              <ShieldCheck className="h-5 w-5 text-blue-500" />
              <span className="font-sans font-bold tracking-tight text-sm">ABS SUPPORT SYSTEM</span>
            </div>
            <p className="max-w-xs text-gray-400 font-sans leading-relaxed text-xs">
              Anti-Bullying Squad Support System. Empowering students, supporting counsellors, and ensuring institutional safety standards.
            </p>
          </div>

          {/* Quick Info */}
          <div className="space-y-2">
            <h4 className="text-gray-300 font-sans font-semibold tracking-wide text-xs uppercase">School Safe Zone Code</h4>
            <ul className="space-y-1 text-gray-400 text-xs font-sans">
              <li>• ABS Core squad is comprised of peer counsellors and class advisors.</li>
              <li>• Standard Response protocol activated within 12 school hours.</li>
              <li>• 100% Secure communication servers.</li>
            </ul>
          </div>

          {/* Core Contacts */}
          <div className="space-y-2 font-sans">
            <h4 className="text-gray-300 font-semibold tracking-wide text-xs uppercase">Institutional Support</h4>
            <p className="text-gray-400 text-xs">School Counselling Center, Annex Room 14B</p>
            <p className="text-gray-400 text-xs">Duty Hours: Monday - Friday, 08:00 - 16:30</p>
            <div className="mt-2 text-blue-400 font-mono text-[11px] hover:text-blue-300 transition-colors cursor-pointer">
              abs-response@institution.edu
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-850 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <span className="text-gray-650">
            © 2026 Anti-Bullying Squad. Certified Academic Safety Protocol. All data encrypted.
          </span>
          <div className="flex space-x-4 text-gray-650 font-sans">
            <span className="hover:text-blue-450 transition-colors cursor-pointer">Privacy Charter</span>
            <span className="hover:text-blue-450 transition-colors cursor-pointer">Counsellors Code</span>
            <span className="hover:text-blue-450 transition-colors cursor-pointer">Student Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
