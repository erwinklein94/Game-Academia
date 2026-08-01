"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type Profile = {
  name: string;
  handle: string;
  location: string;
  bio: string;
};

type RecordItem = {
  id: string;
  exercise: string;
  value: string;
  detail: string;
  date: string;
  progress: number;
};

type Sport = {
  id: string;
  name: string;
  short: string;
  icon: string;
  accent: string;
  records: RecordItem[];
};

const initialSports: Sport[] = [
  {
    id: "musculacao",
    name: "Musculação",
    short: "MUS",
    icon: "M",
    accent: "#f4f4f2",
    records: [
      { id: "mus-supino", exercise: "Supino reto", value: "122 kg", detail: "1 repetição", date: "2026-07-18", progress: 86 },
      { id: "mus-legpress", exercise: "Leg press", value: "340 kg", detail: "8 repetições", date: "2026-07-02", progress: 92 },
      { id: "mus-remada", exercise: "Remada curvada", value: "110 kg", detail: "5 repetições", date: "2026-06-21", progress: 78 },
      { id: "mus-rosca", exercise: "Rosca direta", value: "44 kg", detail: "6 repetições", date: "2026-06-09", progress: 64 },
    ],
  },
  {
    id: "powerlifting",
    name: "Powerlifting",
    short: "PWR",
    icon: "P",
    accent: "#b8ff36",
    records: [
      { id: "pwr-agachamento", exercise: "Agachamento", value: "170 kg", detail: "1RM · competição", date: "2026-05-12", progress: 82 },
      { id: "pwr-supino", exercise: "Supino", value: "120 kg", detail: "1RM · competição", date: "2026-05-12", progress: 80 },
      { id: "pwr-terra", exercise: "Levantamento terra", value: "205 kg", detail: "1RM · competição", date: "2026-05-12", progress: 91 },
    ],
  },
  {
    id: "corrida",
    name: "Corrida",
    short: "RUN",
    icon: "R",
    accent: "#82d8ff",
    records: [
      { id: "run-5k", exercise: "5 quilômetros", value: "21:38", detail: "Ritmo 4:19 /km", date: "2026-06-28", progress: 76 },
      { id: "run-10k", exercise: "10 quilômetros", value: "45:12", detail: "Ritmo 4:31 /km", date: "2026-04-17", progress: 71 },
      { id: "run-meia", exercise: "Meia maratona", value: "1:42:06", detail: "Ritmo 4:50 /km", date: "2026-03-23", progress: 68 },
    ],
  },
  {
    id: "calistenia",
    name: "Calistenia",
    short: "CAL",
    icon: "C",
    accent: "#c9a7ff",
    records: [
      { id: "cal-barra", exercise: "Barra fixa", value: "24 reps", detail: "Pegada pronada", date: "2026-07-08", progress: 88 },
      { id: "cal-muscleup", exercise: "Muscle-up", value: "8 reps", detail: "Execução estrita", date: "2026-06-25", progress: 72 },
      { id: "cal-prancha", exercise: "Prancha", value: "4:10", detail: "Tempo contínuo", date: "2026-06-01", progress: 84 },
    ],
  },
];

const bodyTypes = [
  { id: "defined", label: "Definido" },
  { id: "athletic", label: "Atlético" },
  { id: "strong", label: "Forte" },
] as const;

const outfits = [
  { id: "graphite", label: "Graphite", color: "#eeeeea" },
  { id: "volt", label: "Volt", color: "#b8ff36" },
  { id: "ice", label: "Ice", color: "#82d8ff" },
] as const;

type SportDraft = Pick<Sport, "name" | "short" | "icon" | "accent">;
type RecordDraft = Omit<RecordItem, "id">;

const SPORTS_STORAGE_KEY = "vertice:sports:v1";
const emptySportDraft: SportDraft = { name: "", short: "", icon: "", accent: "#b8ff36" };
const emptyRecordDraft: RecordDraft = {
  exercise: "",
  value: "",
  detail: "",
  date: new Date().toISOString().slice(0, 10),
  progress: 50,
};

function makeId(prefix: string) {
  return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
}

