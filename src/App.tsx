import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Bookmark,
  ChevronDown,
  Cpu,
  Maximize2,
  Terminal,
  Wallet,
  X,
} from 'lucide-react';
import {
  CONTACT_LINKS,
  ContactLinkItem,
  IDENTITY,
  INDUSTRIAL_DESIGN,
  MILESTONES,
  MilestoneItem,
  PROJECTS,
  ProjectItem,
} from './data/portfolio';
import { createGlitchSequencer } from './components/GlitchText';
import CustomPointer from './components/CustomPointer';
import SelectionOverlay from './components/SelectionOverlay';
import PlasticFlower from './components/PlasticFlower';
import ExpandButton from './components/ExpandButton';
import ProjectPreview from './components/ProjectPreview';

function ProjectIcon({
  id,
  delayMs,
  expanded,
}: {
  id: ProjectItem['id'];
  delayMs: number;
  expanded: boolean;
}) {
  const style = {
    '--d': `${delayMs}ms`,
    transform: expanded ? 'scale(1.08)' : undefined,
  } as React.CSSProperties;

  if (id === 'trovio') return <Bookmark aria-hidden="true" className="portfolio-icon" style={style} />;
  if (id === 'aura') return <Cpu aria-hidden="true" className="portfolio-icon" style={style} />;
  if (id === 'budget-buddy') return <Wallet aria-hidden="true" className="portfolio-icon" style={style} />;
  return <Terminal aria-hidden="true" className="portfolio-icon" style={style} />;
}

