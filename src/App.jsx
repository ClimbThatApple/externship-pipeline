import { useState, useRef } from "react";
import {
  Mail,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Search,
  MapPin,
  Building,
  Target,
  Star,
  Users,
  Globe,
  Calendar,
  Clock,
  MessageSquare,
  Plus,
  Trash2,
  Download,
  Upload,
  X,
  CheckCircle2,
  Circle,
  Send,
  FileText,
  Phone,
  Coffee,
  AlertCircle,
  Copy,
  Check,
  Pencil,
  Save,
} from "lucide-react";
import {
  contacts,
  startups,
  tierColors,
  connectionColors,
  sectorColors,
} from "./data";
import {
  useCRM,
  outreachStatuses,
  statusColors,
  draftTypes,
  draftTypeColors,
} from "./useCRM";

const tabs = ["VC Contacts", "Startups", "Priority Matrix", "About Externship"];

const activityTypes = [
  { value: "email", label: "Email", icon: Send },
  { value: "call", label: "Call", icon: Phone },
  { value: "meeting", label: "Meeting", icon: Coffee },
  { value: "linkedin", label: "LinkedIn", icon: Globe },
  { value: "research", label: "Research", icon: FileText },
  { value: "note", label: "Note", icon: MessageSquare },
  { value: "other", label: "Other", icon: Circle },
];

const activityTypeColors = {
  email: "text-blue-400",
  call: "text-green-400",
  meeting: "text-amber-400",
  linkedin: "text-sky-400",
  research: "text-violet-400",
  note: "text-slate-400",
  other: "text-gray-400",
};

function FirmAvatar({ initials, tier }) {
  const colors = {
    1: "bg-emerald-600",
    2: "bg-blue-600",
    3: "bg-amber-600",
    4: "bg-gray-600",
  };
  return (
    <div
      className={`w-12 h-12 rounded-full ${colors[tier] || "bg-gray-600"} flex items-center justify-center text-white font-bold text-sm shrink-0`}
    >
      {initials}
    </div>
  );
}

