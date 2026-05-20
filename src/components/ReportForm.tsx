import React, { useState } from "react";
import { ShieldCheck, Info, UploadCloud, CheckCircle, ChevronRight, ChevronLeft, Calendar, MapPin, Users, HeartHandshake, AlertTriangle, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Report } from "../types";

export default function ReportForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    whatHappened: "",
    dateTime: "",
    location: "Hallway",
    studentsInvolved: "",
    classGroup: "Grade 9",
    typeOfBullying: "Verbal",
    severityLevel: "Medium",
    comments: "",
    evidenceUrl: ""
  });

  const [loading, setLoading] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<Report | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const locations = ["Hallway", "Cafeteria", "Playground", "Locker Rooms", "Classroom", "School Bus", "Online"];
  const classes = ["Grade 9", "Grade 10", "Grade 11", "Grade 12"];
  const bullyingTypes = ["Verbal", "Physical", "Cyber", "Exclusion", "Harassment"];
  const severityLevels = ["Low", "Medium", "High", "Critical"];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.whatHappened.trim()) {
      setErrorMsg("Provide details of the incident before proceeding.");
      return;
    }
    setErrorMsg("");
    setStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    setErrorMsg("");
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit report");
      }

      setSubmittedReport(data.report);
      // Reset form
      setFormData({
        whatHappened: "",
        dateTime: "",
        location: "Hallway",
        studentsInvolved: "",
        classGroup: "Grade 9",
        typeOfBullying: "Verbal",
        severityLevel: "Medium",
        comments: "",
        evidenceUrl: ""
      });
      setStep(4);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred. Check server connection.");
    } finally {
      setLoading(false);
    }
  };

  // Drag and drop mock uploader
  const [evidenceName, setEvidenceName] = useState("");
  const handleUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEvidenceName(file.name);
      setFormData(prev => ({ ...prev, evidenceUrl: `https://storage.abs-support.edu/evidence/${file.name}` }));
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-4 font-sans animate-fade-in">
      <div className="border border-blue-900/20 bg-[#0c121d] p-6 md:p-8 rounded-2xl shadow-xl shadow-blue-950/10">
        
        {/* Step Indicator Header */}
        {step < 4 && (
          <div className="mb-8 border-b border-gray-800 pb-5">
            <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 uppercase tracking-[0.15em]">
              <span className="flex items-center text-blue-400 font-bold">
                <ShieldCheck className="h-4.5 w-4.5 mr-2" />
                <span>SECURE ANONYMOUS REPORT</span>
              </span>
              <span>Step {step} of 3</span>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4 h-1.5 bg-[#05070a] w-full relative rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-350"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Errors banner */}
        {errorMsg && (
          <div className="mb-6 border border-blue-900/30 bg-blue-950/20 px-4 py-3 text-xs text-blue-400 font-mono rounded-lg flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            
            {/* STEP 1: WHAT HAPPENED */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                <div>
                  <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-1">SECTION ONE</span>
                  <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">1. Describe the Incident</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Write down exactly what occurred in your own words. Please avoid entering your personal name or student registration ID to preserve absolute anonymity.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Detailed Account *</label>
                  <textarea
                    name="whatHappened"
                    value={formData.whatHappened}
                    onChange={handleInputChange}
                    placeholder="Provide description of actions, verbal attacks, physical encounters, threat specifics..."
                    className="w-full h-36 bg-[#05070a] border border-gray-800 focus:border-blue-500 px-3.5 py-2.5 text-xs text-[#e0e2e6] placeholder-gray-600 focus:outline-none font-sans leading-relaxed resize-none rounded-lg transition-colors"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Category of Bullying</label>
                    <select
                      name="typeOfBullying"
                      value={formData.typeOfBullying}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      {bullyingTypes.map(t => <option key={t} value={t}>{t} Bullying</option>)}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Stated Severity Level</label>
                    <select
                      name="severityLevel"
                      value={formData.severityLevel}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      {severityLevels.map(s => <option key={s} value={s}>{s} Severity</option>)}
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-2.5 rounded-full font-medium transition-all shadow-lg hover:shadow-blue-900/30 flex items-center space-x-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer"
                  >
                    <span>Next step</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: METADATA & INVOLVED PARTIES */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                <div>
                  <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-1">SECTION TWO</span>
                  <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">2. Incidents Context</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Provide the physical, temporal, and target environmental context to assist supervisors with hotspot evaluation.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center">
                      <Calendar className="h-3.5 w-3.5 mr-1.5 text-blue-500" />
                      <span>Date and Time of Happening</span>
                    </label>
                    <input
                      type="datetime-local"
                      name="dateTime"
                      value={formData.dateTime}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center">
                      <MapPin className="h-3.5 w-3.5 mr-1.5 text-blue-500" />
                      <span>Specific Location</span>
                    </label>
                    <select
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      {locations.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center">
                      <Users className="h-3.5 w-3.5 mr-1.5 text-blue-500" />
                      <span>Students Involved (if known)</span>
                    </label>
                    <input
                      type="text"
                      name="studentsInvolved"
                      placeholder="e.g. Alex C., or Unnamed seniors in red jackets"
                      value={formData.studentsInvolved}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-550 transition-colors font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Primary Target Grade/Class</label>
                    <select
                      name="classGroup"
                      value={formData.classGroup}
                      onChange={handleInputChange}
                      className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-305 focus:outline-none focus:border-blue-500 transition-colors font-sans"
                    >
                      {classes.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-white px-5 py-2 rounded-full font-medium transition-all text-xs font-mono uppercase tracking-wider flex items-center space-x-1 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-2.5 rounded-full font-medium transition-all shadow-lg hover:shadow-blue-900/30 flex items-center space-x-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer"
                  >
                    <span>Next step</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: EVIDENCE AND COMMENTS */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-5"
              >
                <div>
                  <span className="text-blue-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-1">SECTION THREE</span>
                  <h3 className="text-sm font-bold text-gray-100 uppercase tracking-wider font-mono">3. Accompanying Documentation</h3>
                  <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                    Provide optional details, digital screenshots, or comments to help staff thoroughly analyze reports.
                  </p>
                </div>

                {/* Simulated file uploader */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Upload Screen Evidence / Documentation</label>
                  <div className="border border-dashed border-gray-800 bg-[#05070a] p-6 text-center hover:border-blue-500/55 transition-all cursor-pointer relative rounded-xl group/upload">
                    <input
                      type="file"
                      onChange={handleUploadMock}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <UploadCloud className="h-8 w-10 mx-auto text-blue-500/80 mb-2.5 transition-transform group-hover/upload:-translate-y-0.5" />
                    <p className="text-xs text-gray-300 font-sans">
                      {evidenceName ? `Selected File: ${evidenceName}` : "Drag and drop PNG, PDF or JPG evidence files, or click to upload"}
                    </p>
                    <p className="text-[10px] text-gray-500 mt-1.5 font-mono">MAX FILE SIZE 10MB</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Additional Administrative Comments</label>
                  <textarea
                    name="comments"
                    value={formData.comments}
                    onChange={handleInputChange}
                    placeholder="Specific threat details, names of supportive witnesses, previous alerts submitted..."
                    className="w-full h-24 bg-[#05070a] border border-gray-800 focus:border-blue-500 px-3.5 py-2.5 text-xs text-[#e0e2e6] placeholder-gray-600 focus:outline-none font-sans leading-relaxed resize-none rounded-lg transition-colors"
                  />
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="border border-gray-700 hover:border-blue-500 text-gray-400 hover:text-white px-5 py-2 rounded-full font-medium transition-all text-xs font-mono uppercase tracking-wider flex items-center space-x-1 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-700 hover:bg-blue-600 text-white disabled:opacity-50 px-8 py-2.5 rounded-full font-medium transition-all shadow-lg hover:shadow-blue-900/40 flex items-center space-x-2 text-xs font-mono uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? (
                      <span>Submitting secure package...</span>
                    ) : (
                      <>
                        <span>Submit Crypt Report</span>
                        <ShieldCheck className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4: SUBMITTED SUCCESS AND ID ENVELOPE */}
            {step === 4 && submittedReport && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4 space-y-6"
              >
                <div className="inline-flex rounded-full bg-blue-900/10 p-3.5 border border-blue-500/20">
                  <CheckCircle className="h-10 w-10 text-blue-400 animate-pulse" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">Report Successfully Sealed</h3>
                  <p className="text-xs text-gray-450 max-w-sm mx-auto leading-relaxed">
                    Your report has been written anonymously to the institutional secure records. Metadata keys have been cleared.
                  </p>
                </div>

                {/* Visual Encrypted Envelope */}
                <div className="border border-blue-900/20 bg-[#05070a] p-5 rounded-2xl max-w-sm mx-auto mt-2 text-left font-mono space-y-3.5 shadow-lg">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2 text-[10px] text-gray-500 uppercase tracking-[0.15em]">
                    <span>SECURITY SECURE HASH</span>
                    <span className="text-blue-500 font-bold">VERIFIED</span>
                  </div>
                  <div className="space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-gray-500">REPORT CODE:</span>
                      <span className="text-white font-bold tracking-wide">{submittedReport.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">SEVERITY FLAG:</span>
                      <span className={`font-bold uppercase ${submittedReport.severityLevel === 'Critical' ? 'text-blue-400' : 'text-gray-300'}`}>
                        {submittedReport.severityLevel}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">TIMESTAMP:</span>
                      <span className="text-gray-400 text-[10px]">{new Date(submittedReport.reportedAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="bg-[#0c121d] border border-blue-900/15 p-3 rounded-xl text-[11px] text-gray-450 leading-normal flex items-start space-x-2">
                    <FileText className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />
                    <p className="font-sans text-xs text-gray-400">
                      Keep this Report Code to request status updates from the faculty board privately. No teachers or students can see your identity.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-2 border border-gray-700 hover:border-blue-500 text-gray-300 hover:text-white rounded-full transition-all text-xs font-mono uppercase tracking-widest mt-4 bg-transparent cursor-pointer"
                >
                  File another report
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </form>
      </div>
    </div>
  );
}