export default function App() {
  const [openProjectId, setOpenProjectId] = useState<ProjectItem['id'] | null>(null);
  const [openMilestoneId, setOpenMilestoneId] = useState<MilestoneItem['id'] | null>(null);
  const [placeholderNotice, setPlaceholderNotice] = useState<string | null>(null);
  const [lightboxCert, setLightboxCert] = useState<{
    imageUrl: string;
    pdfUrl?: string;
    registrationNumber: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxCert(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxCert]);

  // Memoize the entire initial chromatic glitch-reveal choreography so interactive
  // state toggles never re-trigger the page-load character entrance animation.
  const glitch = useMemo(() => {
    const seq = createGlitchSequencer({ start: 120, step: 1.45, jitter: 30 });

    const name = seq(IDENTITY.name);
    const navProjects = seq('Projects');
    const navMilestones = seq('Milestones');
    const navAbout = seq('About');
    const navElsewhere = seq('Elsewhere');

    const headline = seq(IDENTITY.headline);
    const intro = seq(` ${IDENTITY.introLine1} ${IDENTITY.introLine2}`);
    const ctaLead = seq('Curi');
    const ctaTail = seq('us? →');

    const projectsLabel = seq('Projects');
    const projectRows = PROJECTS.map((p) => {
      const title = seq(p.name, 'portfolio-title');
      const what = seq(p.shortWhat, 'portfolio-what');
      const iconDelay = seq.at();
      return { id: p.id, title, what, iconDelay };
    });

    const milestonesLabel = seq('Recognition & Milestones');
    const milestoneRows = MILESTONES.map((m) => {
      const indexNode = seq(m.index, 'portfolio-milestone-index');
      const title = seq(m.title, 'portfolio-title');
      const subtitle = seq(m.subtitle, 'portfolio-what');
      const iconDelay = seq.at();
      return { id: m.id, indexNode, title, subtitle, iconDelay };
    });

    const aboutLabel = seq('About');
    const aboutBody = seq(IDENTITY.about);

    const elsewhereLabel = seq('Elsewhere');
    const contactItems = CONTACT_LINKS.map((link) => ({
      id: link.id,
      node: seq(link.label),
    }));

    return {
      name,
      navProjects,
      navMilestones,
      navAbout,
      navElsewhere,
      headline,
      intro,
      ctaLead,
      ctaTail,
      projectsLabel,
      projectRows,
      milestonesLabel,
      milestoneRows,
      aboutLabel,
      aboutBody,
      elsewhereLabel,
      contactItems,
    };
  }, []);

  const handleToggleProject = (id: ProjectItem['id']) => {
    setOpenProjectId((prev) => (prev === id ? null : id));
  };

  const handleToggleMilestone = (id: MilestoneItem['id']) => {
    setOpenMilestoneId((prev) => (prev === id ? null : id));
  };

  const handleExpandCta = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('projects');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setOpenProjectId((prev) => prev ?? 'trovio');
  };

  const handleContactClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: ContactLinkItem
  ) => {
    if (item.isPlaceholder) {
      e.preventDefault();
      setPlaceholderNotice(
        item.placeholderHint ??
          `Placeholder link for ${item.label} — update src/data/portfolio.ts with your URL.`
      );
    } else {
      setPlaceholderNotice(null);
    }
  };

  return (
    <>
      <CustomPointer />

      <main className="portfolio-page">
        <div className="portfolio-column">
          {/* Custom blue text-selection bands + animated lollipop handles */}
          <SelectionOverlay />

          {/* Header: Name + quiet single-line anchor navigation */}
          <header className="portfolio-header">
            <h1 className="portfolio-name">{glitch.name}</h1>
            <nav aria-label="Primary sections" className="portfolio-nav">
              <a href="#projects">{glitch.navProjects}</a>
              <a href="#recognition">{glitch.navMilestones}</a>
              <a href="#about">{glitch.navAbout}</a>
              <a href="#elsewhere">{glitch.navElsewhere}</a>
            </nav>
          </header>

          {/* Compact identity introduction + signature expanding hover CTA */}
          <p className="portfolio-bio">
            <span className="portfolio-lead">{glitch.headline}</span>
            {glitch.intro}
            <br />
            <ExpandButton
              lead={glitch.ctaLead}
              tail={glitch.ctaTail}
              onClick={handleExpandCta}
            />
          </p>

          {/* PROJECTS — Exactly 4 projects with desktop Solitaire hover preview & expandable dossier */}
          <section id="projects" className="portfolio-section" aria-labelledby="heading-projects">
            <h2 id="heading-projects" className="portfolio-label">
              {glitch.projectsLabel}
            </h2>
            <ul className="portfolio-list">
              {PROJECTS.map((project, idx) => {
                const rowGlitch = glitch.projectRows[idx];
                const isOpen = openProjectId === project.id;

                return (
                  <li key={project.id}>
                    <button
                      type="button"
                      className="portfolio-row"
                      aria-expanded={isOpen}
                      aria-controls={`dossier-${project.id}`}
                      onClick={() => handleToggleProject(project.id)}
                    >
                      {rowGlitch.title}
                      {rowGlitch.what}
                      <ProjectIcon
                        id={project.id}
                        delayMs={rowGlitch.iconDelay}
                        expanded={isOpen}
                      />
                    </button>

                    {isOpen && (
                      <div id={`dossier-${project.id}`} className="dossier-panel">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <div className="text-[15px] font-medium text-[#fafafa]">
                              {project.fullName
                                ? `${project.name} — ${project.fullName}`
                                : project.name}
                            </div>
                            {(project.tagline || project.context) && (
                              <div className="mt-0.5 text-[13.5px] text-[#8c8c8c]">
                                {project.tagline ?? project.context}
                              </div>
                            )}
                          </div>
                          {project.url && project.displayUrl && (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="portfolio-inline-link inline-flex items-center gap-1 text-[13.5px] whitespace-nowrap"
                            >
                              <span>{project.displayUrl}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <p className="mt-3 text-[14px] leading-[1.6] text-[#c7c7c7]">
                          {project.description}
                        </p>

                        <div className="mt-3.5">
                          <div className="text-[13px] text-[#8c8c8c]">
                            {project.highlightsLabel}
                          </div>
                          <ul className="mt-1.5 space-y-1 text-[13.5px] leading-[1.55] text-[#d4d4d4]">
                            {project.highlights.map((item) => (
                              <li key={item} className="flex items-baseline gap-2">
                                <span aria-hidden="true" className="text-[#666666]">
                                  –
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Unboxed technology metadata separated by clean typographic dots */}
                        <div className="mt-3.5 text-[12.5px] text-[#8c8c8c]">
                          {project.technologies.map((tech, tIdx) => (
                            <React.Fragment key={tech}>
                              {tIdx > 0 && (
                                <span aria-hidden="true" className="mx-1.5 text-[#555555]">
                                  ·
                                </span>
                              )}
                              <span>{tech}</span>
                            </React.Fragment>
                          ))}
                        </div>

                        {/* Authentic product-specific inline visual preview */}
                        <ProjectPreview project={project} />

                        {project.id === 'aura' && (
                          <div className="mt-3 text-[13px] text-[#8c8c8c]">
                            Visual appearance registered under Industrial Design No.{' '}
                            <a
                              href="#recognition"
                              className="portfolio-inline-link tabular-nums"
                              onClick={() => setOpenMilestoneId('industrial-design')}
                            >
                              {INDUSTRIAL_DESIGN.registrationNumber}
                            </a>
                            .
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* RECOGNITION & MILESTONES — Numbered expandable milestones (01–05) */}
          <section
            id="recognition"
            className="portfolio-section"
            aria-labelledby="heading-recognition"
          >
            <h2 id="heading-recognition" className="portfolio-label">
              {glitch.milestonesLabel}
            </h2>

            <ol className="portfolio-list">
              {MILESTONES.map((milestone, idx) => {
                const rowGlitch = glitch.milestoneRows[idx];
                const isOpen = openMilestoneId === milestone.id;

                return (
                  <li key={milestone.id}>
                    <button
                      type="button"
                      className="portfolio-row"
                      aria-expanded={isOpen}
                      aria-controls={`milestone-${milestone.id}`}
                      onClick={() => handleToggleMilestone(milestone.id)}
                    >
                      <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="inline-flex items-baseline gap-2.5">
                          <span className="text-[13px] text-[#666666] tabular-nums">
                            {rowGlitch.indexNode}
                          </span>
                          <span className="font-medium text-[#fafafa]">
                            {rowGlitch.title}
                          </span>
                        </span>
                        <span className="text-[14px] text-[#8c8c8c] tabular-nums">
                          {rowGlitch.subtitle}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className="portfolio-icon"
                        style={{
                          '--d': `${rowGlitch.iconDelay}ms`,
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        } as React.CSSProperties}
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={`milestone-${milestone.id}`}
                        className="dossier-panel pl-0 sm:pl-[28px]"
                      >
                        {milestone.details && (
                          <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-2.5 text-[13.5px] sm:grid-cols-3">
                            {milestone.details.map((item) => (
                              <div key={item.label}>
                                <dt className="text-[12.5px] text-[#8c8c8c]">{item.label}</dt>
                                <dd className="m-0 mt-0.5 font-medium text-[#fafafa] tabular-nums">
                                  {item.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        )}

                        <p
                          className={`${
                            milestone.details ? 'mt-3.5' : 'mt-0'
                          } mb-0 text-[14px] leading-[1.6] text-[#c7c7c7]`}
                        >
                          {milestone.description}
                        </p>

                        {milestone.certificatePlaceholder && (
                          <div className="mt-5 mb-2">
                            {milestone.certificatePlaceholder.imageUrl ? (
                              <figure className="m-0 overflow-hidden rounded-[10px] border border-white/15 bg-white/[0.04] p-3 sm:p-4">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightboxCert({
                                      imageUrl: milestone.certificatePlaceholder!.imageUrl!,
                                      pdfUrl: milestone.certificatePlaceholder!.pdfUrl,
                                      registrationNumber:
                                        milestone.certificatePlaceholder!.registrationNumber,
                                    })
                                  }
                                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[6px] bg-black/25 p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                  aria-label={`Inspect Certificate of Registration of Design ${milestone.certificatePlaceholder.registrationNumber} full size`}
                                >
                                  <img
                                    src={milestone.certificatePlaceholder.imageUrl}
                                    alt={`Certificate of Registration of Design ${milestone.certificatePlaceholder.registrationNumber}`}
                                    loading="lazy"
                                    className="mx-auto max-h-[580px] w-full rounded-[4px] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                                  />
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0b162c]/85 px-2.5 py-1 text-[11.5px] font-medium text-[#fafafa] opacity-80 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                                  >
                                    <Maximize2 className="h-3 w-3" />
                                    <span>View full size</span>
                                  </span>
                                </button>
                                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-0.5 text-[12.5px] text-[#98a8c7]">
                                  <span className="tabular-nums">
                                    Certificate of Registration of Design · No.{' '}
                                    {milestone.certificatePlaceholder.registrationNumber}
                                  </span>
                                  {milestone.certificatePlaceholder.pdfUrl && (
                                    <a
                                      href={milestone.certificatePlaceholder.pdfUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="portfolio-inline-link inline-flex items-center gap-1 whitespace-nowrap text-[#d6e0f5]"
                                    >
                                      <span>Open PDF</span>
                                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                  )}
                                </figcaption>
                              </figure>
                            ) : (
                              <div className="relative flex aspect-[4/3] min-h-[240px] w-full flex-col items-center justify-center rounded-[8px] border border-dashed border-white/20 bg-[#171717] px-6 py-10 text-center sm:min-h-[300px]">
                                {/* Subtle document framing corner marks */}
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-3.5 left-3.5 h-3 w-3 border-t border-l border-white/25"
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute top-3.5 right-3.5 h-3 w-3 border-t border-r border-white/25"
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute bottom-3.5 left-3.5 h-3 w-3 border-b border-l border-white/25"
                                />
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute right-3.5 bottom-3.5 h-3 w-3 border-r border-b border-white/25"
                                />

                                <Award
                                  className="h-6 w-6 text-[#666666]"
                                  aria-hidden="true"
                                />
                                <div className="mt-3 text-[13.5px] font-medium text-[#d4d4d4]">
                                  Registration Certificate Photograph
                                </div>
                                <div className="mt-1 font-mono text-[12px] text-[#8c8c8c] tabular-nums">
                                  Reg. No. {milestone.certificatePlaceholder.registrationNumber} ·
                                  Class {milestone.certificatePlaceholder.designClass}
                                </div>
                                <p className="mt-2.5 mb-0 max-w-xs text-[12.5px] leading-relaxed text-[#6e6e6e]">
                                  Reserved space for the official registration certificate image.
                                  Add your photo path in{' '}
                                  <span className="font-mono text-[#8c8c8c]">
                                    src/data/portfolio.ts
                                  </span>
                                  .
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {milestone.relatedLinks && milestone.relatedLinks.length > 0 && (
                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px]">
                            {milestone.relatedLinks.map((link) =>
                              link.external ? (
                                <a
                                  key={link.label}
                                  href={link.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="portfolio-inline-link inline-flex items-center gap-1 whitespace-nowrap"
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                              ) : (
                                <a
                                  key={link.label}
                                  href={link.href}
                                  className="portfolio-inline-link whitespace-nowrap"
                                  onClick={() => {
                                    if (link.projectId) setOpenProjectId(link.projectId);
                                  }}
                                >
                                  {link.label}
                                </a>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          {/* ABOUT — Compact, authentic personal note matching javii.es restraint */}
          <section id="about" className="portfolio-section" aria-labelledby="heading-about">
            <h2 id="heading-about" className="portfolio-label">
              {glitch.aboutLabel}
            </h2>
            <p className="m-0 text-[#fafafa] text-pretty">{glitch.aboutBody}</p>
          </section>

          {/* ELSEWHERE — Social placeholders + live project websites */}
          <section
            id="elsewhere"
            className="portfolio-section"
            aria-labelledby="heading-elsewhere"
          >
            <h2 id="heading-elsewhere" className="portfolio-label">
              {glitch.elsewhereLabel}
            </h2>
            <ul className="portfolio-links">
              {CONTACT_LINKS.map((item, idx) => {
                const isExternalWeb = !item.isPlaceholder && item.href.startsWith('http');
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      target={isExternalWeb ? '_blank' : undefined}
                      rel={isExternalWeb ? 'noopener noreferrer' : undefined}
                      onClick={(e) => handleContactClick(e, item)}
                    >
                      {glitch.contactItems[idx].node}
                    </a>
                  </li>
                );
              })}
            </ul>
            {placeholderNotice && (
              <p className="mt-2 mb-0 text-[13px] text-[#98a8c7]" role="status">
                {placeholderNotice}
              </p>
            )}
          </section>
        </div>

        {/* Interactive 3D WebGL rotatable blue plastic flower in bottom-right corner */}
        <PlasticFlower />
      </main>

      {lightboxCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate of Registration of Design ${lightboxCert.registrationNumber}`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060d1b]/92 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightboxCert(null)}
        >
          <div
            className="flex max-h-full w-full max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between gap-4 text-[13px] text-[#c7d4ee]">
              <span className="truncate font-medium tabular-nums">
                Certificate of Registration of Design · No. {lightboxCert.registrationNumber}
              </span>
              <div className="flex shrink-0 items-center gap-3">
                {lightboxCert.pdfUrl && (
                  <a
                    href={lightboxCert.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[12px] text-[#fafafa] transition-colors hover:bg-white/[0.12]"
                  >
                    <span>Open PDF</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxCert(null)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-[#fafafa] transition-colors hover:bg-white/[0.14]"
                  aria-label="Close certificate view"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <img
              src={lightboxCert.imageUrl}
              alt={`Certificate of Registration of Design ${lightboxCert.registrationNumber}`}
              className="max-h-[84vh] w-auto max-w-full rounded-[6px] border border-white/15 object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </>
  );
}
