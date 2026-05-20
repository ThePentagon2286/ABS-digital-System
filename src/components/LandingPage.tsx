import React from "react";
import { ArrowRight, ShieldCheck, HeartHandshake, EyeOff, BarChart3, HelpCircle, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onNavigate: (tab: "report" | "chat" | "admin") => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 15, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center text-center px-4 py-12 md:py-20 overflow-hidden bg-gradient-to-br from-[#0c121d] to-[#05070a] rounded-2xl border border-blue-900/20 shadow-xl shadow-blue-950/10">
        {/* Subtle dual-tone light paths */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-3xl -z-10" />

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-blue-500 font-bold uppercase tracking-[0.2em] text-xs mb-5"
        >
          <span>Institutional Safety Platform</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-light text-[#e0e2e6] tracking-tight leading-tight max-w-4xl"
        >
          A safer space for <br className="hidden md:block"/>
          <span className="font-bold text-white bg-gradient-to-r from-white via-blue-200 to-blue-550 bg-clip-text text-transparent">
            every student.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 text-sm text-gray-400 max-w-2xl leading-relaxed font-sans"
        >
          The ABS Support System provides direct, certified, and fully encrypted response structures. File 100% anonymous reports on bullying incidents, track safe response steps, or talk to our live support assistant.
        </motion.p>

        {/* Hero Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
        >
          <button
            onClick={() => onNavigate("report")}
            className="w-full sm:w-auto bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 rounded-full font-medium transition-all shadow-lg shadow-blue-900/40 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Report Incident</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onNavigate("chat")}
            className="w-full sm:w-auto border border-gray-700 hover:border-blue-500 text-[#e0e2e6] px-8 py-3 rounded-full font-medium transition-all flex items-center justify-center space-x-2 cursor-pointer bg-transparent"
          >
            <span>Talk to Support Bot</span>
          </button>
        </motion.div>
      </section>

      {/* Structured Bento Grid / Features */}
      <section className="px-1.5 mx-auto max-w-7xl">
        <div className="flex flex-col space-y-2 mb-8 text-center sm:text-left">
          <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-[10px] block">PROACTIVE SYSTEM CHECKS</span>
          <h2 className="text-2xl font-semibold text-white tracking-tight font-sans">Strategic Safety Systems</h2>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {/* Card 1: Anonymous Secure Routing */}
          <motion.div
            variants={itemVariants}
            className="border border-blue-900/20 bg-[#0c121d] p-6 hover:border-blue-800/40 transition-all flex flex-col justify-between group rounded-2xl shadow-md"
          >
            <div className="space-y-4">
              <div className="inline-flex rounded-lg bg-blue-950/40 border border-blue-900/40 p-2.5">
                <EyeOff className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">100% Anonymous Reporting</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                Our secure submission framework strips all metadata, IP addresses, and digital identifiers. You can report safely without fear of social retaliation.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-blue-900/20">
              <span onClick={() => onNavigate("report")} className="text-[11px] text-blue-400 font-mono uppercase tracking-widest flex items-center space-x-1 hover:text-blue-300 cursor-pointer">
                <span>Access Form</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </motion.div>

          {/* Card 2: AI-Powered Support bot */}
          <motion.div
            variants={itemVariants}
            className="border border-blue-900/20 bg-[#0c121d] p-6 hover:border-blue-800/40 transition-all flex flex-col justify-between group rounded-2xl shadow-md"
          >
            <div className="space-y-4">
              <div className="inline-flex rounded-lg bg-blue-950/40 border border-blue-900/40 p-2.5">
                <HeartHandshake className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">24/7 AI Support Assistant</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                Find empathetic counseling, suggestions for safe coping mechanisms, and trusted structural support directions anytime from our interactive chatbot.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-blue-900/20">
              <span onClick={() => onNavigate("chat")} className="text-[11px] text-blue-400 font-mono uppercase tracking-widest flex items-center space-x-1 hover:text-blue-300 cursor-pointer">
                <span>Start Session</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </motion.div>

          {/* Card 3: Hotspot and Analytics Mapping */}
          <motion.div
            variants={itemVariants}
            className="border border-blue-900/20 bg-[#0c121d] p-6 hover:border-blue-800/40 transition-all flex flex-col justify-between group rounded-2xl shadow-md"
          >
            <div className="space-y-4">
              <div className="inline-flex rounded-lg bg-blue-950/40 border border-blue-900/40 p-2.5">
                <BarChart3 className="h-5 w-5 text-blue-400" />
              </div>
              <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">Hotspot & Incident Trends</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                System aggregates location metadata to pinpoint peak risk zones (e.g., cafeterias, secondary lockers) to enable smarter proactive staff monitoring.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-blue-900/20">
              <span onClick={() => onNavigate("admin")} className="text-[11px] text-blue-400 font-mono uppercase tracking-widest flex items-center space-x-1 hover:text-blue-300 cursor-pointer">
                <span>Staff Portal</span>
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Bullying Education Section */}
      <section className="px-1.5 mx-auto max-w-7xl font-sans">
        <div className="border border-blue-900/20 bg-gradient-to-br from-[#0c121d] to-[#05070a] p-8 rounded-2xl shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-[10px] block">ABS PRINCIPLES</span>
              <h2 className="text-2xl font-light text-white leading-tight">The Student <span className="font-bold">Safety Charter</span></h2>
              <p className="text-xs text-gray-400 leading-relaxed">
                We believe that every single student has the constitutional right to obtain an education free of intimidation, assault, threats, and discrimination. The Anti-Bullying Squad works collaboratively with academic supervisors to prevent physical, verbal, and digital harassment.
              </p>
              <div className="space-y-2 mt-4 text-xs text-gray-350">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" />
                  <span>Immediate deployment of supportive counselors upon distress request.</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" />
                  <span>Comprehensive review of hotspot classrooms to deploy faculty supervisors.</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" />
                  <span>Proactive intervention, offline and online, that protects victim privacy.</span>
                </div>
              </div>
            </div>
            <div className="border border-blue-900/20 bg-[#05070a] p-6 rounded-2xl space-y-4 font-mono text-xs">
              <span className="font-bold text-gray-250 uppercase tracking-widest text-[11px] border-b border-gray-800 pb-2 flex items-center">
                <HelpCircle className="h-4 w-4 mr-1.5 text-blue-400" />
                <span>Frequently Asked Questions</span>
              </span>
              <div className="space-y-4 leading-relaxed text-gray-400 text-xs">
                <div>
                  <h4 className="text-white font-sans font-semibold text-xs mb-1">Is my identity really 100% hidden?</h4>
                  <p className="text-xs text-gray-400">Yes. Our custom system is strictly decoupled. No email, IP addresses, or student ID files are written with the report unless you explicitly provide them.</p>
                </div>
                <div>
                  <h4 className="text-white font-sans font-semibold text-xs mb-1">Who reviews submitted reports?</h4>
                  <p className="text-xs text-gray-400">Only certified school psychologists, the class head teacher, and the designated ABS faculty lead have encrypted secure key logins.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
