import React, { useState, useEffect } from "react";
import { KeyRound, Lock, FileSpreadsheet, Eye, User, LogOut, CheckCircle, ShieldAlert, AlignLeft, Filter, AlertOctagon, Layers, Clock, Activity, ListCollapse, Settings, Code } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Report, SessionLog } from "../types";
import HotspotMap from "./HotspotMap";

export default function AdminPanel() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [operator, setOperator] = useState("");
  const [password, setPassword] = useState("");
  const [userRole, setUserRole] = useState("Authorized ABS Counsellor");
  const [errorMsg, setErrorMsg] = useState("");

  const [activeSubTab, setActiveSubTab] = useState<"reports" | "hotspots" | "logs" | "settings">("reports");
  const [reports, setReports] = useState<Report[]>([]);
  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [loading, setLoading] = useState(false);

  // System Configurations state
  const [configPassword, setConfigPassword] = useState("");
  const [configSheetsUrl, setConfigSheetsUrl] = useState("");
  const [configLoading, setConfigLoading] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState("");
  const [configErrorMsg, setConfigErrorMsg] = useState("");

  // Filters state
  const [filterClass, setFilterClass] = useState("All");
  const [filterLocation, setFilterLocation] = useState("All");
  const [filterSeverity, setFilterSeverity] = useState("All");

  useEffect(() => {
    const adminToken = localStorage.getItem("abs_admin_token");
    const storedOperator = localStorage.getItem("abs_admin_operator");
    if (adminToken === "abs-validated-sec-token") {
      setIsAuthenticated(true);
      setOperator(storedOperator || "Authorized Counsellor");
      fetchReports();
      fetchLogs();
      fetchConfig();
    }
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch("/api/admin/config", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}` }
      });
      const data = await response.json();
      if (response.ok) {
        setConfigPassword(data.adminPassword || "abs-support-2026");
        setConfigSheetsUrl(data.googleSheetUrl || "");
      }
    } catch (e) {
      console.error("Failed to load configs:", e);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfigSuccessMsg("");
    setConfigErrorMsg("");
    setConfigLoading(true);

    try {
      const response = await fetch("/api/admin/config", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}`
        },
        body: JSON.stringify({
          adminPassword: configPassword,
          googleSheetUrl: configSheetsUrl,
          operatorName: operator
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update settings");
      }

      setConfigSuccessMsg("✓ Administration credentials and Google Sheets configurations updated successfully.");
      setTimeout(() => setConfigSuccessMsg(""), 4000);
      fetchLogs();
    } catch (err: any) {
      setConfigErrorMsg(err.message || "An error occurred.");
    } finally {
      setConfigLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, userRole })
      });

      const responseText = await response.text();
      let data: any = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseErr) {
        throw new Error(`Server returned non-JSON response (status ${response.status}): ${responseText.substring(0, 150) || "Empty response body"}`);
      }

      if (!response.ok) {
        throw new Error(data.error || `Login failed with status code ${response.status}`);
      }

      localStorage.setItem("abs_admin_token", data.token);
      localStorage.setItem("abs_admin_operator", data.user);
      setIsAuthenticated(true);
      setOperator(data.user);
      setPassword("");
      fetchReports();
      fetchLogs();
      fetchConfig();
    } catch (error: any) {
      setErrorMsg(error.message || "Invalid administrator credentials keys.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("abs_admin_token");
    localStorage.removeItem("abs_admin_operator");
    setIsAuthenticated(false);
    setReports([]);
    setLogs([]);
  };

  const fetchReports = async () => {
    try {
      const response = await fetch("/api/reports", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}` }
      });
      const data = await response.json();
      if (response.ok) {
        setReports(data.reports);
      }
    } catch (e) {
      console.error("Failed to load reports:", e);
    }
  };

  const fetchLogs = async () => {
    try {
      const response = await fetch("/api/admin/logs", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}` }
      });
      const data = await response.json();
      if (response.ok) {
        setLogs(data.logs);
      }
    } catch (e) {
      console.error("Failed to load activity logs:", e);
    }
  };

  // Change status of a report
  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("abs_admin_token")}`
        },
        body: JSON.stringify({ status: newStatus, operatorEmail: operator })
      });

      if (response.ok) {
        fetchReports();
        fetchLogs();
      }
    } catch (e) {
      console.error("Error updating status:", e);
    }
  };

  // Export to CSV sheets integration
  const handleExportCSV = () => {
    const token = localStorage.getItem("abs_admin_token");
    window.location.href = `/api/reports/csv?token=${token}`;
  };

  // Google Sheets sync animation simulation as requested
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const handleGoogleSheetsSync = () => {
    setSyncing(true);
    setSyncSuccess(false);
    setTimeout(() => {
      setSyncing(false);
      setSyncSuccess(true);
      // Automatically clear confirmation after 3 seconds
      setTimeout(() => setSyncSuccess(false), 3500);
    }, 2000);
  };

  // Filter computations
  const filteredReports = reports.filter(r => {
    const matchClass = filterClass === "All" || r.classGroup === filterClass;
    const matchLoc = filterLocation === "All" || r.location === filterLocation;
    const matchSeverity = filterSeverity === "All" || r.severityLevel === filterSeverity;
    return matchClass && matchLoc && matchSeverity;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 font-sans animate-fade-in">
      
      {!isAuthenticated ? (
        
        /* LOGIN PANEL WIDGET */
        <div className="max-w-md mx-auto border border-blue-900/20 bg-[#0c121d] p-6 md:p-8 rounded-2xl shadow-xl shadow-blue-950/15 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex rounded-full bg-blue-900/10 p-3.5 border border-blue-500/20">
              <Lock className="h-6 w-6 text-blue-400 animate-pulse" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">STAFF ADMINISTRATION PORTAL</h3>
            <p className="text-[10px] text-gray-500 leading-normal font-mono uppercase tracking-widest">
              ABS CORE PANEL LOCK STATE • AUTHORIZATION STANDARD 4B
            </p>
          </div>

          {errorMsg && (
            <div className="border border-blue-900/30 bg-blue-950/20 p-3 text-xs text-blue-400 font-mono rounded-lg text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Counsellor Class Privilege</label>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="w-full bg-[#05070a] border border-gray-800 rounded-lg px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="Authorized Counsellor">Certified Head Counselor</option>
                <option value="ABS Faculty Representative">ABS Peer Squad Lead</option>
                <option value="Dean of Student Affairs">Administrative Dean / Class Advisor</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Administrator Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ABS master key passcode"
                className="w-full bg-[#05070a] border border-gray-800 focus:border-blue-500 px-3.5 py-2.5 text-xs text-gray-100 placeholder-gray-600 focus:outline-none rounded-lg h-10 font-mono transition-colors"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-blue-700 hover:bg-blue-600 text-white font-mono font-medium uppercase tracking-wider text-xs transition-all flex items-center justify-center space-x-2 rounded-full cursor-pointer shadow-lg shadow-blue-900/30"
              >
                <span>Unlock Dashboard</span>
                <KeyRound className="h-4 w-4" />
              </button>
            </div>
          </form>

          <p className="text-[10px] text-gray-500 font-mono text-center leading-normal">
            For access credentials or key resets, contact ABS Academic operations. <br/>Default Demo key: <span className="text-gray-400 underline font-semibold">abs-support-2026</span>
          </p>
        </div>

      ) : (

        /* MAIN AUTHENTICATED STAFF DASHBOARD */
        <div className="space-y-6">
          
          {/* Admin Station Header banner */}
          <div className="border border-blue-900/20 bg-[#0c121d] p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
            <div className="flex items-center space-x-3.5">
              <div className="rounded-xl bg-blue-900/10 border border-blue-800/20 p-2.5 text-blue-400 shadow-sm">
                <User className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-gray-100 uppercase tracking-wide font-mono">ABS STAFF DESK ACTIVE</div>
                <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-mono">
                  <span>Operator: {operator}</span>
                  <span>•</span>
                  <span className="text-blue-500 font-bold uppercase">SECURE DESKTOP CHANNEL</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleGoogleSheetsSync}
                disabled={syncing}
                className="flex items-center space-x-1.5 px-4 h-9.5 border border-gray-700 hover:border-blue-500 text-xs text-gray-300 hover:text-white rounded-full transition-all font-mono bg-transparent cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4 shrink-0" />
                <span>{syncing ? "Syncing Sheets..." : "Sync Sheets"}</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1.5 px-4 h-9.5 bg-[#05070a] border border-gray-800 text-xs text-gray-405 hover:text-white hover:border-gray-700 rounded-full transition-all font-mono cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            </div>
          </div>

          {/* Sync status flashing message */}
          {syncSuccess && (
            <div className="border border-blue-900/30 bg-blue-950/20 p-3.5 text-xs text-blue-400 font-mono text-center rounded-xl animate-fade-in">
              ✓ GOOGLE SHEETS INTEGRATION ACTIVATED: Transcripts successfully synchronized into institutional secure spreadsheet registers.
            </div>
          )}

          {/* Admin Nav SubTabs Bar */}
          <div className="flex border-b border-gray-800 flex-wrap">
            <button
              onClick={() => setActiveSubTab("reports")}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all cursor-pointer ${
                activeSubTab === "reports"
                  ? "border-blue-500 text-blue-400 bg-blue-950/10"
                  : "border-transparent text-gray-500 hover:text-gray-350"
              }`}
            >
              <span>Reports ({reports.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab("hotspots")}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all cursor-pointer ${
                activeSubTab === "hotspots"
                  ? "border-blue-500 text-blue-400 bg-blue-950/10"
                  : "border-transparent text-gray-500 hover:text-gray-350"
              }`}
            >
              <span>Hotspot Detection System</span>
            </button>
            <button
              onClick={() => setActiveSubTab("logs")}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all cursor-pointer ${
                activeSubTab === "logs"
                  ? "border-blue-500 text-blue-400 bg-blue-950/10"
                  : "border-transparent text-gray-500 hover:text-gray-350"
              }`}
            >
              <span>Activity Session Log</span>
            </button>
            <button
              onClick={() => setActiveSubTab("settings")}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all cursor-pointer ${
                activeSubTab === "settings"
                  ? "border-blue-500 text-blue-400 bg-blue-950/10"
                  : "border-transparent text-gray-500 hover:text-gray-350"
              }`}
            >
              <Settings className="h-3.5 w-3.5 inline mr-1.5 shrink-0" />
              <span>Settings & Sync</span>
            </button>
          </div>

          {/* DYNAMIC SUBTABS RENDERING MODULES */}
          <AnimatePresence mode="wait">
            
            {/* 1. REPORTS DIRECTORY TAB */}
            {activeSubTab === "reports" && (
              <motion.div
                key="reports-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                {/* Filtration bar panels */}
                <div className="border border-blue-900/20 bg-[#0c121d] p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow">
                  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center space-x-1.5 text-xs text-gray-400 font-mono">
                      <Filter className="h-3.5 w-3.5 text-blue-500" />
                      <span>Filter lists by:</span>
                    </div>

                    {/* Class filter */}
                    <select
                      value={filterClass}
                      onChange={(e) => setFilterClass(e.target.value)}
                      className="bg-[#05070a] border border-gray-800 rounded-lg text-xs text-gray-300 px-3 py-1.5 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="All">All Grades</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                      <option value="Grade 11">Grade 11</option>
                      <option value="Grade 12">Grade 12</option>
                    </select>

                    {/* Location filter */}
                    <select
                      value={filterLocation}
                      onChange={(e) => setFilterLocation(e.target.value)}
                      className="bg-[#05070a] border border-gray-800 rounded-lg text-xs text-gray-300 px-3 py-1.5 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="All">All Locations</option>
                      <option value="Hallway">Hallway</option>
                      <option value="Cafeteria">Cafeteria</option>
                      <option value="Playground">Playground</option>
                      <option value="Locker Rooms">Locker Rooms</option>
                      <option value="Classroom">Classroom</option>
                      <option value="School Bus">School Bus</option>
                      <option value="Online">Online</option>
                    </select>

                    {/* Severity filter */}
                    <select
                      value={filterSeverity}
                      onChange={(e) => setFilterSeverity(e.target.value)}
                      className="bg-[#05070a] border border-gray-800 rounded-lg text-xs text-gray-300 px-3 py-1.5 focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value="All">All Severities</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>

                  <button
                    onClick={handleExportCSV}
                    className="w-full md:w-auto bg-blue-700 hover:bg-blue-600 text-white px-5 py-2 rounded-full font-medium transition-all shadow-lg hover:shadow-blue-900/30 flex items-center justify-center space-x-1.5 text-xs font-mono uppercase tracking-wider cursor-pointer h-9.5"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    <span>Export CSV</span>
                  </button>
                </div>

                {/* Submissions directory lists */}
                {filteredReports.length === 0 ? (
                  <div className="border border-blue-900/20 bg-[#0c121d] p-12 text-center rounded-2xl font-sans text-gray-500 space-y-2 shadow">
                    <AlertOctagon className="h-8 w-10 text-gray-700 mx-auto" />
                    <p className="text-gray-400 font-medium">No matching reports found with active parameters.</p>
                    <p className="text-xs">Adjust filtration criteria to inspect larger school categories.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredReports.map((r) => (
                      <div
                        key={r.id}
                        className="border border-blue-900/20 bg-[#0c121d] border-l-4 p-5 rounded-2xl space-y-4 shadow"
                        style={{ borderLeftColor: r.aiPriority === 'Critical' ? '#355ec7' : '#22c55e' }}
                      >
                        
                        {/* Header data row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-800 gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold text-white uppercase bg-[#05070a] px-2.5 py-1 border border-gray-850 rounded-lg">
                              {r.id}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono hidden sm:inline">•</span>
                            <span className="text-xs text-gray-300 uppercase font-mono tracking-wide">
                              {r.location} | {r.classGroup}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">•</span>
                            <span className="text-xs text-gray-400 font-sans">{r.typeOfBullying} Bullying</span>
                          </div>

                          <div className="flex items-center gap-3">
                            {/* Stated VS AI Priority levels alerts */}
                            <div className="flex items-center space-x-2">
                              <span className="text-[10px] text-gray-500 font-mono uppercase">STATED RISK:</span>
                              <span className="text-xs font-semibold text-gray-300 font-mono">{r.severityLevel}</span>
                            </div>

                            <span className="text-gray-700 font-mono">|</span>

                            <div className="flex items-center space-x-1">
                              <span className="text-[10px] text-gray-550 font-mono uppercase">AI PRIORITY:</span>
                              <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                                r.aiPriority === 'Critical' 
                                  ? "bg-blue-400/20 text-blue-400" 
                                  : r.aiPriority === 'High' 
                                    ? "bg-blue-900/40 text-blue-300"
                                    : "text-gray-400"
                              }`}>
                                {r.aiPriority || r.severityLevel}
                              </span>
                            </div>
                          </div>
                        </div>
                        {/* Description content */}
                        <div className="space-y-3 font-sans">
                          <div>
                            <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider block mb-1">Raw Anonymous Student Narrative:</span>
                            <p className="text-xs text-gray-305 leading-relaxed bg-[#05070a] p-3 border border-gray-800 rounded-xl leading-relaxed">
                              {r.whatHappened}
                            </p>
                          </div>

                          {/* Evidence link */}
                          {r.evidenceUrl && (
                            <div className="text-[10px] font-mono text-blue-400 flex items-center space-x-1.5 bg-[#05070a] border border-gray-850 px-3 py-1.5 rounded-lg inline-flex">
                              <span>✓ SUBMITTED EVIDENCE METADATA ATTACHED</span>
                            </div>
                          )}

                          {/* AI Generated bullet summary if available */}
                          {r.aiSummary && (
                            <div className="border border-blue-900/10 bg-blue-900/5 p-3.5 rounded-xl space-y-1 font-mono text-xs text-gray-400">
                              <div className="font-bold text-gray-200 flex items-center uppercase text-[10px]">
                                <Activity className="h-3.5 w-3.5 text-blue-500 mr-1.5 animate-pulse" />
                                <span>AI-Generated Incidents Abstract Summary</span>
                              </div>
                              <p className="leading-relaxed font-sans text-xs text-gray-300">
                                “{r.aiSummary}”
                              </p>
                            </div>
                          )}

                          {r.comments && (
                            <div className="text-xs text-gray-400">
                              <span className="font-bold text-gray-550 uppercase font-mono text-[10px] block mb-0.5">Admin Comments:</span>
                              <p className="leading-normal">{r.comments}</p>
                            </div>
                          )}
                        </div>

                        {/* Status dropdown & action bars */}
                        <div className="pt-3 border-t border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                          <span className="text-[10px] text-gray-500 font-mono">REPORT FILED AT: {new Date(r.reportedAt).toLocaleString()}</span>
                          
                          <div className="flex items-center space-x-2.5">
                            <span className="text-[10px] font-mono text-gray-500 uppercase">UPDATE RESPONSE STATUS:</span>
                            <select
                              value={r.status}
                              onChange={(e) => handleUpdateStatus(r.id, e.target.value)}
                              className={`bg-[#05070a] border border-gray-800 px-3 py-1.5 rounded-lg font-semibold focus:outline-none text-xs ${
                                r.status === 'Resolved' 
                                  ? "text-blue-400" 
                                  : r.status === 'Under Review' 
                                    ? "text-blue-300" 
                                    : "text-gray-400"
                              }`}
                            >
                              <option value="Pending">Pending Assignment</option>
                              <option value="Under Review">Under ABS Review</option>
                              <option value="Resolved">Resolved & Closed</option>
                            </select>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* 2. BULLYING HOTSPOT ALIGNMENT HEATMAP */}
            {activeSubTab === "hotspots" && (
              <motion.div
                key="hotspots-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                <HotspotMap />
              </motion.div>
            )}

            {/* 3. ACTIVITY LOG TAB */}
            {activeSubTab === "logs" && (
              <motion.div
                key="logs-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="border border-blue-900/15 bg-[#0c121d] p-5 rounded-2xl shadow-md">
                  <div className="flex items-center space-x-2 font-mono text-xs font-bold text-white uppercase tracking-wider mb-4 border-b border-gray-800 pb-2.5">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span>Session Activity Integrity Trail</span>
                  </div>

                  <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                    {logs.map((log) => (
                      <div
                        key={log.id}
                        className="border border-gray-850 bg-[#05070a] p-3 rounded-xl flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <span className="font-mono font-bold text-blue-450 bg-blue-950/20 border border-blue-900/20 px-2 py-0.5 rounded-full uppercase tracking-wide text-[10px]">
                            {log.user}
                          </span>
                          <p className="text-gray-300 font-sans mt-1">{log.action}</p>
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono shrink-0 pt-1">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. SETTINGS & SYNCHRONIZATION TAB */}
            {activeSubTab === "settings" && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in"
              >
                {/* 4A. CREDENTIAL SECURITY CONFIG */}
                <div className="border border-blue-900/15 bg-[#0c121d] p-6 rounded-2xl shadow-md space-y-5">
                  <div className="flex items-center space-x-2 font-mono text-xs font-bold text-white uppercase tracking-wider border-b border-gray-800 pb-3">
                    <KeyRound className="h-4 w-4 text-blue-500 font-bold" />
                    <span>Dashboard Locker Security Settings</span>
                  </div>

                  <p className="text-xs text-gray-400 font-sans leading-relaxed">
                    Set a custom master passcode for counselor and staff access. Changing this key will immediately override the default demo credential (<span className="font-mono text-gray-305">abs-support-2026</span>) and take effect across all administrative portal logins.
                  </p>

                  <form onSubmit={handleSaveConfig} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">ACTIVE ADMIN ACCESS KEY</label>
                      <input
                        type="text"
                        required
                        value={configPassword}
                        onChange={(e) => setConfigPassword(e.target.value)}
                        placeholder="Enter custom alpha-numeric password"
                        className="w-full bg-[#05070a] border border-gray-800 focus:border-blue-500 px-3.5 py-2.5 text-xs text-gray-100 placeholder-gray-600 focus:outline-none rounded-lg h-10 font-mono transition-colors"
                      />
                    </div>

                    {configSuccessMsg && (
                      <div className="border border-green-905 bg-green-950/20 text-green-400 p-2.5 rounded-lg text-xs font-mono text-center">
                        {configSuccessMsg}
                      </div>
                    )}

                    {configErrorMsg && (
                      <div className="border border-red-905 bg-red-950/20 text-red-400 p-2.5 rounded-lg text-xs font-mono text-center">
                        {configErrorMsg}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={configLoading}
                      className="w-full md:w-auto px-6 h-10 bg-blue-600 hover:bg-blue-500 text-white font-mono font-medium uppercase tracking-wider text-xs transition-all flex items-center justify-center space-x-2 rounded-full cursor-pointer shadow"
                    >
                      <span>{configLoading ? "Updating Key..." : "Update Security Key"}</span>
                    </button>
                  </form>
                </div>

                {/* 4B. GOOGLE SHEETS SYNC HUB */}
                <div className="border border-blue-900/15 bg-[#0c121d] p-6 rounded-2xl shadow-md space-y-5">
                  <div className="flex items-center space-x-2 font-mono text-xs font-bold text-white uppercase tracking-wider border-b border-gray-800 pb-3">
                    <FileSpreadsheet className="h-4 w-4 text-blue-500" />
                    <span>Custom Google Sheets Integration</span>
                  </div>

                  <p className="text-xs text-gray-400 font-sans leading-relaxed">
                    Keep your institutional records in sync. Paste your school's official Google spreadsheet URL below for counselor convenience links, or follow the automated sync setup.
                  </p>

                  <form onSubmit={handleSaveConfig} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold block">REGISTERED GOOGLE SHEET LINK</label>
                      <input
                        type="url"
                        value={configSheetsUrl}
                        onChange={(e) => setConfigSheetsUrl(e.target.value)}
                        placeholder="https://docs.google.com/spreadsheets/d/your-id-here"
                        className="w-full bg-[#05070a] border border-gray-800 focus:border-blue-500 px-3.5 py-2.5 text-xs text-gray-100 placeholder-gray-600 focus:outline-none rounded-lg h-10 transition-colors"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 font-mono">
                      <button
                        type="submit"
                        disabled={configLoading}
                        className="px-5 h-9 bg-[#1e293b] hover:bg-gray-700 text-gray-200 text-[11px] uppercase tracking-wider transition-all rounded-full cursor-pointer font-bold"
                      >
                        Save Sheet URL
                      </button>

                      {configSheetsUrl && (
                        <a
                          href={configSheetsUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="px-5 h-9 bg-blue-950/40 hover:bg-[#0f1d3a] text-blue-400 hover:text-blue-300 text-[11px] uppercase border border-blue-900/20 flex items-center tracking-wider transition-all rounded-full cursor-pointer text-center justify-center font-bold"
                        >
                          Open Sheet ↗
                        </a>
                      )}
                    </div>
                  </form>

                  {/* IMPORTDATA HOW-TO TECHNIQUE */}
                  <div className="border border-gray-800/60 bg-[#05070a] p-4 rounded-xl space-y-2.5 font-sans">
                    <div className="flex items-center space-x-1.5 text-xs font-bold font-mono text-gray-300 uppercase tracking-wider">
                      <Code className="h-3.5 w-3.5 text-blue-400" />
                      <span>Live Real-Time Google Spreadsheet Import</span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      You can import reports directly to Google Sheets without any coding. Inside cell <span className="text-gray-200 bg-gray-800 px-1 py-0.5 rounded font-mono font-bold">A1</span> of any Google Sheet, copy and paste this formula:
                    </p>
                    <div className="bg-[#0c121d] border border-gray-800/80 p-2.5 rounded-lg font-mono text-[10px] text-blue-400 select-all overflow-x-auto break-all scrollbar-thin">
                      =IMPORTDATA("{window.location.origin}/api/reports/csv?token=abs-validated-sec-token")
                    </div>
                    <p className="text-[10px] text-gray-500 italic leading-normal font-sans">
                      ✓ This live query auto-refreshes periodically, feeding all anonymous reports straight into your Google Sheet cell-grids as soon as students submit them.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      )}

    </div>
  );
}
