"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { normalizePhoneToE164 } from "@/lib/phone";
import { TreeCanvas, TreePerson, TreeRelationship } from "@/app/tree-canvas";
import { workspaceCopy } from "@/app/workspace-copy";

type View = "home" | "tree" | "people" | "stories" | "traditions" | "places" | "approvals";
type Family = { id: string; name: string };
type Person = TreePerson & {
  id: string;
  names: Record<string, unknown>;
  birth_date: string | null;
  death_date: string | null;
  is_living: boolean | null;
  linked_user_id: string | null;
  bio: string | null;
  career: string | null;
  cultural_notes: string | null;
};
type Relationship = TreeRelationship & { id: string; type: string };
type Story = {
  id: string;
  title: string;
  body: string | null;
  language: string;
  linked_person_ids: string[];
  created_at: string;
};
type Tradition = {
  id: string;
  title: string;
  category: string;
  description: string;
  language: string;
  created_at: string;
};
type FamilyEvent = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  place: string | null;
  latitude: number | null;
  longitude: number | null;
};
type AccessRequest = {
  id: string;
  candidate_name: string;
  relationship_to_family: string;
  reason: string;
  status: string;
  expires_at: string;
  approvals: number;
  required_approvals: number;
};
type Vote = { access_request_id: string; choice: "approve" | "decline" | "abstain" };

const viewTitles = {
  home: ["welcome", "welcomeText"],
  tree: ["tree", "treeDescription"],
  people: ["peopleTitle", "peopleDescription"],
  stories: ["storiesTitle", "storiesDescription"],
  traditions: ["cultureTitle", "cultureDescription"],
  places: ["placesTitle", "placesDescription"],
  approvals: ["approvalTitle", "approvalDescription"],
} as const;

const navigation: { view: View; icon: string; label: keyof typeof workspaceCopy.en }[] = [
  { view: "home", icon: "⌂", label: "home" },
  { view: "tree", icon: "⌘", label: "tree" },
  { view: "people", icon: "◉", label: "people" },
  { view: "stories", icon: "▤", label: "stories" },
  { view: "traditions", icon: "✳", label: "traditions" },
  { view: "places", icon: "⌖", label: "places" },
  { view: "approvals", icon: "◈", label: "approvals" },
];

const relationshipTypes = [
  "biological_parent",
  "adoptive_parent",
  "step_parent",
  "guardian",
  "spouse",
  "partner",
  "former_spouse",
  "sibling",
] as const;

const emptyPersonForm = {
  preferred: "",
  given: "",
  family: "",
  clan: "",
  patronymic: "",
  otherNames: "",
  birthDate: "",
  deathDate: "",
  bio: "",
  career: "",
  culturalNotes: "",
};

const emptyStoryForm = { title: "", body: "", language: "en", personIds: [] as string[] };
const emptyTraditionForm = {
  title: "",
  category: "custom",
  description: "",
  language: "en",
};
const emptyEventForm = {
  title: "",
  description: "",
  date: "",
  place: "",
  latitude: "",
  longitude: "",
};

const demoPeople: Person[] = [
  {
    id: "demo-wanjiku",
    names: { preferred: "Wanjiku Mugo", given: "Wanjiku", family: "Mugo", clan: "Kikuyu" },
    birth_date: "1942-06-18",
    death_date: null,
    is_living: true,
    linked_user_id: "demo-user-wanjiku",
    bio: "A generous storyteller who kept the family connected across generations.",
    career: "Teacher and community elder",
    cultural_notes: "Known for welcoming everyone around the Sunday table.",
  },
  {
    id: "demo-peter",
    names: { preferred: "Peter Mugo", given: "Peter", family: "Mugo" },
    birth_date: "1965-09-04",
    death_date: null,
    is_living: true,
    linked_user_id: null,
    bio: "A curious traveler who carried family stories wherever life took him.",
    career: "Builder",
    cultural_notes: null,
  },
  {
    id: "demo-amina",
    names: { preferred: "Amina Wanjiku", given: "Amina", family: "Wanjiku" },
    birth_date: "1986-03-22",
    death_date: null,
    is_living: true,
    linked_user_id: "demo-user",
    bio: "Collecting the stories and recipes she grew up hearing.",
    career: "Archivist",
    cultural_notes: "Speaks Kiswahili and English.",
  },
  {
    id: "demo-kamau",
    names: { preferred: "Kamau Mugo", given: "Kamau", family: "Mugo" },
    birth_date: "1984-11-09",
    death_date: null,
    is_living: true,
    linked_user_id: null,
    bio: null,
    career: "Small business owner",
    cultural_notes: null,
  },
  {
    id: "demo-nia",
    names: { preferred: "Nia Kamau", given: "Nia", family: "Kamau" },
    birth_date: "2012-08-13",
    death_date: null,
    is_living: true,
    linked_user_id: null,
    bio: null,
    career: null,
    cultural_notes: null,
  },
];

const demoRelationships: Relationship[] = [
  { id: "demo-rel-1", from_person_id: "demo-wanjiku", to_person_id: "demo-peter", type: "biological_parent" },
  { id: "demo-rel-2", from_person_id: "demo-peter", to_person_id: "demo-amina", type: "biological_parent" },
  { id: "demo-rel-3", from_person_id: "demo-peter", to_person_id: "demo-kamau", type: "biological_parent" },
  { id: "demo-rel-4", from_person_id: "demo-amina", to_person_id: "demo-nia", type: "biological_parent" },
  { id: "demo-rel-5", from_person_id: "demo-kamau", to_person_id: "demo-nia", type: "biological_parent" },
  { id: "demo-rel-6", from_person_id: "demo-amina", to_person_id: "demo-kamau", type: "partner" },
];

const demoStories: Story[] = [
  {
    id: "demo-story-1",
    title: "The journey to Nairobi",
    body: "Wanjiku remembered the long road into the city and the small radio that kept everyone company along the way.",
    language: "en",
    linked_person_ids: ["demo-wanjiku", "demo-peter"],
    created_at: "2026-10-12T10:00:00.000Z",
  },
  {
    id: "demo-story-2",
    title: "Sunday at shosh’s",
    body: "The kitchen was always full. Everyone had a place, and the recipes were taught by watching and helping.",
    language: "en",
    linked_person_ids: ["demo-wanjiku", "demo-amina"],
    created_at: "2026-08-03T10:00:00.000Z",
  },
];

