"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";

type Profile = {
  name: string;
  handle: string;
  location: string;
  bio: string;
};

type RecordItem = {
  exercise: string;
  value: string;
  detail: string;
  date: string;
  progress: number;
};

type Sport = {
  name: string;
  short: string;
  icon: string;
  accent: string;
  records: RecordItem[];
};

const sports: Sport[] = [
  {
    name: "Musculação",
    short: "MUS",
    icon: "M",
    accent: "#f4f4f2",
    records: [
      { exercise: "Supino reto", value: "122 kg", detail: "1 repetição", date: "18 JUL 2026", progress: 86 },
      { exercise: "Leg press", value: "340 kg", detail: "8 repetições", date: "02 JUL 2026", progress: 92 },
      { exercise: "Remada curvada", value: "110 kg", detail: "5 repetições", date: "21 JUN 2026", progress: 78 },
      { exercise: "Rosca direta", value: "44 kg", detail: "6 repetições", date: "09 JUN 2026", progress: 64 },
    ],
  },
  {
    name: "Powerlifting",
    short: "PWR",
    icon: "P",
    accent: "#b8ff36",
    records: [
      { exercise: "Agachamento", value: "170 kg", detail: "1RM · competição", date: "12 MAI 2026", progress: 82 },
      { exercise: "Supino", value: "120 kg", detail: "1RM · competição", date: "12 MAI 2026", progress: 80 },
      { exercise: "Levantamento terra", value: "205 kg", detail: "1RM · competição", date: "12 MAI 2026", progress: 91 },
    ],
  },
  {
    name: "Corrida",
    short: "RUN",
    icon: "R",
    accent: "#82d8ff",
    records: [
      { exercise: "5 quilômetros", value: "21:38", detail: "Ritmo 4:19 /km", date: "28 JUN 2026", progress: 76 },
      { exercise: "10 quilômetros", value: "45:12", detail: "Ritmo 4:31 /km", date: "17 ABR 2026", progress: 71 },
      { exercise: "Meia maratona", value: "1:42:06", detail: "Ritmo 4:50 /km", date: "23 MAR 2026", progress: 68 },
    ],
  },
  {
    name: "Calistenia",
    short: "CAL",
    icon: "C",
    accent: "#c9a7ff",
    records: [
      { exercise: "Barra fixa", value: "24 reps", detail: "Pegada pronada", date: "08 JUL 2026", progress: 88 },
      { exercise: "Muscle-up", value: "8 reps", detail: "Execução estrita", date: "25 JUN 2026", progress: 72 },
      { exercise: "Prancha", value: "4:10", detail: "Tempo contínuo", date: "01 JUN 2026", progress: 84 },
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

export default function Home() {
  const [activeSport, setActiveSport] = useState(sports[0].name);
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

  const sport = useMemo(
    () => sports.find((item) => item.name === activeSport) ?? sports[0],
    [activeSport],
  );

  const outfitColor = outfits.find((item) => item.id === outfit)?.color ?? "#b8ff36";

  useEffect(() => {
    if (!isEditing) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsEditing(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isEditing]);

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
                  key={item.name}
                  type="button"
                  onClick={() => {
                    setActiveSport(item.name);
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
          <div><strong>04</strong><span>MODALIDADES</span></div>
          <div><strong>13</strong><span>RECORDES ATIVOS</span></div>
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
            <p className="section-copy">Resultados pessoais organizados por modalidade. Cada número conta uma parte da jornada.</p>
          </div>

          <div className="sport-tabs" role="tablist" aria-label="Filtrar marcos por modalidade">
            {sports.map((item) => (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={activeSport === item.name}
                className={activeSport === item.name ? "active" : ""}
                onClick={() => setActiveSport(item.name)}
                style={{ "--sport-accent": item.accent } as React.CSSProperties}
              >
                <span>{item.icon}</span>
                <span><small>{item.short} /</small>{item.name}</span>
                <i aria-hidden="true">↗</i>
              </button>
            ))}
          </div>

          <div className="records-head">
            <div>
              <span className="sport-index">{String(sports.findIndex((item) => item.name === sport.name) + 1).padStart(2, "0")}</span>
              <div><small>MODALIDADE SELECIONADA</small><h3>{sport.name}</h3></div>
            </div>
            <span>{sport.records.length} MARCOS</span>
          </div>

          <div className="records-grid" role="tabpanel">
            {sport.records.map((record, index) => (
              <article className="record-card" key={sport.name + "-" + record.exercise}>
                <div className="record-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>RECORDE PESSOAL</span>
                </div>
                <h4>{record.exercise}</h4>
                <div className="record-value">{record.value}</div>
                <p>{record.detail}</p>
                <div className="record-meter"><span style={{ width: record.progress + "%", backgroundColor: sport.accent }} /></div>
                <div className="record-date"><span>REGISTRADO</span><time>{record.date}</time></div>
              </article>
            ))}
          </div>

          <div className="milestone-banner">
            <span className="milestone-mark">PR</span>
            <div><small>ÚLTIMO DESTAQUE</small><strong>Novo recorde no leg press</strong><p>+20 kg desde o último ciclo de treino.</p></div>
            <div className="milestone-number">340 <span>KG</span></div>
          </div>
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
    </main>
  );
}
