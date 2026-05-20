export interface Report {
  id: string;
  whatHappened: string;
  dateTime: string;
  location: string;
  studentsInvolved: string;
  classGroup: string; // e.g. Grade 9, Grade 10, etc.
  typeOfBullying: string; // e.g. Verbal, Physical, Cyber, Exclusion, etc.
  severityLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  evidenceUrl?: string; // Simulated uploaded file or file content
  comments?: string;
  status: 'Pending' | 'Under Review' | 'Resolved';
  aiSummary?: string;
  aiPriority?: 'Low' | 'Medium' | 'High' | 'Critical';
  reportedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
  isFlagged?: boolean;
}

export interface HotspotZone {
  id: string;
  name: string;
  incidentCount: number;
  severityIndex: number; // 0 to 10
  peakTime: string;
  commonType: string;
  xRatio: number; // For plotting on a school layout graphic
  yRatio: number; // For plotting on a school layout graphic
}

export interface SessionLog {
  id: string;
  user: string;
  action: string;
  timestamp: string;
}