const demoTraditions: Tradition[] = [
  {
    id: "demo-tradition-1",
    title: "Tea before the journey",
    category: "custom",
    description: "Before a long trip, the family gathers for tea, a blessing and a reminder to travel safely.",
    language: "en",
    created_at: "2026-09-18T10:00:00.000Z",
  },
  {
    id: "demo-tradition-2",
    title: "Wanjiku’s sweet mandazi",
    category: "recipe",
    description: "A gently spiced family recipe, made together on special Sundays.",
    language: "en",
    created_at: "2026-07-26T10:00:00.000Z",
  },
];

const demoEvents: FamilyEvent[] = [
  {
    id: "demo-event-1",
    title: "A new home in Nairobi",
    description: "The family settled near the city and began a new chapter together.",
    event_date: "1984-02-01",
    place: "Nairobi, Kenya",
    latitude: -1.2864,
    longitude: 36.8172,
  },
  {
    id: "demo-event-2",
    title: "The family reunion",
    description: "A gathering to reconnect cousins and record the stories elders shared.",
    event_date: "2018-12-22",
    place: "Nyeri, Kenya",
    latitude: -0.4167,
    longitude: 36.95,
  },
];

function demoRequests(): AccessRequest[] {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 8);
  return [{
    id: "demo-request-1",
    candidate_name: "Sam Otieno",
    relationship_to_family: "A longtime family friend",
    reason: "Sam has helped preserve old photographs and would like to read the stories.",
    status: "pending",
    expires_at: expiry.toISOString(),
    approvals: 1,
    required_approvals: 2,
  }];
}

function getPersonName(person: Pick<Person, "names">): string {
  const preferred = person.names.preferred;
  if (typeof preferred === "string" && preferred.trim()) return preferred;
  const parts = [person.names.given, person.names.family].filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
  return parts.join(" ") || "—";
}