function ConnectionBadge({ type }) {
  const c = connectionColors[type] || connectionColors.Direct;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.bg} ${c.text}`}>
      {type}
    </span>
  );
}

function TierBadge({ tier, label }) {
  const c = tierColors[tier];
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.bg} ${c.text}`}>
      {label}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[status] || statusColors["Not Started"]}`}>
      {status}
    </span>
  );
}

function formatDate(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatRelative(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const now = new Date();
  const diff = Math.floor((now - d) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  if (diff < 30) return `${Math.floor(diff / 7)} weeks ago`;
  return formatDate(isoString);
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={handleCopy}
      className="text-slate-500 hover:text-blue-400 bg-transparent border-0 cursor-pointer p-1 transition-colors"
      title="Copy to clipboard"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function DraftCard({ draft, contactOrder, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(draft.title);
  const [editContent, setEditContent] = useState(draft.content);
  const [expanded, setExpanded] = useState(false);

  const typeLabel = draftTypes.find((t) => t.value === draft.type)?.label || "Other";
  const typeColor = draftTypeColors[draft.type] || draftTypeColors.other;

  const handleSave = () => {
    onUpdate(contactOrder, draft.id, { title: editTitle, content: editContent });
    setEditing(false);
  };

  return (
    <div className="bg-slate-800/60 rounded-lg overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-2 cursor-pointer"
        onClick={() => !editing && setExpanded(!expanded)}
      >
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${typeColor}`}>
          {typeLabel}
        </span>
        <span className="text-sm text-slate-200 flex-1 truncate">{draft.title}</span>
        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          <CopyButton text={draft.content} />
          <button
            onClick={() => { setEditing(!editing); setExpanded(true); setEditTitle(draft.title); setEditContent(draft.content); }}
            className="text-slate-500 hover:text-amber-400 bg-transparent border-0 cursor-pointer p-1 transition-colors"
            title="Edit draft"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(contactOrder, draft.id)}
            className="text-slate-600 hover:text-red-400 bg-transparent border-0 cursor-pointer p-1 transition-colors"
            title="Delete draft"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
        {!editing && (
          expanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-500 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
        )}
      </div>
      {expanded && !editing && (
        <div className="px-3 pb-3 border-t border-slate-700/30 pt-2">
          <pre className="text-sm text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">{draft.content}</pre>
          <p className="text-xs text-slate-600 mt-2">{formatDate(draft.createdAt)}</p>
        </div>
      )}
      {editing && (
        <div className="px-3 pb-3 border-t border-slate-700/30 pt-2 space-y-2">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            placeholder="Draft title"
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={10}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y font-sans"
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setEditing(false)}
              className="px-3 py-1.5 text-xs text-slate-400 bg-slate-700 rounded-lg border-0 cursor-pointer hover:bg-slate-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-xs text-white bg-blue-500 rounded-lg border-0 cursor-pointer hover:bg-blue-600 transition-colors flex items-center gap-1"
            >
              <Save className="w-3 h-3" />
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ContactCard({ contact, crm, onUpdateCRM, onAddActivity, onDeleteActivity, onAddDraft, onUpdateDraft, onDeleteDraft }) {
  const [expanded, setExpanded] = useState(false);
  const [showCRM, setShowCRM] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivityType, setNewActivityType] = useState("email");
  const [newActivityText, setNewActivityText] = useState("");
  const [showAddDraft, setShowAddDraft] = useState(false);
  const [newDraftType, setNewDraftType] = useState("outreach-email");
  const [newDraftTitle, setNewDraftTitle] = useState("");
  const [newDraftContent, setNewDraftContent] = useState("");
  const linkedinUrl = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(contact.name + " " + contact.firm)}`;

  const followUpDays = daysUntil(crm.nextFollowUp);
  const isOverdue = followUpDays !== null && followUpDays < 0;
  const isDueSoon = followUpDays !== null && followUpDays >= 0 && followUpDays <= 3;

  const handleAddActivity = () => {
    if (!newActivityText.trim()) return;
    onAddActivity(contact.order, newActivityType, newActivityText.trim());
    setNewActivityText("");
    setShowAddActivity(false);
  };

  const handleAddDraft = () => {
    if (!newDraftTitle.trim() || !newDraftContent.trim()) return;
    onAddDraft(contact.order, newDraftType, newDraftTitle.trim(), newDraftContent.trim());
    setNewDraftTitle("");
    setNewDraftContent("");
    setShowAddDraft(false);
  };

  return (
    <div
      className={`rounded-xl border ${
        isOverdue
          ? "border-red-500/50"
          : isDueSoon
            ? "border-amber-500/50"
            : "border-slate-700/50"
      } bg-slate-900/80 backdrop-blur-sm overflow-hidden transition-all duration-200`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <FirmAvatar initials={contact.firmInitials} tier={contact.tier} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-bold text-white">{contact.name}</h3>
              <span className="text-xs text-slate-500">#{contact.order}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap mt-1">
              <a
                href={contact.firmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-blue-400 transition-colors"
              >
                {contact.firm}
              </a>
              <TierBadge tier={contact.tier} label={contact.tierLabel} />
              <StatusBadge status={crm.status} />
            </div>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <ConnectionBadge type={contact.connection} />
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                {contact.email}
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                LinkedIn
              </a>
            </div>
            {/* Quick CRM summary row */}
            <div className="flex items-center gap-3 mt-2 flex-wrap text-xs">
              {crm.lastContacted && (
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Last: {formatRelative(crm.lastContacted)}
                </span>
              )}
              {crm.nextFollowUp && (
                <span
                  className={`flex items-center gap-1 ${
                    isOverdue
                      ? "text-red-400"
                      : isDueSoon
                        ? "text-amber-400"
                        : "text-slate-500"
                  }`}
                >
                  {isOverdue ? (
                    <AlertCircle className="w-3 h-3" />
                  ) : (
                    <Calendar className="w-3 h-3" />
                  )}
                  Follow up: {formatDate(crm.nextFollowUp)}
                  {isOverdue && ` (${Math.abs(followUpDays)}d overdue)`}
                  {isDueSoon && followUpDays === 0 && " (today!)"}
                  {isDueSoon && followUpDays > 0 && ` (in ${followUpDays}d)`}
                </span>
              )}
              {crm.activities.length > 0 && (
                <span className="text-slate-500 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" />
                  {crm.activities.length} {crm.activities.length === 1 ? "activity" : "activities"}
                </span>
              )}
              {crm.drafts && crm.drafts.length > 0 && (
                <span className="text-slate-500 flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {crm.drafts.length} {crm.drafts.length === 1 ? "draft" : "drafts"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons row */}
      <div className="flex border-t border-slate-700/50">
        <button
          onClick={() => { setShowCRM(!showCRM); if (!showCRM) setExpanded(false); }}
          className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium cursor-pointer border-0 transition-colors ${
            showCRM
              ? "bg-blue-500/10 text-blue-400"
              : "text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          CRM
        </button>
        <div className="w-px bg-slate-700/50" />
        <button
          onClick={() => { setExpanded(!expanded); if (!expanded) setShowCRM(false); }}
          className={`flex-1 flex items-center justify-center gap-1 py-2 text-xs font-medium cursor-pointer border-0 transition-colors ${
            expanded
              ? "bg-slate-700/30 text-slate-200"
              : "text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800"
          }`}
        >
          {expanded ? "Hide Details" : "Research"}
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* CRM Panel */}
      {showCRM && (
        <div className="px-4 pb-4 border-t border-slate-700/50 pt-3 space-y-4">
          {/* Status */}
          <div>
            <label className="text-xs text-slate-400 font-medium block mb-1.5">Outreach Status</label>
            <div className="flex flex-wrap gap-1.5">
              {outreachStatuses.map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdateCRM(contact.order, { status: s })}
                  className={`text-xs px-2.5 py-1 rounded-full border-0 cursor-pointer transition-all ${
                    crm.status === s
                      ? `${statusColors[s]} ring-1 ring-white/20`
                      : "bg-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Date fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1.5">Last Contacted</label>
              <input
                type="date"
                value={crm.lastContacted}
                onChange={(e) => onUpdateCRM(contact.order, { lastContacted: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium block mb-1.5">Next Follow-Up</label>
              <input
                type="date"
                value={crm.nextFollowUp}
                onChange={(e) => onUpdateCRM(contact.order, { nextFollowUp: e.target.value })}
                className={`w-full bg-slate-800 border rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark] ${
                  isOverdue ? "border-red-500/50" : isDueSoon ? "border-amber-500/50" : "border-slate-700"
                }`}
              />
            </div>
          </div>

          {/* Personal Notes */}
          <div>
            <label className="text-xs text-slate-400 font-medium block mb-1.5">Personal Notes</label>
            <textarea
              value={crm.userNotes}
              onChange={(e) => onUpdateCRM(contact.order, { userNotes: e.target.value })}
              placeholder="Add your personal notes about this contact..."
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y"
            />
          </div>

          {/* Drafts & Templates */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-slate-400 font-medium">
                Drafts & Templates
                {crm.drafts && crm.drafts.length > 0 && (
                  <span className="ml-1.5 text-slate-600">({crm.drafts.length})</span>
                )}
              </label>
              <button
                onClick={() => setShowAddDraft(!showAddDraft)}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-transparent border-0 cursor-pointer"
              >
                {showAddDraft ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {showAddDraft ? "Cancel" : "Add Draft"}
              </button>
            </div>

            {showAddDraft && (
              <div className="bg-slate-800/80 rounded-lg p-3 mb-3 space-y-2">
                <div className="flex gap-1.5 flex-wrap">
                  {draftTypes.map((t) => (
                    <button
                      key={t.value}
                      onClick={() => setNewDraftType(t.value)}
                      className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer transition-colors ${
                        newDraftType === t.value
                          ? `${draftTypeColors[t.value]} ring-1 ring-white/10`
                          : "bg-slate-700 text-slate-400 hover:text-slate-300"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={newDraftTitle}
                  onChange={(e) => setNewDraftTitle(e.target.value)}
                  placeholder="Draft title (e.g., Initial Outreach Email)"
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                <textarea
                  value={newDraftContent}
                  onChange={(e) => setNewDraftContent(e.target.value)}
                  placeholder="Paste or write your draft content here..."
                  rows={6}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y"
                />
                <button
                  onClick={handleAddDraft}
                  disabled={!newDraftTitle.trim() || !newDraftContent.trim()}
                  className="w-full py-1.5 bg-blue-500 text-white text-sm rounded-lg border-0 cursor-pointer hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Save Draft
                </button>
              </div>
            )}

            {(!crm.drafts || crm.drafts.length === 0) && !showAddDraft && (
              <p className="text-xs text-slate-600 italic">No drafts yet. Use Claude Code chat to generate outreach emails, then paste them here.</p>
            )}

            {crm.drafts && crm.drafts.length > 0 && (
              <div className="space-y-1.5">
                {crm.drafts.map((d) => (
                  <DraftCard
                    key={d.id}
                    draft={d}
                    contactOrder={contact.order}
                    onUpdate={onUpdateDraft}
                    onDelete={onDeleteDraft}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Activity Log */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-slate-400 font-medium">Activity Log</label>
              <button
                onClick={() => setShowAddActivity(!showAddActivity)}
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-transparent border-0 cursor-pointer"
              >
                {showAddActivity ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {showAddActivity ? "Cancel" : "Add Activity"}
              </button>
            </div>

            {showAddActivity && (
              <div className="bg-slate-800/80 rounded-lg p-3 mb-3 space-y-2">
                <div className="flex gap-1.5 flex-wrap">
                  {activityTypes.map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.value}
                        onClick={() => setNewActivityType(t.value)}
                        className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer flex items-center gap-1 transition-colors ${
                          newActivityType === t.value
                            ? "bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30"
                            : "bg-slate-700 text-slate-400 hover:text-slate-300"
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newActivityText}
                    onChange={(e) => setNewActivityText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddActivity()}
                    placeholder="What happened?"
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                  <button
                    onClick={handleAddActivity}
                    disabled={!newActivityText.trim()}
                    className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg border-0 cursor-pointer hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            {crm.activities.length === 0 ? (
              <p className="text-xs text-slate-600 italic">No activities logged yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {crm.activities.map((a) => {
                  const typeInfo = activityTypes.find((t) => t.value === a.type) || activityTypes[6];
                  const Icon = typeInfo.icon;
                  return (
                    <div key={a.id} className="flex items-start gap-2 group bg-slate-800/40 rounded-lg px-3 py-2">
                      <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${activityTypeColors[a.type] || "text-gray-400"}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-300">{a.text}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{formatRelative(a.date)} &middot; {formatDate(a.date)}</p>
                      </div>
                      <button
                        onClick={() => onDeleteActivity(contact.order, a.id)}
                        className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all bg-transparent border-0 cursor-pointer p-1"
                        title="Delete activity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Research Details Panel */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-slate-700/50 pt-3 text-sm">
          <DetailRow icon={<Target className="w-4 h-4 text-emerald-400" />} label="Focus Areas" value={contact.focus} />
          <DetailRow icon={<Building className="w-4 h-4 text-blue-400" />} label="Key Portfolio" value={contact.portfolio} />
          <DetailRow icon={<Star className="w-4 h-4 text-amber-400" />} label="Stage & Fund" value={contact.stage} />
          <DetailRow icon={<Users className="w-4 h-4 text-purple-400" />} label="Resume Angle" value={contact.resumeAngle} />
          <div className="bg-slate-800/50 rounded-lg p-3">
            <p className="text-xs text-slate-400 font-medium mb-1">Strategy Notes</p>
            <p className="text-slate-300 text-sm">{contact.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex gap-2">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-slate-400 font-medium">{label}</p>
        <p className="text-slate-300">{value}</p>
      </div>
    </div>
  );
}

function ContactsTab({ getCRM, updateCRM, addActivity, deleteActivity, addDraft, updateDraft, deleteDraft }) {
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState(0);
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("order");

  const filtered = contacts.filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.firm.toLowerCase().includes(search.toLowerCase()) ||
      c.connection.toLowerCase().includes(search.toLowerCase());
    const matchTier = tierFilter === 0 || c.tier === tierFilter;
    const crm = getCRM(c.order);
    const matchStatus = statusFilter === "All" || crm.status === statusFilter;
    return matchSearch && matchTier && matchStatus;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "order") return a.order - b.order;
    if (sortBy === "tier") return a.tier - b.tier || a.order - b.order;
    if (sortBy === "status") {
      const aIdx = outreachStatuses.indexOf(getCRM(a.order).status);
      const bIdx = outreachStatuses.indexOf(getCRM(b.order).status);
      return aIdx - bIdx || a.order - b.order;
    }
    if (sortBy === "followup") {
      const aDate = getCRM(a.order).nextFollowUp || "9999";
      const bDate = getCRM(b.order).nextFollowUp || "9999";
      return aDate.localeCompare(bDate) || a.order - b.order;
    }
    return 0;
  });

  // Count contacts by status for quick stats
  const statusCounts = {};
  contacts.forEach((c) => {
    const s = getCRM(c.order).status;
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  });

  // Count overdue/due soon
  const overdueCount = contacts.filter((c) => {
    const d = daysUntil(getCRM(c.order).nextFollowUp);
    return d !== null && d < 0;
  }).length;

  return (
    <div className="space-y-4">
      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-2">
        <div className="bg-slate-900/80 border border-slate-700/50 rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-white">{contacts.length}</p>
          <p className="text-xs text-slate-500">Total</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-700/50 rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-blue-400">
            {contacts.filter((c) => {
              const s = getCRM(c.order).status;
              return s !== "Not Started" && s !== "Passed";
            }).length}
          </p>
          <p className="text-xs text-slate-500">Active</p>
        </div>
        <div className="bg-slate-900/80 border border-slate-700/50 rounded-lg p-2.5 text-center">
          <p className="text-lg font-bold text-emerald-400">
            {contacts.filter((c) => getCRM(c.order).status === "Connected").length}
          </p>
          <p className="text-xs text-slate-500">Connected</p>
        </div>
        <div className={`bg-slate-900/80 border rounded-lg p-2.5 text-center ${overdueCount > 0 ? "border-red-500/50" : "border-slate-700/50"}`}>
          <p className={`text-lg font-bold ${overdueCount > 0 ? "text-red-400" : "text-slate-400"}`}>{overdueCount}</p>
          <p className="text-xs text-slate-500">Overdue</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search contacts, firms, connections..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-800/80 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
        />
      </div>

      {/* Tier filters */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {[
          { val: 0, label: "All" },
          { val: 1, label: "Tier 1" },
          { val: 2, label: "Tier 2" },
          { val: 3, label: "Tier 3" },
          { val: 4, label: "Tier 4" },
        ].map((t) => (
          <button
            key={t.val}
            onClick={() => setTierFilter(t.val)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap border-0 cursor-pointer transition-colors ${
              tierFilter === t.val
                ? "bg-blue-500 text-white"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Status filter + Sort */}
      <div className="flex gap-2">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
        >
          <option value="All">All Statuses</option>
          {outreachStatuses.map((s) => (
            <option key={s} value={s}>{s} {statusCounts[s] ? `(${statusCounts[s]})` : ""}</option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 [color-scheme:dark]"
        >
          <option value="order">Sort: Priority</option>
          <option value="tier">Sort: Tier</option>
          <option value="status">Sort: Status</option>
          <option value="followup">Sort: Follow-up</option>
        </select>
      </div>

      {/* Contact cards */}
      <div className="space-y-3">
        {sorted.map((c) => (
          <ContactCard
            key={c.order}
            contact={c}
            crm={getCRM(c.order)}
            onUpdateCRM={updateCRM}
            onAddActivity={addActivity}
            onDeleteActivity={deleteActivity}
            onAddDraft={addDraft}
            onUpdateDraft={updateDraft}
            onDeleteDraft={deleteDraft}
          />
        ))}
        {sorted.length === 0 && (
          <p className="text-center text-slate-500 py-8">No contacts found.</p>
        )}
      </div>
    </div>
  );
}

function StartupCard({ startup }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">{startup.name}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${sectorColors[startup.sector] || sectorColors.Other}`}>
                {startup.sector}
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {startup.location}
              </span>
            </div>
          </div>
          <a
            href={startup.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-blue-400 transition-colors shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
        <p className="text-sm text-slate-300 mt-2">{startup.description}</p>
        <p className="text-xs text-slate-500 mt-1">{startup.stage}</p>
        {startup.connectedVC && (
          <p className="text-xs text-blue-400/80 mt-1">Connected: {startup.connectedVC}</p>
        )}
      </div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-center gap-1 py-2 text-xs text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer border-0"
      >
        {expanded ? "Hide" : "Why it aligns"}
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-700/50 pt-3">
          <p className="text-sm text-slate-300">{startup.alignment}</p>
        </div>
      )}
    </div>
  );
}

function StartupsTab() {
  const [filter, setFilter] = useState("All");
  const sectors = ["All", "Cybersecurity", "Enterprise SaaS", "Deep Tech", "FinTech", "CleanTech/Sustainability"];

  const filtered = filter === "All" ? startups : startups.filter((s) => s.sector === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {sectors.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap border-0 cursor-pointer transition-colors ${
              filter === s
                ? "bg-blue-500 text-white"
                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((s) => (
          <StartupCard key={s.name} startup={s} />
        ))}
      </div>
    </div>
  );
}

function PriorityMatrix({ getCRM }) {
  const tiers = [
    { tier: 1, label: "Tier 1: Very High", color: "border-emerald-500" },
    { tier: 2, label: "Tier 2: High", color: "border-blue-500" },
    { tier: 3, label: "Tier 3: Medium", color: "border-amber-500" },
    { tier: 4, label: "Tier 4: Low", color: "border-gray-500" },
  ];

  return (
    <div className="space-y-4">
      {tiers.map(({ tier, label, color }) => {
        const items = contacts.filter((c) => c.tier === tier);
        if (items.length === 0) return null;
        return (
          <div key={tier}>
            <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${tierColors[tier].text}`}>
              {label}
            </h3>
            <div className="space-y-2">
              {items.map((c) => {
                const crm = getCRM(c.order);
                return (
                  <div
                    key={c.order}
                    className={`border-l-4 ${color} bg-slate-900/80 rounded-r-lg p-3`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white text-sm">{c.name}</span>
                          <span className="text-xs text-slate-500">#{c.order}</span>
                          <StatusBadge status={crm.status} />
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{c.firm}</p>
                      </div>
                      <ConnectionBadge type={c.connection} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {c.resumeAngle.split("—")[0].trim()}
                    </p>
                    {(crm.lastContacted || crm.nextFollowUp) && (
                      <div className="flex gap-3 mt-1.5 text-xs">
                        {crm.lastContacted && (
                          <span className="text-slate-500">Last: {formatRelative(crm.lastContacted)}</span>
                        )}
                        {crm.nextFollowUp && (
                          <span className={daysUntil(crm.nextFollowUp) < 0 ? "text-red-400" : "text-slate-500"}>
                            Follow up: {formatDate(crm.nextFollowUp)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AboutTab() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-5">
        <h3 className="text-lg font-bold text-white mb-3">What is a Bain Externship?</h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          The Bain Externship Program supports Bain&apos;s collaboration on industry projects. Bain appoints
          full-time consultants to work externally with partner organizations for approximately 4 months. These
          externships allow Bain employees to gain deep industry experience, contribute to strategic initiatives
          at host organizations, and bring insights back to Bain&apos;s practice.
        </p>
      </div>

      <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-5">
        <h3 className="text-lg font-bold text-blue-400 mb-3">Austin&apos;s Externship Goal</h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          Seeking a <strong className="text-white">4-month externship starting November 2026</strong> with
          Boulder-area VC firms, leveraging dual expertise in strategy consulting (Bain) and technical
          development (ERP systems, databases, AI implementation).
        </p>
        <a
          href="https://www.bain.com/careers/roles/externship/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 mt-3 text-sm text-blue-400 hover:text-blue-300 transition-colors"
        >
          Learn more about Bain Externships <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-slate-900/80 p-5">
        <h3 className="text-lg font-bold text-white mb-4">Key Differentiators</h3>
        <div className="space-y-4">
          <DiffCard
            icon={<Target className="w-5 h-5 text-emerald-400" />}
            title="Strategy Consulting (Bain)"
            items={[
              "A&D AI implementation",
              "Pricing strategy with 6M-line datasets",
              "Manufacturing optimization",
              "Sustainability strategy",
            ]}
          />
          <DiffCard
            icon={<Building className="w-5 h-5 text-blue-400" />}
            title="Technical Development (Matador)"
            items={[
              "Custom ERP systems",
              "MySQL databases (2M+ lines, 50+ tables)",
              "Inventory management tools",
              "Patent writing",
            ]}
          />
          <DiffCard
            icon={<Star className="w-5 h-5 text-amber-400" />}
            title="Education"
            items={[
              "CU Boulder Leeds School of Business (Info Management)",
              "XJTLU international business",
            ]}
          />
          <DiffCard
            icon={<Users className="w-5 h-5 text-purple-400" />}
            title="Network"
            items={[
              "VCIC alumni connections across multiple target firms",
              "Leeds School alumni network",
            ]}
          />
        </div>
      </div>
    </div>
  );
}

function DiffCard({ icon, title, items }) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <h4 className="text-sm font-semibold text-white">{title}</h4>
        <ul className="mt-1 space-y-0.5">
          {items.map((item) => (
            <li key={item} className="text-sm text-slate-400">
              &bull; {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DataManager({ exportData, importData, clearAll }) {
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [importStatus, setImportStatus] = useState("");
  const fileInputRef = useRef(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vc-outreach-crm-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    if (importData(importText)) {
      setImportStatus("success");
      setImportText("");
      setTimeout(() => { setImportStatus(""); setShowImport(false); }, 1500);
    } else {
      setImportStatus("error");
    }
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text === "string" && importData(text)) {
        setImportStatus("success");
        setTimeout(() => setImportStatus(""), 1500);
      } else {
        setImportStatus("error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleExport}
        className="text-slate-500 hover:text-slate-300 bg-transparent border-0 cursor-pointer p-1"
        title="Export CRM data"
      >
        <Download className="w-4 h-4" />
      </button>
      <button
        onClick={() => setShowImport(!showImport)}
        className="text-slate-500 hover:text-slate-300 bg-transparent border-0 cursor-pointer p-1"
        title="Import CRM data"
      >
        <Upload className="w-4 h-4" />
      </button>
      {showImport && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowImport(false)}>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 w-full max-w-md space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Import / Export CRM Data</h3>
              <button onClick={() => setShowImport(false)} className="text-slate-400 bg-transparent border-0 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <button onClick={handleExport} className="w-full py-2 bg-blue-500/20 text-blue-300 rounded-lg text-sm border-0 cursor-pointer hover:bg-blue-500/30 transition-colors">
              Download CRM Data as JSON
            </button>
            <div className="border-t border-slate-700 pt-3">
              <p className="text-xs text-slate-400 mb-2">Import from file:</p>
              <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileImport} className="text-xs text-slate-400" />
            </div>
            <div className="border-t border-slate-700 pt-3">
              <p className="text-xs text-slate-400 mb-2">Or paste JSON:</p>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='Paste exported JSON here...'
                rows={4}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y font-mono"
              />
              <button
                onClick={handleImport}
                disabled={!importText.trim()}
                className="mt-2 w-full py-2 bg-emerald-500/20 text-emerald-300 rounded-lg text-sm border-0 cursor-pointer hover:bg-emerald-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Import
              </button>
            </div>
            {importStatus === "success" && <p className="text-xs text-emerald-400">Imported successfully!</p>}
            {importStatus === "error" && <p className="text-xs text-red-400">Invalid JSON. Please check and try again.</p>}
            <div className="border-t border-slate-700 pt-3">
              <button
                onClick={() => { if (window.confirm("Clear all CRM data? This cannot be undone.")) { clearAll(); setShowImport(false); } }}
                className="w-full py-2 bg-red-500/10 text-red-400 rounded-lg text-xs border-0 cursor-pointer hover:bg-red-500/20 transition-colors"
              >
                Clear All CRM Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const { getCRM, updateCRM, addActivity, deleteActivity, addDraft, updateDraft, deleteDraft, exportData, importData, clearAll } = useCRM();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white">VC Outreach Tracker</h1>
              <p className="text-xs text-slate-500 mb-2">Austin Leech &middot; Bain &amp; Company &middot; Denver</p>
            </div>
            <DataManager exportData={exportData} importData={importData} clearAll={clearAll} />
          </div>
          <nav className="flex gap-1 overflow-x-auto -mx-4 px-4 pb-0">
            {tabs.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`px-3 py-2 text-xs font-medium whitespace-nowrap border-0 cursor-pointer transition-colors rounded-t-lg ${
                  activeTab === i
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200 bg-transparent"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-4">
        {activeTab === 0 && (
          <ContactsTab
            getCRM={getCRM}
            updateCRM={updateCRM}
            addActivity={addActivity}
            deleteActivity={deleteActivity}
            addDraft={addDraft}
            updateDraft={updateDraft}
            deleteDraft={deleteDraft}
          />
        )}
        {activeTab === 1 && <StartupsTab />}
        {activeTab === 2 && <PriorityMatrix getCRM={getCRM} />}
        {activeTab === 3 && <AboutTab />}
      </main>

      <footer className="max-w-2xl mx-auto px-4 py-6 text-center">
        <p className="text-xs text-slate-600">Last updated: March 2026</p>
      </footer>
    </div>
  );
}
