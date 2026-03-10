import { useState, useCallback } from "react";
import { seedDrafts } from "./seedDrafts";

const STORAGE_KEY = "vc-outreach-crm";
const SEEDED_KEY = "vc-outreach-crm-seeded";

const defaultCrmEntry = () => ({
  status: "Not Started",
  lastContacted: "",
  nextFollowUp: "",
  userNotes: "",
  activities: [],
  drafts: [],
});

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};

    // Migrate: ensure all entries have drafts array
    for (const key of Object.keys(data)) {
      if (!data[key].drafts) {
        data[key].drafts = [];
      }
    }

    // Seed drafts on first load
    const seeded = localStorage.getItem(SEEDED_KEY);
    if (!seeded) {
      for (const [contactOrder, drafts] of Object.entries(seedDrafts)) {
        const entry = data[contactOrder] || defaultCrmEntry();
        const existingIds = new Set(entry.drafts.map((d) => d.id));
        const newDrafts = drafts.filter((d) => !existingIds.has(d.id));
        data[contactOrder] = {
          ...entry,
          drafts: [...newDrafts, ...entry.drafts],
        };
      }
      localStorage.setItem(SEEDED_KEY, "1");
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    return data;
  } catch {
    return {};
  }
}

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

export const outreachStatuses = [
  "Not Started",
  "Researching",
  "Email Drafted",
  "Email Sent",
  "Followed Up",
  "Responded",
  "Meeting Scheduled",
  "Meeting Done",
  "In Conversation",
  "Connected",
  "On Hold",
  "Passed",
];

export const statusColors = {
  "Not Started": "bg-slate-500/20 text-slate-400",
  Researching: "bg-violet-500/20 text-violet-300",
  "Email Drafted": "bg-sky-500/20 text-sky-300",
  "Email Sent": "bg-blue-500/20 text-blue-300",
  "Followed Up": "bg-indigo-500/20 text-indigo-300",
  Responded: "bg-cyan-500/20 text-cyan-300",
  "Meeting Scheduled": "bg-amber-500/20 text-amber-300",
  "Meeting Done": "bg-orange-500/20 text-orange-300",
  "In Conversation": "bg-emerald-500/20 text-emerald-300",
  Connected: "bg-green-500/20 text-green-300",
  "On Hold": "bg-yellow-500/20 text-yellow-300",
  Passed: "bg-gray-500/20 text-gray-400",
};

export const draftTypes = [
  { value: "outreach-email", label: "Outreach Email" },
  { value: "follow-up-email", label: "Follow-Up Email" },
  { value: "resume-bullets", label: "Resume Bullets" },
  { value: "talking-points", label: "Talking Points" },
  { value: "linkedin-message", label: "LinkedIn Message" },
  { value: "thank-you", label: "Thank You Note" },
  { value: "other", label: "Other" },
];

export const draftTypeColors = {
  "outreach-email": "bg-blue-500/20 text-blue-300",
  "follow-up-email": "bg-indigo-500/20 text-indigo-300",
  "resume-bullets": "bg-purple-500/20 text-purple-300",
  "talking-points": "bg-amber-500/20 text-amber-300",
  "linkedin-message": "bg-sky-500/20 text-sky-300",
  "thank-you": "bg-emerald-500/20 text-emerald-300",
  other: "bg-gray-500/20 text-gray-300",
};

export function useCRM() {
  const [crmData, setCrmData] = useState(loadFromStorage);

  const getCRM = useCallback(
    (contactOrder) => {
      return crmData[contactOrder] || defaultCrmEntry();
    },
    [crmData]
  );

  const updateCRM = useCallback(
    (contactOrder, updates) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const next = { ...prev, [contactOrder]: { ...entry, ...updates } };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const addActivity = useCallback(
    (contactOrder, type, text) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const activity = {
          id: Date.now(),
          date: new Date().toISOString(),
          type,
          text,
        };
        const next = {
          ...prev,
          [contactOrder]: {
            ...entry,
            activities: [activity, ...entry.activities],
          },
        };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const deleteActivity = useCallback(
    (contactOrder, activityId) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const next = {
          ...prev,
          [contactOrder]: {
            ...entry,
            activities: entry.activities.filter((a) => a.id !== activityId),
          },
        };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const addDraft = useCallback(
    (contactOrder, type, title, content) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const draft = {
          id: "draft-" + Date.now(),
          type,
          title,
          content,
          createdAt: new Date().toISOString(),
        };
        const next = {
          ...prev,
          [contactOrder]: {
            ...entry,
            drafts: [draft, ...entry.drafts],
          },
        };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const updateDraft = useCallback(
    (contactOrder, draftId, updates) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const next = {
          ...prev,
          [contactOrder]: {
            ...entry,
            drafts: entry.drafts.map((d) =>
              d.id === draftId ? { ...d, ...updates } : d
            ),
          },
        };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const deleteDraft = useCallback(
    (contactOrder, draftId) => {
      setCrmData((prev) => {
        const entry = prev[contactOrder] || defaultCrmEntry();
        const next = {
          ...prev,
          [contactOrder]: {
            ...entry,
            drafts: entry.drafts.filter((d) => d.id !== draftId),
          },
        };
        saveToStorage(next);
        return next;
      });
    },
    []
  );

  const exportData = useCallback(() => {
    return JSON.stringify(crmData, null, 2);
  }, [crmData]);

  const importData = useCallback((jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      setCrmData(parsed);
      saveToStorage(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearAll = useCallback(() => {
    setCrmData({});
    saveToStorage({});
    localStorage.removeItem(SEEDED_KEY);
  }, []);

  return {
    getCRM,
    updateCRM,
    addActivity,
    deleteActivity,
    addDraft,
    updateDraft,
    deleteDraft,
    exportData,
    importData,
    clearAll,
    crmData,
  };
}