function dateLabel(value: string | null, language: "en" | "sw"): string {
  if (!value) return "";
  return new Date(`${value.slice(0, 10)}T00:00:00.000Z`).toLocaleDateString(
    language === "sw" ? "sw-KE" : "en-KE",
    { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" },
  );
}

function personIsLiving(person: Person): boolean {
  return person.is_living ?? !person.death_date;
}

function splitNames(value: string): string[] {
  return value.split(",").map((name) => name.trim()).filter(Boolean);
}

function localId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function FamilyVault({ language }: { language: "en" | "sw" }) {
  const t = workspaceCopy[language];
  const [view, setView] = useState<View>("home");
  const [families, setFamilies] = useState<Family[]>([{ id: "demo-family", name: "Kijani Family" }]);
  const [familyId, setFamilyId] = useState("demo-family");
  const [role, setRole] = useState("owner");
  const [people, setPeople] = useState<Person[]>(demoPeople);
  const [relationships, setRelationships] = useState<Relationship[]>(demoRelationships);
  const [stories, setStories] = useState<Story[]>(demoStories);
  const [traditions, setTraditions] = useState<Tradition[]>(demoTraditions);
  const [events, setEvents] = useState<FamilyEvent[]>(demoEvents);
  const [requests, setRequests] = useState<AccessRequest[]>(demoRequests);
  const [votes, setVotes] = useState<Record<string, Vote["choice"]>>({});
  const [canVote, setCanVote] = useState(true);
  const [profileBirthDate, setProfileBirthDate] = useState("1992-05-17");
  const [profileMessage, setProfileMessage] = useState("");
  const [selectedPersonId, setSelectedPersonId] = useState("");
  const [search, setSearch] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [personForm, setPersonForm] = useState(emptyPersonForm);
  const [storyForm, setStoryForm] = useState(emptyStoryForm);
  const [traditionForm, setTraditionForm] = useState(emptyTraditionForm);
  const [eventForm, setEventForm] = useState(emptyEventForm);
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [candidatePhone, setCandidatePhone] = useState("");
  const [candidateRelation, setCandidateRelation] = useState("");
  const [candidateReason, setCandidateReason] = useState("");
  const [relationshipFrom, setRelationshipFrom] = useState("");
  const [relationshipTo, setRelationshipTo] = useState("");
  const [relationshipType, setRelationshipType] = useState<(typeof relationshipTypes)[number]>("biological_parent");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPersonProfile, setShowPersonProfile] = useState(false);
  const [personFormOpen, setPersonFormOpen] = useState(false);

  function resetPreview() {
    setFamilies([{ id: "demo-family", name: "Kijani Family" }]);
    setFamilyId("demo-family");
    setRole("owner");
    setPeople(demoPeople);
    setRelationships(demoRelationships);
    setStories(demoStories);
    setTraditions(demoTraditions);
    setEvents(demoEvents);
    setRequests(demoRequests());
    setVotes({});
    setCanVote(true);
    setProfileBirthDate("1992-05-17");
    setProfileMessage("");
    setSelectedPersonId(demoPeople[0]?.id ?? "");
    setView("home");
    setSearch("");
    setError("");
  }

  useEffect(() => {
    if (!showPersonProfile) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setShowPersonProfile(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showPersonProfile]);

  const currentFamily = families.find((family) => family.id === familyId);
  const selectedPerson = people.find((person) => person.id === selectedPersonId);
  const canContribute = ["owner", "steward", "editor", "contributor"].includes(role);
  const pendingRequestCount = requests.filter((request) => request.status === "pending").length;
  const searchTerm = search.trim().toLocaleLowerCase();
  const filteredPeople = useMemo(
    () => people.filter((person) => getPersonName(person).toLocaleLowerCase().includes(searchTerm)),
    [people, searchTerm],
  );
  const filteredStories = useMemo(
    () => stories.filter((story) =>
      `${story.title} ${story.body ?? ""}`.toLocaleLowerCase().includes(searchTerm),
    ),
    [stories, searchTerm],
  );
  const filteredTraditions = useMemo(
    () => traditions.filter((tradition) =>
      `${tradition.title} ${tradition.description}`.toLocaleLowerCase().includes(searchTerm),
    ),
    [traditions, searchTerm],
  );
  const filteredEvents = useMemo(
    () => events.filter((event) =>
      `${event.title} ${event.place ?? ""} ${event.description ?? ""}`.toLocaleLowerCase().includes(searchTerm),
    ),
    [events, searchTerm],
  );

  async function submit(event: FormEvent<HTMLFormElement>, action: () => Promise<void>) {
    event.preventDefault();
    await runAction(action);
  }

  async function runAction(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (actionError) {
      console.error("Family vault action failed", actionError);
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  async function createFamily() {
    const name = familyName.trim();
    if (!name) return;
    const id = localId("preview-family");
    setFamilies((current) => [...current, { id, name }]);
    setFamilyId(id);
    setRole("owner");
    setPeople([]);
    setRelationships([]);
    setStories([]);
    setTraditions([]);
    setEvents([]);
    setRequests([]);
    setVotes({});
    setCanVote(false);
    setSelectedPersonId("");
    setFamilyName("");
  }

  async function addPerson() {
    const person: Person = {
      id: localId("preview-person"),
      names: {
        preferred: personForm.preferred.trim() || null,
        given: personForm.given.trim() || null,
        family: personForm.family.trim() || null,
        clan: personForm.clan.trim() || null,
        patronymic: personForm.patronymic.trim() || null,
        other_names: splitNames(personForm.otherNames),
        aliases: [],
      },
      birth_date: personForm.birthDate || null,
      death_date: personForm.deathDate || null,
      is_living: !personForm.deathDate,
      linked_user_id: null,
      bio: personForm.bio.trim() || null,
      career: personForm.career.trim() || null,
      cultural_notes: personForm.culturalNotes.trim() || null,
    };
    setPeople((current) => [...current, person]);
    setPersonForm(emptyPersonForm);
    setPersonFormOpen(false);
  }

  async function claimPerson(personId: string) {
    setPeople((current) => current.map((person) =>
      person.id === personId ? { ...person, linked_user_id: "preview-user" } : person,
    ));
  }

  async function saveProfileBirthDate() {
    setProfileMessage(t.profileSaved);
  }

  async function addRelationship() {
    if (!relationshipFrom || !relationshipTo || relationshipFrom === relationshipTo) {
      throw new Error("Choose two different people");
    }
    const relationship: Relationship = {
      id: localId("preview-relationship"),
      from_person_id: relationshipFrom,
      to_person_id: relationshipTo,
      type: relationshipType,
    };
    setRelationships((current) => [...current, relationship]);
  }

  async function addStory() {
    const story: Story = {
      id: localId("preview-story"),
      title: storyForm.title.trim(),
      body: storyForm.body.trim(),
      language: storyForm.language,
      linked_person_ids: storyForm.personIds,
      created_at: new Date().toISOString(),
    };
    setStories((current) => [story, ...current]);
    setStoryForm(emptyStoryForm);
  }

  async function addTradition() {
    const tradition: Tradition = {
      id: localId("preview-tradition"),
      title: traditionForm.title.trim(),
      category: traditionForm.category,
      description: traditionForm.description.trim(),
      language: traditionForm.language,
      created_at: new Date().toISOString(),
    };
    setTraditions((current) => [tradition, ...current]);
    setTraditionForm(emptyTraditionForm);
  }

  async function addEvent() {
    const hasLatitude = eventForm.latitude.trim() !== "";
    const hasLongitude = eventForm.longitude.trim() !== "";
    if (hasLatitude !== hasLongitude) throw new Error("Both map coordinates are required");
    const event: FamilyEvent = {
      id: localId("preview-event"),
      title: eventForm.title.trim(),
      description: eventForm.description.trim() || null,
      event_date: eventForm.date || null,
      place: eventForm.place.trim() || null,
      latitude: hasLatitude ? Number(eventForm.latitude) : null,
      longitude: hasLongitude ? Number(eventForm.longitude) : null,
    };
    setEvents((current) => [...current, event].sort((a, b) =>
      (a.event_date ?? "").localeCompare(b.event_date ?? ""),
    ));
    setEventForm(emptyEventForm);
  }

  async function proposeViewer() {
    const phone = candidatePhone.trim() ? normalizePhoneToE164(candidatePhone) : null;
    if (candidatePhone.trim() && !phone) throw new Error("Invalid phone");
    if (!candidateEmail.trim() && !phone) {
      setError(t.contactRequired);
      return;
    }
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 14);
    setRequests((current) => [{
      id: localId("preview-request"),
      candidate_name: candidateName.trim(),
      relationship_to_family: candidateRelation.trim(),
      reason: candidateReason.trim(),
      status: "pending",
      expires_at: expiry.toISOString(),
      approvals: 0,
      required_approvals: 2,
    }, ...current]);
    setCandidateName("");
    setCandidateEmail("");
    setCandidatePhone("");
    setCandidateRelation("");
    setCandidateReason("");
  }

  async function castVote(requestId: string, choice: Vote["choice"]) {
    const previousVote = votes[requestId];
    setVotes((current) => ({ ...current, [requestId]: choice }));
    setRequests((current) => current.map((request) => {
      if (request.id !== requestId || request.status !== "pending") return request;
      const approvals = request.approvals
        - (previousVote === "approve" ? 1 : 0)
        + (choice === "approve" ? 1 : 0);
      return {
        ...request,
        approvals,
        status: approvals >= request.required_approvals ? "approved" : "pending",
      };
    }));
  }

  const profileRelationships = selectedPerson
    ? relationships.filter((relationship) =>
      relationship.from_person_id === selectedPerson.id ||
      relationship.to_person_id === selectedPerson.id,
    )
    : [];
  const titleKey = viewTitles[view][0];
  const descriptionKey = viewTitles[view][1];
  const activeTitle = t[titleKey];
  const activeDescription = t[descriptionKey];

  if (families.length === 0) {
    return (
      <section className="vault-empty-start">
        <div className="empty-start-art" aria-hidden="true"><span>LV</span><i>✳</i></div>
        <p className="eyebrow">{t.privacy}</p>
        <h2>{t.createTitle}</h2>
        <p className="empty-start-copy">{t.emptyFamily}</p>
        {error && <p className="workspace-error" role="alert">{error}</p>}
        <form className="vault-form create-vault-form" onSubmit={(event) => submit(event, createFamily)}>
          <label>
            <span>{t.familyName}</span>
            <input onChange={(event) => setFamilyName(event.target.value)} required value={familyName} />
          </label>
          <button className="primary-button" disabled={busy} type="submit">{t.create}<span aria-hidden="true">→</span></button>
        </form>
      </section>
    );
  }

  return (
    <section className="family-vault">
      <aside className="vault-sidebar">
        <div className="vault-brand">
          <span className="vault-brand-mark">L</span>
          <span>Lineage<span>Vault</span></span>
        </div>
        <label className="vault-picker">
          <span>{t.vaults}</span>
          <select
            onChange={(event) => setFamilyId(event.target.value)}
            value={familyId}
          >
            {families.map((family) => <option key={family.id} value={family.id}>{family.name}</option>)}
          </select>
        </label>
        <p className="vault-nav-label">{t.vaults}</p>
        <nav className="vault-navigation" aria-label={t.vaults}>
          {navigation.map((item) => (
            <button
              aria-current={view === item.view ? "page" : undefined}
              className={`vault-nav-item ${view === item.view ? "active" : ""}`}
              key={item.view}
              onClick={() => setView(item.view)}
              type="button"
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{t[item.label]}</span>
              {item.view === "approvals" && pendingRequestCount > 0 && (
                <span className="nav-count">{pendingRequestCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-privacy">
            <span className="privacy-glyph" aria-hidden="true">◈</span>
            <span>{t.privacy}</span>
          </div>
          <button
            className="sidebar-reset"
            onClick={resetPreview}
            type="button"
          >
            <span aria-hidden="true">↺</span>{t.resetPreview}
          </button>
        </div>
      </aside>

      <div className="vault-main">
        <p className="preview-banner">{t.previewBanner}</p>
        <div className="vault-topbar">
          <div className="vault-breadcrumb">
            <span>{currentFamily?.name}</span><b>/</b><strong>{activeTitle}</strong>
          </div>
          <div className="vault-top-actions">
            <label className="vault-search">
              <span aria-hidden="true">⌕</span>
              <input
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.search}
                type="search"
                value={search}
              />
              <kbd>/</kbd>
            </label>
            <span className="role-pill">
              {role === "viewer" ? t.roleViewer :
                role === "owner" ? t.roleOwner :
                  role === "steward" ? t.roleSteward :
                    role === "editor" ? t.roleEditor :
                      role === "contributor" ? t.roleContributor : t.roleMember}
            </span>
            <span className="vault-user-mark" aria-hidden="true">{(currentFamily?.name ?? "L").slice(0, 1).toUpperCase()}</span>
          </div>
        </div>

        <div className="vault-content">
          <header className="vault-page-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" />{currentFamily?.name}</p>
              <h2>{activeTitle}</h2>
              <p>{activeDescription}</p>
            </div>
            {canContribute && ["home", "tree", "people"].includes(view) && (
              <button
                className="primary-button heading-action"
                onClick={() => {
                  setView("people");
                  setPersonFormOpen(true);
                }}
                type="button"
              >
                <span aria-hidden="true">＋</span>{t.quickAdd}
              </button>
            )}
          </header>

          {error && <p className="workspace-error" role="alert">{error}</p>}

          {view === "home" && (
            <div className="overview-view">
              <section className="vault-welcome-card">
                <div className="welcome-copy">
                  <span className="welcome-mark" aria-hidden="true">✳</span>
                  <span className="welcome-heritage">{t.heritageNote}</span>
                  <p>{t.welcomeText}</p>
                  <h3>{currentFamily?.name}</h3>
                  <button className="welcome-link" onClick={() => setView("tree")} type="button">
                    {t.viewTree}<span aria-hidden="true">→</span>
                  </button>
                </div>
                <div className="welcome-ornament" aria-hidden="true">
                  <div className="welcome-heritage-weave" />
                  <div className="ornament-ring ring-one" />
                  <div className="ornament-ring ring-two" />
                  <div className="ornament-ring ring-three" />
                  <div className="ornament-center">L</div>
                  <span className="ornament-dot dot-one" /><span className="ornament-dot dot-two" />
                  <span className="ornament-dot dot-three" /><span className="ornament-dot dot-four" />
                </div>
              </section>

              <div className="vault-metrics">
                <button className="metric-card" onClick={() => setView("people")} type="button">
                  <span className="metric-icon metric-people" aria-hidden="true">◉</span>
                  <span className="metric-value">{people.length}</span>
                  <span className="metric-label">{t.totalPeople}</span>
                  <span className="metric-arrow" aria-hidden="true">↗</span>
                </button>
                <button className="metric-card" onClick={() => setView("stories")} type="button">
                  <span className="metric-icon metric-stories" aria-hidden="true">▤</span>
                  <span className="metric-value">{stories.length}</span>
                  <span className="metric-label">{t.storiesSaved}</span>
                  <span className="metric-arrow" aria-hidden="true">↗</span>
                </button>
                <button className="metric-card" onClick={() => setView("traditions")} type="button">
                  <span className="metric-icon metric-traditions" aria-hidden="true">✳</span>
                  <span className="metric-value">{traditions.length}</span>
                  <span className="metric-label">{t.traditionsSaved}</span>
                  <span className="metric-arrow" aria-hidden="true">↗</span>
                </button>
                <button className="metric-card" onClick={() => setView("approvals")} type="button">
                  <span className="metric-icon metric-approvals" aria-hidden="true">◈</span>
                  <span className="metric-value">{pendingRequestCount}</span>
                  <span className="metric-label">{t.pendingRequests}</span>
                  <span className="metric-arrow" aria-hidden="true">↗</span>
                </button>
              </div>

              <div className="overview-columns">
                <section className="vault-panel overview-people">
                  <div className="panel-heading">
                    <div><span className="section-kicker">01 / {t.people}</span><h3>{t.recentPeople}</h3></div>
                    <button className="quiet-link" onClick={() => setView("people")} type="button">{t.viewAll}<span aria-hidden="true">→</span></button>
                  </div>
                  {people.length === 0 ? <EmptyState title={t.noPeople} icon="◉" /> : (
                    <div className="mini-people-row">
                      {people.slice(0, 5).map((person, index) => (
                        <button
                          className="mini-person"
                          key={person.id}
                          onClick={() => {
                            setSelectedPersonId(person.id);
                            setShowPersonProfile(true);
                          }}
                          type="button"
                        >
                          <span className={`mini-avatar avatar-tone-${index % 5}`}>{getPersonName(person).slice(0, 1).toUpperCase()}</span>
                          <strong>{getPersonName(person)}</strong>
                          <small>{personIsLiving(person) ? t.living : t.deceased}</small>
                        </button>
                      ))}
                    </div>
                  )}
                  {people.length === 0 && canContribute && (
                    <button className="panel-empty-link" onClick={() => setView("people")} type="button">{t.addPerson}<span aria-hidden="true">→</span></button>
                  )}
                </section>

                <section className="vault-panel overview-stories">
                  <div className="panel-heading">
                    <div><span className="section-kicker">02 / {t.stories}</span><h3>{t.recentStories}</h3></div>
                    <button className="quiet-link" onClick={() => setView("stories")} type="button">{t.viewAll}<span aria-hidden="true">→</span></button>
                  </div>
                  {stories.length === 0 ? <EmptyState title={t.noRecentStories} icon="♫" /> : (
                    <div className="recent-story-list">
                      {stories.slice(0, 3).map((story) => (
                        <button className="recent-story" key={story.id} onClick={() => setView("stories")} type="button">
                          <span className="story-glyph" aria-hidden="true">♫</span>
                          <span><strong>{story.title}</strong><small>{dateLabel(story.created_at, language)}</small></span>
                          <span className="story-arrow" aria-hidden="true">↗</span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              </div>
              <section className="vault-panel timeline-peek">
                <div className="panel-heading">
                  <div><span className="section-kicker">03 / {t.places}</span><h3>{t.familyTimeline}</h3></div>
                  <button className="quiet-link" onClick={() => setView("places")} type="button">{t.viewAll}<span aria-hidden="true">→</span></button>
                </div>
                {events.length === 0
                  ? <EmptyState title={t.noEvents} icon="⌖" />
                  : <EventList events={events.slice(0, 3)} language={language} />}
              </section>
            </div>
          )}

          {view === "tree" && (
            <div className="tree-page">
              <section className="vault-panel tree-panel">
                <TreeCanvas
                  people={people}
                  relationships={relationships}
                  selectedId={selectedPersonId}
                  onSelect={setSelectedPersonId}
                  labels={{
                    all: t.all,
                    ancestors: t.ancestors,
                    descendants: t.descendants,
                    hourglass: t.hourglass,
                    choosePerson: t.choosePerson,
                    zoomIn: t.zoomIn,
                    zoomOut: t.zoomOut,
                    resetZoom: t.resetZoom,
                    emptyTitle: t.emptyTreeTitle,
                    emptyDescription: t.emptyTreeDescription,
                    born: t.born,
                    living: t.living,
                    deceased: t.deceased,
                    treeLabel: t.treeLabel,
                  }}
                />
              </section>
              {canContribute && people.length > 1 && (
                <details className="vault-panel add-relationship-panel">
                  <summary><span className="summary-plus">＋</span>{t.addConnection}</summary>
                  <p>{t.relationshipDirection}</p>
                  <form className="vault-form relationship-form" onSubmit={(event) => submit(event, addRelationship)}>
                    <label><span>{t.relationshipFrom}</span>
                      <select onChange={(event) => setRelationshipFrom(event.target.value)} required value={relationshipFrom}>
                        <option value="" />
                        {people.map((person) => <option key={person.id} value={person.id}>{getPersonName(person)}</option>)}
                      </select>
                    </label>
                    <label><span>{t.relationshipType}</span>
                      <select onChange={(event) => setRelationshipType(event.target.value as typeof relationshipType)} value={relationshipType}>
                        {relationshipTypes.map((type) => <option key={type} value={type}>{t[type]}</option>)}
                      </select>
                    </label>
                    <label><span>{t.relationshipTo}</span>
                      <select onChange={(event) => setRelationshipTo(event.target.value)} required value={relationshipTo}>
                        <option value="" />
                        {people.map((person) => <option key={person.id} value={person.id}>{getPersonName(person)}</option>)}
                      </select>
                    </label>
                    <button className="secondary-button" disabled={busy} type="submit">{t.addConnection}</button>
                  </form>
                </details>
              )}
              {selectedPerson && <PersonSummary
                person={selectedPerson}
                relationships={profileRelationships}
                people={people}
                labels={t}
                language={language}
                onOpen={() => setShowPersonProfile(true)}
              />}
            </div>
          )}

          {view === "people" && (
            <div className="people-page">
              <div className="content-toolbar">
                <label className="inline-search">
                  <span aria-hidden="true">⌕</span>
                  <input onChange={(event) => setSearch(event.target.value)} placeholder={t.searchPeople} value={search} />
                </label>
                {canContribute && <span className="results-count">{filteredPeople.length} {t.items}</span>}
              </div>
              {canContribute && (
                <details
                  className="vault-panel create-record-panel"
                  onToggle={(event) => setPersonFormOpen(event.currentTarget.open)}
                  open={personFormOpen}
                >
                  <summary><span className="summary-plus">＋</span>{t.addPerson}</summary>
                  <PersonForm
                    form={personForm}
                    labels={t}
                    busy={busy}
                    onChange={setPersonForm}
                    onSubmit={(event) => submit(event, addPerson)}
                  />
                </details>
              )}
              {filteredPeople.length === 0 ? <EmptyState title={searchTerm ? t.noResults : t.noPeople} icon="◉" /> : (
                <div className="person-card-grid">
                  {filteredPeople.map((person, index) => (
                    <button
                      className="person-tile"
                      key={person.id}
                      onClick={() => {
                        setSelectedPersonId(person.id);
                        setShowPersonProfile(true);
                      }}
                      type="button"
                    >
                      <span className={`person-tile-avatar avatar-tone-${index % 5}`}>
                        {getPersonName(person).slice(0, 1).toUpperCase()}
                      </span>
                      <span className="person-tile-status">
                        <i className={personIsLiving(person) ? "status-dot living" : "status-dot deceased"} />
                        {personIsLiving(person) ? t.living : t.deceased}
                      </span>
                      <strong>{getPersonName(person)}</strong>
                      <small>{person.birth_date ? `${t.born} ${dateLabel(person.birth_date, language)}` : t.profile}</small>
                      <span className="person-tile-footer">
                        {person.linked_user_id ? t.linkedMember : t.unclaimed}
                        <span aria-hidden="true">↗</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {view === "stories" && (
            <div className="archive-page">
              {canContribute && (
                <details className="vault-panel create-record-panel">
                  <summary><span className="summary-plus">＋</span>{t.newStory}</summary>
                  <form className="vault-form archive-form" onSubmit={(event) => submit(event, addStory)}>
                    <label><span>{t.storyName}</span>
                      <input onChange={(event) => setStoryForm({ ...storyForm, title: event.target.value })} required value={storyForm.title} />
                    </label>
                    <label><span>{t.storyBody}</span>
                      <textarea onChange={(event) => setStoryForm({ ...storyForm, body: event.target.value })} required rows={5} value={storyForm.body} />
                    </label>
                    <div className="form-two-columns">
                      <label><span>{t.storyLanguage}</span>
                        <select onChange={(event) => setStoryForm({ ...storyForm, language: event.target.value })} value={storyForm.language}>
                          <option value="en">English</option><option value="sw">Kiswahili</option>
                        </select>
                      </label>
                      <label><span>{t.linkedPeople}</span>
                        <select
                          multiple
                          onChange={(event) => setStoryForm({
                            ...storyForm,
                            personIds: Array.from(event.target.selectedOptions, (option) => option.value),
                          })}
                          value={storyForm.personIds}
                        >
                          {people.map((person) => <option key={person.id} value={person.id}>{getPersonName(person)}</option>)}
                        </select>
                      </label>
                    </div>
                    <button className="primary-button form-submit" disabled={busy} type="submit">{t.saveStory}<span aria-hidden="true">→</span></button>
                  </form>
                </details>
              )}
              {filteredStories.length === 0 ? <EmptyState title={searchTerm ? t.noResults : t.noStories} icon="♫" /> : (
                <div className="story-card-grid">
                  {filteredStories.map((story, index) => (
                    <article className={`story-card story-tone-${index % 3}`} key={story.id}>
                      <div className="story-card-art" aria-hidden="true"><span>{index % 2 === 0 ? "♫" : "✳"}</span><i /></div>
                      <div className="story-card-body">
                        <div className="story-card-meta">
                          <span>{story.language === "sw" ? "Kiswahili" : "English"}</span>
                          <time>{dateLabel(story.created_at, language)}</time>
                        </div>
                        <h3>{story.title}</h3>
                        <p>{story.body}</p>
                        {story.linked_person_ids.length > 0 && (
                          <div className="story-people">
                            {story.linked_person_ids.slice(0, 3).map((id) => {
                              const person = people.find((entry) => entry.id === id);
                              return person ? <span key={id}>{getPersonName(person)}</span> : null;
                            })}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {view === "traditions" && (
            <div className="archive-page">
              {canContribute && (
                <details className="vault-panel create-record-panel">
                  <summary><span className="summary-plus">＋</span>{t.newTradition}</summary>
                  <form className="vault-form archive-form" onSubmit={(event) => submit(event, addTradition)}>
                    <div className="form-two-columns">
                      <label><span>{t.traditionTitle}</span>
                        <input onChange={(event) => setTraditionForm({ ...traditionForm, title: event.target.value })} required value={traditionForm.title} />
                      </label>
                      <label><span>{t.traditionType}</span>
                        <select onChange={(event) => setTraditionForm({ ...traditionForm, category: event.target.value })} value={traditionForm.category}>
                          {(["custom", "recipe", "ceremony", "proverb", "migration", "other"] as const).map((type) => (
                            <option key={type} value={type}>{t[type]}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label><span>{t.traditionDescription}</span>
                      <textarea onChange={(event) => setTraditionForm({ ...traditionForm, description: event.target.value })} required rows={4} value={traditionForm.description} />
                    </label>
                    <label className="language-select"><span>{t.traditionLanguage}</span>
                      <select onChange={(event) => setTraditionForm({ ...traditionForm, language: event.target.value })} value={traditionForm.language}>
                        <option value="en">English</option><option value="sw">Kiswahili</option>
                      </select>
                    </label>
                    <button className="primary-button form-submit" disabled={busy} type="submit">{t.saveTradition}<span aria-hidden="true">→</span></button>
                  </form>
                </details>
              )}
              {filteredTraditions.length === 0 ? <EmptyState title={searchTerm ? t.noResults : t.noTraditions} icon="✳" /> : (
                <div className="tradition-grid">
                  {filteredTraditions.map((tradition, index) => (
                    <article className={`tradition-card tradition-tone-${index % 4}`} key={tradition.id}>
                      <span className="tradition-category">{t[tradition.category as keyof typeof t] ?? t.other}</span>
                      <span className="tradition-symbol" aria-hidden="true">{["✳", "◌", "❋", "⌘"][index % 4]}</span>
                      <h3>{tradition.title}</h3>
                      <p>{tradition.description}</p>
                      <div className="tradition-card-footer">
                        <span>{tradition.language === "sw" ? "Kiswahili" : "English"}</span>
                        <time>{dateLabel(tradition.created_at, language)}</time>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {view === "places" && (
            <div className="places-page">
              {canContribute && (
                <details className="vault-panel create-record-panel">
                  <summary><span className="summary-plus">＋</span>{t.addEvent}</summary>
                  <form className="vault-form archive-form" onSubmit={(event) => submit(event, addEvent)}>
                    <label><span>{t.eventTitle}</span>
                      <input onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} required value={eventForm.title} />
                    </label>
                    <div className="form-two-columns">
                      <label><span>{t.eventDate}</span>
                        <input onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })} type="date" value={eventForm.date} />
                      </label>
                      <label><span>{t.eventPlace}</span>
                        <input onChange={(event) => setEventForm({ ...eventForm, place: event.target.value })} value={eventForm.place} />
                      </label>
                    </div>
                    <label><span>{t.eventDescription}</span>
                      <textarea onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })} rows={3} value={eventForm.description} />
                    </label>
                    <div className="form-two-columns">
                      <label><span>{t.latitude}</span>
                        <input max="90" min="-90" onChange={(event) => setEventForm({ ...eventForm, latitude: event.target.value })} step="any" type="number" value={eventForm.latitude} />
                      </label>
                      <label><span>{t.longitude}</span>
                        <input max="180" min="-180" onChange={(event) => setEventForm({ ...eventForm, longitude: event.target.value })} step="any" type="number" value={eventForm.longitude} />
                      </label>
                    </div>
                    <button className="primary-button form-submit" disabled={busy} type="submit">{t.saveEvent}<span aria-hidden="true">→</span></button>
                  </form>
                </details>
              )}
              {filteredEvents.length === 0 ? <EmptyState title={searchTerm ? t.noResults : t.noPlaces} icon="⌖" /> : (
                <div className="places-layout">
                  <section className="vault-panel event-timeline">
                    <div className="panel-heading">
                      <div><span className="section-kicker">01 / {t.places}</span><h3>{t.familyTimeline}</h3></div>
                    </div>
                    <EventList events={filteredEvents} language={language} />
                  </section>
                  <section className="vault-panel coordinate-panel">
                    <div className="panel-heading">
                      <div><span className="section-kicker">02 / {t.locations}</span><h3>{t.coordinates}</h3></div>
                    </div>
                    {filteredEvents.some((event) => event.latitude !== null && event.longitude !== null) ? (
                      <>
                        <div className="coordinate-map" role="img" aria-label={t.coordinates}>
                          <div className="map-grid" />
                          {filteredEvents.filter((event) => event.latitude !== null && event.longitude !== null).map((event) => (
                            <span
                              className="map-point"
                              key={event.id}
                              style={{
                                left: `${((event.longitude! + 180) / 360) * 100}%`,
                                top: `${((90 - event.latitude!) / 180) * 100}%`,
                              }}
                              title={`${event.title}${event.place ? ` · ${event.place}` : ""}`}
                            />
                          ))}
                        </div>
                        <ul className="map-place-list">
                          {filteredEvents.filter((event) => event.latitude !== null && event.longitude !== null).map((event) => (
                            <li key={event.id}><i /><span>{event.place || event.title}</span><small>{event.latitude?.toFixed(2)}, {event.longitude?.toFixed(2)}</small></li>
                          ))}
                        </ul>
                      </>
                    ) : <p className="empty-note">{t.noCoordinates}</p>}
                  </section>
                </div>
              )}
            </div>
          )}

          {view === "approvals" && (
            <div className="approval-page">
              <div className="approval-intro-card">
                <span className="approval-seal" aria-hidden="true">◈</span>
                <div><strong>{t.approvalTitle}</strong><p>{t.approvalDescription}</p></div>
                <span className={`eligibility-pill ${canVote ? "eligible" : ""}`}>
                  {canVote ? t.eligible : t.notEligible}
                </span>
                {!canVote && (
                  <button className="find-profile-link" onClick={() => setView("people")} type="button">
                    {t.findProfile}<span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
              <p className="approval-rule">{t.approvalRule}</p>
              {!canVote && (
                <details className="vault-panel create-record-panel voting-profile-panel">
                  <summary><span className="summary-plus">＋</span>{t.votingProfile}</summary>
                  <form className="vault-form" onSubmit={(event) => submit(event, saveProfileBirthDate)}>
                    <label><span>{t.accountBirthDate}</span>
                      <input
                        onChange={(event) => setProfileBirthDate(event.target.value)}
                        type="date"
                        value={profileBirthDate}
                      />
                    </label>
                    <p className="profile-date-help">{t.accountBirthDateHelp}</p>
                    {profileMessage && <p className="form-message form-success" role="status">{profileMessage}</p>}
                    <button className="secondary-button" disabled={busy || !profileBirthDate} type="submit">{t.saveProfile}</button>
                  </form>
                </details>
              )}
              {requests.length === 0 ? <EmptyState title={t.noRequests} icon="◈" /> : (
                <div className="approval-list">
                  {requests.map((request) => (
                    <article className="approval-card" key={request.id}>
                      <div className="approval-card-main">
                        <div className="approval-avatar">{request.candidate_name.slice(0, 1).toUpperCase()}</div>
                        <div className="approval-candidate">
                          <div className="approval-card-title">
                            <h3>{request.candidate_name}</h3>
                            <span className={`approval-status status-${request.status}`}>
                              {t[request.status as keyof typeof t] ?? request.status}
                            </span>
                          </div>
                          <p>{request.relationship_to_family}</p>
                          <p className="approval-reason">{request.reason}</p>
                          <small>{t.expires} {dateLabel(request.expires_at, language)}</small>
                        </div>
                      </div>
                      {request.status === "pending" && canVote && (
                        <div className="approval-actions" role="group" aria-label={t.vote}>
                          {(["approve", "decline", "abstain"] as const).map((choice) => (
                            <button
                              aria-pressed={votes[request.id] === choice}
                              className={`vote-button ${votes[request.id] === choice ? "selected" : ""}`}
                              key={choice}
                              onClick={() => void runAction(() => castVote(request.id, choice))}
                              type="button"
                            >
                              {votes[request.id] === choice && <span aria-hidden="true">✓</span>}{t[choice]}
                            </button>
                          ))}
                        </div>
                      )}
                      {request.status === "pending" && !canVote && (
                        <p className="ineligible-note">{t.notEligible}</p>
                      )}
                    </article>
                  ))}
                </div>
              )}
              {role !== "viewer" && (
                <details className="vault-panel create-record-panel propose-viewer-panel">
                  <summary><span className="summary-plus">＋</span>{t.requestViewer}</summary>
                  <form className="vault-form archive-form" onSubmit={(event) => submit(event, proposeViewer)}>
                    <label><span>{t.candidateName}</span>
                      <input onChange={(event) => setCandidateName(event.target.value)} required value={candidateName} />
                    </label>
                    <div className="form-two-columns">
                      <label><span>{t.candidateEmail}</span>
                        <input autoComplete="email" onChange={(event) => setCandidateEmail(event.target.value)} type="email" value={candidateEmail} />
                      </label>
                      <label><span>{t.candidatePhone}</span>
                        <input autoComplete="tel" onChange={(event) => setCandidatePhone(event.target.value)} type="tel" value={candidatePhone} />
                      </label>
                    </div>
                    <label><span>{t.candidateRelation}</span>
                      <input onChange={(event) => setCandidateRelation(event.target.value)} required value={candidateRelation} />
                    </label>
                    <label><span>{t.candidateReason}</span>
                      <textarea onChange={(event) => setCandidateReason(event.target.value)} required rows={3} value={candidateReason} />
                    </label>
                    <button className="primary-button form-submit" disabled={busy} type="submit">{t.propose}<span aria-hidden="true">→</span></button>
                  </form>
                </details>
              )}
            </div>
          )}
        </div>
      </div>

      {showPersonProfile && selectedPerson && (
        <div className="profile-modal-backdrop" onClick={() => setShowPersonProfile(false)} role="presentation">
          <section
            aria-labelledby="profile-modal-title"
            aria-modal="true"
            className="profile-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button className="modal-close" onClick={() => setShowPersonProfile(false)} type="button" aria-label={t.close}>×</button>
            <div className="profile-modal-cover"><span>✳</span></div>
            <div className="profile-modal-body">
              <span className="profile-large-avatar">{getPersonName(selectedPerson).slice(0, 1).toUpperCase()}</span>
              <span className="profile-state">{personIsLiving(selectedPerson) ? t.living : t.deceased}</span>
              <h2 id="profile-modal-title">{getPersonName(selectedPerson)}</h2>
              {(selectedPerson.birth_date || selectedPerson.death_date) && (
                <p className="profile-dates">
                  {selectedPerson.birth_date && `${t.born} ${dateLabel(selectedPerson.birth_date, language)}`}
                  {selectedPerson.birth_date && selectedPerson.death_date && " — "}
                  {selectedPerson.death_date && `${t.died} ${dateLabel(selectedPerson.death_date, language)}`}
                </p>
              )}
              {selectedPerson.bio && <p className="profile-bio">{selectedPerson.bio}</p>}
              <div className="profile-facts">
                {selectedPerson.career && <div><span>{t.career}</span><p>{selectedPerson.career}</p></div>}
                {selectedPerson.cultural_notes && <div><span>{t.culturalNotes}</span><p>{selectedPerson.cultural_notes}</p></div>}
              </div>
              <div className="profile-relationships">
                <h3>{t.relationships}</h3>
                {profileRelationships.length === 0 ? <p>{t.noRelationships}</p> : profileRelationships.map((relationship) => {
                  const linkedId = relationship.from_person_id === selectedPerson.id
                    ? relationship.to_person_id
                    : relationship.from_person_id;
                  const linkedPerson = people.find((person) => person.id === linkedId);
                  return (
                    <div className="profile-relation-row" key={relationship.id}>
                      <span className="relation-symbol">↔</span>
                      <span>{linkedPerson ? getPersonName(linkedPerson) : "—"}</span>
                      <small>{t[relationship.type as keyof typeof t] ?? relationship.type}</small>
                    </div>
                  );
                })}
              </div>
              {!selectedPerson.linked_user_id && (
                <button className="secondary-button claim-profile-button" onClick={() => void runAction(() => claimPerson(selectedPerson.id))} type="button">
                  {t.claim}
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </section>
  );

}

function EmptyState({ title, icon }: { title: string; icon: string }) {
  return (
    <div className="vault-empty-state">
      <span aria-hidden="true">{icon}</span>
      <p>{title}</p>
    </div>
  );
}

function PersonForm({
  form,
  labels,
  busy,
  onChange,
  onSubmit,
}: {
  form: typeof emptyPersonForm;
  labels: typeof workspaceCopy.en | typeof workspaceCopy.sw;
  busy: boolean;
  onChange: (value: typeof emptyPersonForm) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form className="vault-form person-entry-form" onSubmit={onSubmit}>
      <div className="form-two-columns">
        <label><span>{labels.personPreferred}</span>
          <input onChange={(event) => onChange({ ...form, preferred: event.target.value })} value={form.preferred} />
        </label>
        <label><span>{labels.givenNames}</span>
          <input onChange={(event) => onChange({ ...form, given: event.target.value })} value={form.given} />
        </label>
        <label><span>{labels.familyNames}</span>
          <input onChange={(event) => onChange({ ...form, family: event.target.value })} value={form.family} />
        </label>
        <label><span>{labels.clanNames}</span>
          <input onChange={(event) => onChange({ ...form, clan: event.target.value })} value={form.clan} />
        </label>
        <label><span>{labels.patronymicNames}</span>
          <input onChange={(event) => onChange({ ...form, patronymic: event.target.value })} value={form.patronymic} />
        </label>
        <label><span>{labels.otherNames}</span>
          <input onChange={(event) => onChange({ ...form, otherNames: event.target.value })} value={form.otherNames} />
        </label>
        <label><span>{labels.birthDate}</span>
          <input onChange={(event) => onChange({ ...form, birthDate: event.target.value })} type="date" value={form.birthDate} />
        </label>
        <label><span>{labels.deathDate}</span>
          <input onChange={(event) => onChange({ ...form, deathDate: event.target.value })} type="date" value={form.deathDate} />
        </label>
      </div>
      <label><span>{labels.bio}</span>
        <textarea onChange={(event) => onChange({ ...form, bio: event.target.value })} rows={3} value={form.bio} />
      </label>
      <div className="form-two-columns">
        <label><span>{labels.career}</span>
          <input onChange={(event) => onChange({ ...form, career: event.target.value })} value={form.career} />
        </label>
        <label><span>{labels.culturalNotes}</span>
          <input onChange={(event) => onChange({ ...form, culturalNotes: event.target.value })} value={form.culturalNotes} />
        </label>
      </div>
      <div className="form-actions">
        <button className="primary-button" disabled={busy || (!form.preferred.trim() && !form.given.trim() && !form.family.trim())} type="submit">
          {labels.savePerson}<span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}

function PersonSummary({
  person,
  relationships,
  people,
  labels,
  language,
  onOpen,
}: {
  person: Person;
  relationships: Relationship[];
  people: Person[];
  labels: typeof workspaceCopy.en | typeof workspaceCopy.sw;
  language: "en" | "sw";
  onOpen: () => void;
}) {
  return (
    <section className="vault-panel selected-person-summary">
      <div className="selected-person-mark">{getPersonName(person).slice(0, 1).toUpperCase()}</div>
      <div className="selected-person-copy">
        <span className="section-kicker">{labels.profile}</span>
        <h3>{getPersonName(person)}</h3>
        <p>{person.birth_date ? `${labels.born} ${dateLabel(person.birth_date, language)}` : labels.profile}</p>
        <div className="selected-connections">
          {relationships.slice(0, 4).map((relationship) => {
            const linkedId = relationship.from_person_id === person.id
              ? relationship.to_person_id
              : relationship.from_person_id;
            const linkedPerson = people.find((entry) => entry.id === linkedId);
            return linkedPerson ? <span key={relationship.id}>{getPersonName(linkedPerson)}</span> : null;
          })}
          {relationships.length === 0 && <small>{labels.noRelationships}</small>}
        </div>
      </div>
      <button className="quiet-link" onClick={onOpen} type="button">{labels.profile}<span aria-hidden="true">↗</span></button>
    </section>
  );
}

function EventList({ events, language }: { events: FamilyEvent[]; language: "en" | "sw" }) {
  return (
    <ol className="event-list">
      {events.map((event) => (
        <li key={event.id}>
          <span className="event-date">{dateLabel(event.event_date, language) || "—"}</span>
          <span className="event-marker" />
          <div className="event-copy">
            <strong>{event.title}</strong>
            {event.place && <small>{event.place}</small>}
            {event.description && <p>{event.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
