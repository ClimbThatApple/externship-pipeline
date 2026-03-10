import { useState } from "react";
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
} from "lucide-react";
import {
  contacts,
  startups,
  tierColors,
  connectionColors,
  sectorColors,
} from "./data";

const tabs = ["VC Contacts", "Startups", "Priority Matrix", "About Externship"];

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

function ContactCard({ contact }) {
  const [expanded, setExpanded] = useState(false);
  const c = tierColors[contact.tier];
  const linkedinUrl = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(contact.name + " " + contact.firm)}`;

  return (
    <div
      className={`rounded-xl border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm overflow-hidden transition-all duration-200`}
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
          </div>
        </div>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-center gap-1 py-2 text-xs text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer border-0"
      >
        {expanded ? "Hide Details" : "View Details"}
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 border-t border-slate-700/50 pt-3 text-sm animate-fadeIn">
          <DetailRow icon={<Target className="w-4 h-4 text-emerald-400" />} label="Focus Areas" value={contact.focus} />
          <DetailRow icon={<Building className="w-4 h-4 text-blue-400" />} label="Key Portfolio" value={contact.portfolio} />
          <DetailRow icon={<Star className="w-4 h-4 text-amber-400" />} label="Stage & Fund" value={contact.stage} />
          <DetailRow icon={<Users className="w-4 h-4 text-purple-400" />} label="Resume Angle" value={contact.resumeAngle} />
          <div className="bg-slate-800/50 rounded-lg p-3">
            <p className="text-xs text-slate-400 font-medium mb-1">Notes & Strategy</p>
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

function ContactsTab() {
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState(0);

  const filtered = contacts.filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.firm.toLowerCase().includes(search.toLowerCase()) ||
      c.connection.toLowerCase().includes(search.toLowerCase());
    const matchTier = tierFilter === 0 || c.tier === tierFilter;
    return matchSearch && matchTier;
  });

  return (
    <div className="space-y-4">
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
      <div className="space-y-3">
        {filtered.map((c) => (
          <ContactCard key={c.order} contact={c} />
        ))}
        {filtered.length === 0 && (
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

function PriorityMatrix() {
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
              {items.map((c) => (
                <div
                  key={c.order}
                  className={`border-l-4 ${color} bg-slate-900/80 rounded-r-lg p-3`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">{c.name}</span>
                        <span className="text-xs text-slate-500">#{c.order}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{c.firm}</p>
                    </div>
                    <ConnectionBadge type={c.connection} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {c.resumeAngle.split("—")[0].trim()}
                  </p>
                </div>
              ))}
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

export default function App() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-2xl mx-auto px-4 pt-3 pb-0">
          <h1 className="text-lg font-bold text-white">VC Outreach Tracker</h1>
          <p className="text-xs text-slate-500 mb-2">Austin Leech &middot; Bain &amp; Company &middot; Denver</p>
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
        {activeTab === 0 && <ContactsTab />}
        {activeTab === 1 && <StartupsTab />}
        {activeTab === 2 && <PriorityMatrix />}
        {activeTab === 3 && <AboutTab />}
      </main>

      <footer className="max-w-2xl mx-auto px-4 py-6 text-center">
        <p className="text-xs text-slate-600">Last updated: March 2026</p>
      </footer>
    </div>
  );
}
