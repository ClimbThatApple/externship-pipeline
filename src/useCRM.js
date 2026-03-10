import { useState, useCallback } from "react";

const STORAGE_KEY = "vc-outreach-crm";

const defaultCrmEntry = () => ({
  status: "Not Started",
  lastContacted: "",
  nextFollowUp: "",
  userNotes: "",
  activities: [],
});

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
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
  }, []);

  return { getCRM, updateCRM, addActivity, deleteActivity, exportData, importData, clearAll, crmData };
}