function isSavedSports(value: unknown): value is Sport[] {
  return Array.isArray(value) && value.length > 0 && value.every((item) => {
    if (!item || typeof item !== "object") return false;
    const candidate = item as Partial<Sport>;
    return typeof candidate.id === "string"
      && typeof candidate.name === "string"
      && typeof candidate.short === "string"
      && typeof candidate.icon === "string"
      && typeof candidate.accent === "string"
      && Array.isArray(candidate.records);
  });
}

function formatDate(date: string) {
  const parsed = new Date(date + "T12:00:00");
  if (Number.isNaN(parsed.getTime())) return date.toUpperCase();
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed).replace(".", "").toUpperCase();
}

export default function Home() {
  const [sports, setSports] = useState<Sport[]>(initialSports);
  const [activeSport, setActiveSport] = useState(initialSports[0].id);
  const [profile, setProfile] = useState<Profile>({
    name: "Alex Ribeiro",
    handle: "@alex.rbr",
    location: "São Paulo, Brasil",
    bio: "Construindo força, constância e uma versão melhor a cada treino.",
  });
  const [draft, setDraft] = useState(profile);
  const [isEditing, setIsEditing] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [bodyType, setBodyType] = useState<(typeof bodyTypes)[number]["id"]>("athletic");
  const [outfit, setOutfit] = useState<(typeof outfits)[number]["id"]>("volt");
  const [sportsHydrated, setSportsHydrated] = useState(false);
  const [sportEditorOpen, setSportEditorOpen] = useState(false);
  const [recordEditorOpen, setRecordEditorOpen] = useState(false);
  const [editingSportId, setEditingSportId] = useState<string | null>(null);
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [sportDraft, setSportDraft] = useState<SportDraft>(emptySportDraft);
  const [recordDraft, setRecordDraft] = useState<RecordDraft>(emptyRecordDraft);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const sport = useMemo(
    () => sports.find((item) => item.id === activeSport) ?? sports[0],
    [activeSport, sports],
  );

  const outfitColor = outfits.find((item) => item.id === outfit)?.color ?? "#b8ff36";
  const totalRecords = sports.reduce((total, item) => total + item.records.length, 0);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SPORTS_STORAGE_KEY);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isSavedSports(parsed)) {
          setSports(parsed);
          setActiveSport(parsed[0].id);
        }
      }
    } catch {
      setNotice("Não foi possível recuperar os dados salvos neste dispositivo.");
    } finally {
      setSportsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!sportsHydrated) return;
    try {
      window.localStorage.setItem(SPORTS_STORAGE_KEY, JSON.stringify(sports));
    } catch {
      setNotice("O navegador bloqueou o salvamento local dos dados.");
    }
  }, [sports, sportsHydrated]);

  useEffect(() => {
    if (!isEditing && !sportEditorOpen && !recordEditorOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsEditing(false);
        setSportEditorOpen(false);
        setRecordEditorOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing, recordEditorOpen, sportEditorOpen]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (profilePhoto) URL.revokeObjectURL(profilePhoto);
    setProfilePhoto(URL.createObjectURL(file));
  }

  function openEditor() {
    setDraft(profile);
    setIsEditing(true);
  }

  function saveProfile() {
    setProfile(draft);
    setIsEditing(false);
  }

  function openNewSport() {
    setEditingSportId(null);
    setSportDraft(emptySportDraft);
    setFormError("");
    setSportEditorOpen(true);
  }

  function openSportEditor(item: Sport) {
    setEditingSportId(item.id);
    setSportDraft({ name: item.name, short: item.short, icon: item.icon, accent: item.accent });
    setFormError("");
    setSportEditorOpen(true);
  }

  function saveSport() {
    const name = sportDraft.name.trim();
    const short = sportDraft.short.trim().slice(0, 4).toUpperCase();
    const icon = sportDraft.icon.trim().slice(0, 2).toUpperCase();
    if (!name || !short || !icon) {
      setFormError("Preencha nome, abreviação e símbolo.");
      return;
    }

    if (editingSportId) {
      setSports((items) => items.map((item) => item.id === editingSportId
        ? { ...item, name, short, icon, accent: sportDraft.accent }
        : item));
      setNotice("Modalidade atualizada.");
    } else {
      const nextSport: Sport = {
        id: makeId("sport"),
        name,
        short,
        icon,
        accent: sportDraft.accent,
        records: [],
      };
      setSports((items) => [...items, nextSport]);
      setActiveSport(nextSport.id);
      setNotice("Nova modalidade adicionada.");
    }
    setSportEditorOpen(false);
  }

  function deleteSport(item: Sport) {
    if (sports.length === 1) {
      setNotice("Mantenha pelo menos uma modalidade no perfil.");
      return;
    }
    if (!window.confirm("Excluir " + item.name + " e todos os seus marcos?")) return;
    const remaining = sports.filter((candidate) => candidate.id !== item.id);
    setSports(remaining);
    if (activeSport === item.id) setActiveSport(remaining[0].id);
    setNotice("Modalidade removida.");
  }

  function openNewRecord() {
    setEditingRecordId(null);
    setRecordDraft({ ...emptyRecordDraft, date: new Date().toISOString().slice(0, 10) });
    setFormError("");
    setRecordEditorOpen(true);
  }

  function openRecordEditor(record: RecordItem) {
    setEditingRecordId(record.id);
    setRecordDraft({
      exercise: record.exercise,
      value: record.value,
      detail: record.detail,
      date: record.date,
      progress: record.progress,
    });
    setFormError("");
    setRecordEditorOpen(true);
  }

  function saveRecord() {
    const exercise = recordDraft.exercise.trim();
    const value = recordDraft.value.trim();
    if (!exercise || !value || !recordDraft.date) {
      setFormError("Preencha exercício, resultado e data.");
      return;
    }

    setSports((items) => items.map((item) => {
      if (item.id !== activeSport) return item;
      const normalized = {
        ...recordDraft,
        exercise,
        value,
        detail: recordDraft.detail.trim(),
      };
      if (editingRecordId) {
        return {
          ...item,
          records: item.records.map((record) => record.id === editingRecordId
            ? { ...normalized, id: record.id }
            : record),
        };
      }
      return { ...item, records: [...item.records, { ...normalized, id: makeId("record") }] };
    }));
    setRecordEditorOpen(false);
    setNotice(editingRecordId ? "Marco atualizado." : "Novo marco registrado.");
  }

  function deleteRecord(record: RecordItem) {
    if (!window.confirm("Excluir o marco de " + record.exercise + "?")) return;
    setSports((items) => items.map((item) => item.id === activeSport
      ? { ...item, records: item.records.filter((candidate) => candidate.id !== record.id) }
      : item));
    setNotice("Marco removido.");
  }

  return (
    <main>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar shell">
        <a className="brand" href="#inicio" aria-label="Vértice, início">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>VÉRTICE</span>
        </a>

        <nav className="main-nav" aria-label="Navegação principal">
          <a className="is-active" href="#perfil">Perfil</a>
          <span aria-disabled="true">Comunidade <small>em breve</small></span>
          <span aria-disabled="true">Desafios</span>
        </nav>

        <button className="edit-button" type="button" onClick={openEditor}>
          Editar perfil <span aria-hidden="true">↗</span>
        </button>
      </header>

      <section className="profile-hero shell" id="inicio" aria-labelledby="profile-name">
        <div className="eyebrow hero-eyebrow"><span /> ID DO ATLETA · 04/27</div>

        <div className="profile-grid" id="perfil">
          <div className="photo-column">
            <div className="photo-ring">
              <div className="profile-photo">
                {profilePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profilePhoto} alt={"Foto de " + profile.name} />
                ) : (
                  <span aria-hidden="true">AR</span>
                )}
              </div>
              <label className="photo-upload" title="Escolher foto de perfil">
                <input type="file" accept="image/*" onChange={handlePhotoChange} />
                <span aria-hidden="true">+</span>
                <span className="sr-only">Escolher foto de perfil</span>
              </label>
            </div>
            <div className="online-badge"><span /> DISPONÍVEL</div>
          </div>

          <div className="identity-column">
            <div className="identity-meta">
              <span>{profile.handle}</span>
              <span className="meta-divider" />
              <span>{profile.location}</span>
            </div>
            <h1 id="profile-name">{profile.name}</h1>
            <p className="bio">{profile.bio}</p>
            <div className="sport-chips" aria-label="Modalidades favoritas">
              {sports.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSport(item.id);
                    document.querySelector("#marcos")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>{item.name}
                </button>
              ))}
            </div>
          </div>

          <aside className="level-card" aria-label="Nível do atleta">
            <div className="level-head">
              <span>NÍVEL ATUAL</span>
              <span>78%</span>
            </div>
            <div className="level-number">27</div>
            <div className="level-progress"><span /></div>
            <div className="level-foot">
              <span>8.240 XP</span>
              <span>PRÓX. 10.500</span>
            </div>
          </aside>
        </div>

        <div className="stats-row">
          <div><strong>07</strong><span>ANOS DE TREINO</span></div>
          <div><strong>{String(sports.length).padStart(2, "0")}</strong><span>MODALIDADES</span></div>
          <div><strong>{String(totalRecords).padStart(2, "0")}</strong><span>RECORDES ATIVOS</span></div>
          <div><strong>842</strong><span>SESSÕES</span></div>
          <div className="followers"><strong>12,8K</strong><span>CONEXÕES</span></div>
        </div>
      </section>

      <section className="character-section shell" aria-labelledby="character-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span /> IDENTIDADE DIGITAL</p>
            <h2 id="character-title">Seu corpo.<br /><em>Seu personagem.</em></h2>
          </div>
          <p className="section-copy">Um reflexo visual da sua evolução. Personalize o físico e o estilo para criar uma identidade única dentro da comunidade.</p>
        </div>

        <div className="character-panel">
          <div className="character-stage" style={{ "--outfit": outfitColor } as React.CSSProperties}>
            <div className="stage-code">AVATAR / V.01</div>
            <div className="stage-axis axis-x" />
            <div className="stage-axis axis-y" />
            <div className={"character character--" + bodyType} aria-label={"Personagem com físico " + bodyType}>
              <span className="char-head" />
              <span className="char-neck" />
              <span className="char-body" />
              <span className="char-shirt-detail" />
              <span className="char-arm char-arm-left" />
              <span className="char-arm char-arm-right" />
              <span className="char-leg char-leg-left" />
              <span className="char-leg char-leg-right" />
            </div>
            <div className="stage-caption">
              <span>PERSONAGEM 01</span>
              <span>FRENTE · 00°</span>
            </div>
          </div>

          <div className="customizer">
            <div className="customizer-head">
              <span>PERSONALIZAÇÃO</span>
              <span>02 AJUSTES</span>
            </div>

            <fieldset>
              <legend><span>01</span> TIPO FÍSICO</legend>
              <div className="option-grid">
                {bodyTypes.map((item) => (
                  <button
                    className={bodyType === item.id ? "selected" : ""}
                    key={item.id}
                    type="button"
                    onClick={() => setBodyType(item.id)}
                    aria-pressed={bodyType === item.id}
                  >
                    <span className={"mini-body mini-body--" + item.id} aria-hidden="true" />
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend><span>02</span> UNIFORME</legend>
              <div className="outfit-list">
                {outfits.map((item) => (
                  <button
                    className={outfit === item.id ? "selected" : ""}
                    key={item.id}
                    type="button"
                    onClick={() => setOutfit(item.id)}
                    aria-pressed={outfit === item.id}
                  >
                    <span style={{ backgroundColor: item.color }} />
                    {item.label}
                    <i aria-hidden="true">{outfit === item.id ? "●" : "○"}</i>
                  </button>
                ))}
              </div>
            </fieldset>

            <p className="prototype-note">Mais opções de rosto, cabelo e peças serão liberadas nas próximas versões.</p>
          </div>
        </div>
      </section>

      <section className="achievements-section" id="marcos" aria-labelledby="achievements-title">
        <div className="shell">
          <div className="section-heading achievements-heading">
            <div>
              <p className="eyebrow"><span /> PERFORMANCE REGISTRADA</p>
              <h2 id="achievements-title">Marcos do atleta</h2>
            </div>
            <div className="achievements-intro">
              <p className="section-copy">Resultados pessoais organizados por modalidade. Cada número conta uma parte da jornada.</p>
              <button className="primary-action" type="button" onClick={openNewSport}>+ Nova modalidade</button>
              <span>Salvo somente neste dispositivo</span>
            </div>
          </div>

          <div className="sport-tabs" role="tablist" aria-label="Filtrar marcos por modalidade">
            {sports.map((item) => (
              <div
                key={item.id}
                className={"sport-tab" + (activeSport === item.id ? " active" : "")}
                style={{ "--sport-accent": item.accent } as React.CSSProperties}
              >
                <button
                  className="sport-select"
                  type="button"
                  role="tab"
                  aria-selected={activeSport === item.id}
                  onClick={() => setActiveSport(item.id)}
                >
                  <span>{item.icon}</span>
                  <span><small>{item.short} /</small>{item.name}</span>
                </button>
                <div className="sport-tab-tools">
                  <button type="button" onClick={() => openSportEditor(item)} aria-label={"Editar " + item.name}>Editar</button>
                  <button type="button" onClick={() => deleteSport(item)} aria-label={"Excluir " + item.name}>×</button>
                </div>
              </div>
            ))}
          </div>

          <div className="records-head">
            <div>
              <span className="sport-index">{String(sports.findIndex((item) => item.id === sport.id) + 1).padStart(2, "0")}</span>
              <div><small>MODALIDADE SELECIONADA</small><h3>{sport.name}</h3></div>
            </div>
            <div className="records-actions">
              <span>{sport.records.length} MARCOS</span>
              <button type="button" onClick={openNewRecord}>+ Novo marco</button>
            </div>
          </div>

          <div className="records-grid" role="tabpanel">
            {sport.records.map((record, index) => (
              <article className="record-card" key={record.id}>
                <div className="record-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div className="record-tools">
                    <button type="button" onClick={() => openRecordEditor(record)}>Editar</button>
                    <button type="button" onClick={() => deleteRecord(record)} aria-label={"Excluir " + record.exercise}>×</button>
                  </div>
                </div>
                <h4>{record.exercise}</h4>
                <div className="record-value">{record.value}</div>
                <p>{record.detail || "Sem observações"}</p>
                <div className="record-meter"><span style={{ width: record.progress + "%", backgroundColor: sport.accent }} /></div>
                <div className="record-date"><span>REGISTRADO</span><time dateTime={record.date}>{formatDate(record.date)}</time></div>
              </article>
            ))}
            {sport.records.length === 0 && (
              <div className="empty-records">
                <span>00</span>
                <h4>Nenhum marco registrado</h4>
                <p>Adicione o primeiro resultado desta modalidade.</p>
                <button type="button" onClick={openNewRecord}>Criar primeiro marco</button>
              </div>
            )}
          </div>

          {sport.records[0] && (
            <div className="milestone-banner">
              <span className="milestone-mark">PR</span>
              <div><small>DESTAQUE DA MODALIDADE</small><strong>{sport.records[0].exercise}</strong><p>{sport.records[0].detail || "Recorde pessoal registrado."}</p></div>
              <div className="milestone-number">{sport.records[0].value}</div>
            </div>
          )}
        </div>
      </section>

      <footer className="footer shell">
        <a className="brand footer-brand" href="#inicio"><span className="brand-mark" aria-hidden="true"><span /></span><span>VÉRTICE</span></a>
        <p>SEU PROGRESSO TEM IDENTIDADE.</p>
        <span>PROTÓTIPO 01 · 2026</span>
      </footer>

      {isEditing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsEditing(false);
        }}>
          <section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="edit-title">
            <div className="modal-head">
              <div><p className="eyebrow"><span /> PERFIL DO ATLETA</p><h2 id="edit-title">Editar informações</h2></div>
              <button type="button" onClick={() => setIsEditing(false)} aria-label="Fechar edição">×</button>
            </div>
            <label>Nome<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
            <div className="modal-row">
              <label>Usuário<input value={draft.handle} onChange={(event) => setDraft({ ...draft, handle: event.target.value })} /></label>
              <label>Localização<input value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })} /></label>
            </div>
            <label>Bio<textarea rows={3} value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })} /></label>
            <p className="local-note">Nesta versão, as alterações ficam apenas durante a visita. A persistência será conectada ao Supabase depois.</p>
            <div className="modal-actions">
              <button type="button" onClick={() => setIsEditing(false)}>Cancelar</button>
              <button className="save-button" type="button" onClick={saveProfile}>Salvar alterações</button>
            </div>
          </section>
        </div>
      )}

      {sportEditorOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSportEditorOpen(false);
        }}>
          <section className="profile-modal editor-modal" role="dialog" aria-modal="true" aria-labelledby="sport-editor-title">
            <div className="modal-head">
              <div>
                <p className="eyebrow"><span /> MODALIDADES</p>
                <h2 id="sport-editor-title">{editingSportId ? "Editar esporte" : "Nova modalidade"}</h2>
              </div>
              <button type="button" onClick={() => setSportEditorOpen(false)} aria-label="Fechar edição">×</button>
            </div>
            <label>
              Nome da modalidade
              <input
                autoFocus
                placeholder="Ex.: Natação"
                value={sportDraft.name}
                onChange={(event) => setSportDraft({ ...sportDraft, name: event.target.value })}
              />
            </label>
            <div className="modal-row compact-fields">
              <label>
                Abreviação
                <input
                  maxLength={4}
                  placeholder="NAT"
                  value={sportDraft.short}
                  onChange={(event) => setSportDraft({ ...sportDraft, short: event.target.value })}
                />
              </label>
              <label>
                Símbolo
                <input
                  maxLength={2}
                  placeholder="N"
                  value={sportDraft.icon}
                  onChange={(event) => setSportDraft({ ...sportDraft, icon: event.target.value })}
                />
              </label>
              <label className="color-field">
                Cor de destaque
                <span>
                  <input
                    type="color"
                    value={sportDraft.accent}
                    onChange={(event) => setSportDraft({ ...sportDraft, accent: event.target.value })}
                  />
                  {sportDraft.accent.toUpperCase()}
                </span>
              </label>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <p className="local-note">A modalidade e seus marcos serão salvos somente neste navegador até a integração com o Supabase.</p>
            <div className="modal-actions">
              <button type="button" onClick={() => setSportEditorOpen(false)}>Cancelar</button>
              <button className="save-button" type="button" onClick={saveSport}>Salvar modalidade</button>
            </div>
          </section>
        </div>
      )}

      {recordEditorOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setRecordEditorOpen(false);
        }}>
          <section className="profile-modal editor-modal" role="dialog" aria-modal="true" aria-labelledby="record-editor-title">
            <div className="modal-head">
              <div>
                <p className="eyebrow"><span /> {sport.name.toUpperCase()}</p>
                <h2 id="record-editor-title">{editingRecordId ? "Editar marco" : "Novo marco"}</h2>
              </div>
              <button type="button" onClick={() => setRecordEditorOpen(false)} aria-label="Fechar edição">×</button>
            </div>
            <div className="modal-row">
              <label>
                Exercício ou prova
                <input
                  autoFocus
                  placeholder="Ex.: Agachamento"
                  value={recordDraft.exercise}
                  onChange={(event) => setRecordDraft({ ...recordDraft, exercise: event.target.value })}
                />
              </label>
              <label>
                Resultado
                <input
                  placeholder="Ex.: 150 kg, 10 reps ou 21:30"
                  value={recordDraft.value}
                  onChange={(event) => setRecordDraft({ ...recordDraft, value: event.target.value })}
                />
              </label>
            </div>
            <label>
              Detalhes
              <input
                placeholder="Ex.: 1RM · competição"
                value={recordDraft.detail}
                onChange={(event) => setRecordDraft({ ...recordDraft, detail: event.target.value })}
              />
            </label>
            <div className="modal-row record-meta-fields">
              <label>
                Data
                <input
                  type="date"
                  value={recordDraft.date}
                  onChange={(event) => setRecordDraft({ ...recordDraft, date: event.target.value })}
                />
              </label>
              <label className="progress-field">
                Progresso rumo à meta <output>{recordDraft.progress}%</output>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={recordDraft.progress}
                  onChange={(event) => setRecordDraft({ ...recordDraft, progress: Number(event.target.value) })}
                  style={{ "--range-progress": recordDraft.progress + "%", "--range-color": sport.accent } as React.CSSProperties}
                />
              </label>
            </div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <p className="local-note">Use qualquer unidade no resultado: peso, repetições, distância ou tempo.</p>
            <div className="modal-actions">
              <button type="button" onClick={() => setRecordEditorOpen(false)}>Cancelar</button>
              <button className="save-button" type="button" onClick={saveRecord}>Salvar marco</button>
            </div>
          </section>
        </div>
      )}

      {notice && <div className="toast" role="status" aria-live="polite">{notice}</div>}
    </main>
  );
}
