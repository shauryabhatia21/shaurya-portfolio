"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Code2,
  Crown,
  ExternalLink,
  FolderGit2,
  Gamepad2,
  Layers,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  GitHubIcon,
  ProjectLivePreview,
} from "@/components/portfolio/brand-icons";
import {
  ElasticFilterTabs,
  ExpandableDirectorySearch,
} from "@/components/portfolio/directory-controls";
import { TechBandBackdrop } from "@/components/portfolio/tech-backdrop";
import { LiquidHeartButton } from "@/components/ui/liquid-heart-button";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import type { InspectableProject } from "@/components/portfolio/project-modal";
import {
  type ClickOrigin,
  getClickOrigin,
  handleSpotlightLeave,
  handleSpotlightMove,
} from "@/lib/interaction-utils";
import {
  CUSTOMER_WEBSITES,
  ENGINEERING_REPOS,
  FEATURED_PROJECTS,
  PROJECT_FILTERS,
  SKILL_GROUPS,
  filterEngineeringRepos,
  filterFeaturedProjects,
  type FeaturedProject,
  type ProjectCategory,
} from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

function matchesSearchQuery(
  query: string,
  parts: readonly (string | undefined)[],
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return parts.some((p) => p?.toLowerCase().includes(q));
}

export function ProjectsDirectoryAndSkills({
  onInspect,
}: {
  onInspect: (item: InspectableProject, origin?: ClickOrigin) => void;
}) {
  const [selectedCategory, setSelectedCategory] =
    React.useState<ProjectCategory>("All");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [highlightedSkill, setHighlightedSkill] = React.useState<string | null>(
    null,
  );
  const [skillTick, setSkillTick] = React.useState(0);
  const isFirstFilterRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstFilterRender.current) {
      isFirstFilterRender.current = false;
      return;
    }
    window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event("sb-refresh-scroll"));
    });
  }, [selectedCategory, searchQuery]);

  const visibleFeatured = React.useMemo(
    () =>
      filterFeaturedProjects(FEATURED_PROJECTS, selectedCategory).filter((p) =>
        matchesSearchQuery(searchQuery, [
          p.title,
          p.shortTitle,
          p.subtitle,
          p.summary,
          p.category,
          ...p.stack,
          ...p.highlights,
        ]),
      ),
    [selectedCategory, searchQuery],
  );
  const visibleRepos = React.useMemo(
    () =>
      filterEngineeringRepos(ENGINEERING_REPOS, selectedCategory).filter((r) =>
        matchesSearchQuery(searchQuery, [
          r.title,
          r.summary,
          r.category,
          ...r.stack,
          ...r.highlights,
        ]),
      ),
    [selectedCategory, searchQuery],
  );

  const isFiltered =
    selectedCategory !== "All" || searchQuery.trim().length > 0;

  const majorRepos = visibleRepos.filter((r) => !r.isCompact);
  const foundationRepos = visibleRepos.filter((r) => r.isCompact);
  const spotlightProjects = visibleFeatured.filter(
    (p) => p.isFlagship || p.isTopProject,
  );
  const standardFeatured = visibleFeatured.filter(
    (p) => !p.isFlagship && !p.isTopProject,
  );

  return (
    <section
      id="directory"
      className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-directory-bg)] text-[var(--band-directory-fg)] pt-14 pb-16 sm:pt-20 sm:pb-22 lg:pt-24 lg:pb-28"
    >
      <TechBandBackdrop variant="directory" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
        {/* Giant ARCA "the DIRECTORY" Header */}
        <div className="relative">
          <p
            data-gsap-scrub-x
            className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ef5530] lg:text-xs"
          >
            Complete Engineering Index · Filterable Showcase
          </p>
          <div data-gsap-heading className="relative mt-2 flex flex-wrap items-baseline gap-2.5 lg:gap-3">
            <span
              data-gsap-script
              className="font-script-accent text-4xl font-bold text-[#ef5530] md:text-5xl lg:text-6xl"
            >
              the
            </span>
            <h2 className="font-condensed text-[clamp(3rem,10vw,9.5rem)] uppercase tracking-tight leading-[0.84]">
              DIRECTORY
            </h2>
          </div>

          <div className="relative mt-5 flex flex-col gap-4 pt-5 xl:flex-row xl:items-center xl:justify-between lg:mt-6 lg:gap-6 lg:pt-6">
            <span
              data-gsap-line
              className="absolute top-0 right-0 left-0 h-px origin-left bg-current/20"
              aria-hidden="true"
            />
            <p data-gsap-clip className="min-w-0 flex-1 max-w-2xl text-sm leading-relaxed opacity-90 md:text-[14px] lg:text-base">
              Led by <strong className="font-bold text-[#ef5530]">AttendX</strong> (#1 Flagship) &amp;{" "}
              <strong className="font-bold text-[#ef5530]">LoanEMI Pro</strong> (#2 Top FinTech), filter or search across Shaurya’s 6 live deployed apps, AI/data tools, and CS repos.
            </p>

            {/* Elastic Filter Tab Pill Bar + Expandable Search */}
            <div className="flex max-w-full shrink-0 flex-wrap items-center justify-start gap-2 xl:justify-end">
              <ElasticFilterTabs
                categories={PROJECT_FILTERS}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />
              <ExpandableDirectorySearch
                query={searchQuery}
                onQueryChange={setSearchQuery}
              />
              {isFiltered ? (
                <span
                  key={`${selectedCategory}-${visibleFeatured.length + visibleRepos.length}`}
                  className="animate-pop-check rounded-full border border-[#ef5530]/45 bg-[#120403] px-2.5 py-1 font-mono text-[10px] font-bold text-[#ef5530]"
                >
                  {visibleFeatured.length + visibleRepos.length} shown
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Empty State Fallback if no items match active filter/search */}
        {visibleFeatured.length === 0 && visibleRepos.length === 0 ? (
          <div
            role="status"
            className="animate-ui-rise mt-10 flex flex-col items-center justify-center rounded-3xl border-2 border-[#fff4d8]/20 bg-[#120403] px-6 py-12 text-center text-[#fff4d8] shadow-xl"
          >
            <FolderGit2 className="h-9 w-9 text-[#ef5530]" />
            <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg font-bold">
              {searchQuery.trim()
                ? `No builds match “${searchQuery.trim()}” in ${selectedCategory}`
                : `No projects match “${selectedCategory}”`}
            </h3>
            <p className="mt-1 max-w-md text-xs text-[#fcecd3]/80 sm:text-sm">
              Reset the filter or search to explore all live web/3D apps, AI tools, and CS repositories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#ef5530] px-5 py-2 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.06em] text-[#fff4d8] transition hover:bg-[#ff6944] active:scale-95 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Show All Projects</span>
            </button>
          </div>
        ) : null}

        {/* Priority Spotlight Top Projects (AttendX #1 + LoanEMI Pro #2) */}
        {spotlightProjects.length > 0 ? (
          <div className="mt-9 lg:mt-12">
            <h3
              data-gsap-badge
              className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.12em] text-[#ef5530] lg:mb-5 lg:text-xs"
            >
              <Crown className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              <span>
                {spotlightProjects.length > 1
                  ? `Priority Spotlight · Top Engineering Projects (${spotlightProjects.length})`
                  : "Priority Spotlight · Top Engineering Project"}
              </span>
            </h3>
            <div className="space-y-5 lg:space-y-6">
              {spotlightProjects.map((project, idx) => (
                <FlagshipSpotlightCard
                  key={`${selectedCategory}-${project.id}`}
                  project={project}
                  index={idx}
                  isFiltered={isFiltered}
                  onInspect={(origin) =>
                    onInspect({ kind: "featured", data: project }, origin)
                  }
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* Featured Live Applications Grid */}
        {standardFeatured.length > 0 ? (
          <div className="mt-9 lg:mt-12">
            <h3
              data-gsap-badge
              className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.12em] opacity-85 lg:mb-5 lg:text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
              <span>
                {spotlightProjects.length > 0
                  ? `More Live Deployed Applications (${standardFeatured.length})`
                  : `Featured Live Deployed Projects (${standardFeatured.length})`}
              </span>
            </h3>

            <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
              {standardFeatured.map((project, index) => (
                <FeaturedProjectCard
                  key={`${selectedCategory}-${project.id}`}
                  project={project}
                  index={index}
                  isFiltered={isFiltered}
                  onInspect={(origin) =>
                    onInspect({ kind: "featured", data: project }, origin)
                  }
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* Engineering Suites & Core CS Repositories */}
        {visibleRepos.length > 0 ? (
          <div className="mt-11 lg:mt-14">
            <h3
              data-gsap-badge
              className="mb-4 flex items-center gap-2 font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.12em] opacity-85 lg:mb-5 lg:text-xs"
            >
              <FolderGit2 className="h-3.5 w-3.5 text-[#ef5530] lg:h-4 lg:w-4" />
              <span>
                Engineering Suites, AI, Games &amp; Core CS Repositories{" "}
                <span
                  key={visibleRepos.length}
                  className="animate-pop-check inline-block rounded-full bg-[#ef5530]/20 px-2 py-0.5 font-mono text-[10px] text-[#ef5530]"
                >
                  ({visibleRepos.length})
                </span>
              </span>
            </h3>

            {majorRepos.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3 md:gap-3.5 lg:gap-5">
                {majorRepos.map((repo, idx) => (
                  <article
                    key={`${selectedCategory}-${repo.id}`}
                    data-gsap-pop={!isFiltered ? "" : undefined}
                    onPointerMove={handleSpotlightMove}
                    onPointerLeave={handleSpotlightLeave}
                    style={
                      isFiltered
                        ? { animationDelay: `${Math.min(idx, 5) * 40}ms` }
                        : undefined
                    }
                    className={cn(
                      "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3.5 text-[#fff4d8] shadow-xl transition-all duration-200 hover:-translate-y-1 hover:border-[#ef5530] active:scale-[0.985] lg:p-5",
                      isFiltered ? "animate-ui-rise" : "",
                    )}
                  >
                      <div className="holo-card-glare" aria-hidden="true" />
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:text-[10px]">
                            {repo.category}
                          </span>
                          {repo.id === "python-retro-arcade-games" ? (
                            <Gamepad2 className="h-4 w-4 text-[#e5a97c] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
                          ) : (
                            <Code2 className="h-4 w-4 text-[#e5a97c] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
                          )}
                        </div>

                        <h4 className="mt-2 font-[family-name:var(--font-display)] text-[15px] font-bold lg:mt-3 lg:text-lg">
                          {repo.title}
                        </h4>
                        <p className="mt-1 text-xs leading-snug text-[#fcecd3]/85 lg:text-sm">
                          {repo.summary}
                        </p>

                        <ul
                          data-gsap-list={!isFiltered ? "" : undefined}
                          className="mt-2 space-y-1 text-[10.5px] leading-snug text-[#fcecd3]/80 lg:mt-2.5 lg:text-xs"
                        >
                          {repo.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530] transition-transform duration-200 group-hover:scale-125" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-3 space-y-2.5 border-t border-[#fff4d8]/15 pt-2.5 lg:mt-4 lg:space-y-3 lg:pt-3">
                        <div className="flex flex-wrap gap-1">
                          {repo.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[#fff4d8]/15 bg-[#731e17]/40 px-2 py-0.5 font-[family-name:var(--font-sans)] text-[10px] font-medium text-[#fcecd3] transition-all duration-150 hover:border-[#ef5530]/55 group-hover:[&:nth-child(odd)]:-translate-y-[1px] lg:px-2.5 lg:text-[11px]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={repo.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/repolink inline-flex items-center gap-1 font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#fff4d8] hover:text-[#ef5530] lg:gap-1.5 lg:text-xs"
                          >
                            <GitHubIcon className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
                            <span className="link-underline">Repository</span>
                            <ArrowUpRight className="h-3 w-3 transition-transform duration-150 group-hover/repolink:translate-x-0.5 group-hover/repolink:-translate-y-0.5 lg:h-3.5 lg:w-3.5" />
                          </a>

                          <ShaderActionButton
                            variant="cream"
                            onClick={(e) =>
                              onInspect(
                                { kind: "repo", data: repo },
                                getClickOrigin(e),
                              )
                            }
                            className="h-7 px-2.5 text-[10px] lg:h-8 lg:px-3.5 lg:text-[11px]"
                          >
                            Deep-Dive
                          </ShaderActionButton>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
            ) : null}

            {foundationRepos.length > 0 ? (
              <div className="mt-8 lg:mt-10">
                <p className="mb-3 font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.08em] opacity-80 lg:text-xs">
                  CS Foundations Showcase
                </p>
                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-5 lg:gap-3">
                  {foundationRepos.map((repo, idx) => (
                    <div
                      key={`${selectedCategory}-${repo.id}`}
                      data-gsap-pop={!isFiltered ? "" : undefined}
                      onPointerMove={handleSpotlightMove}
                      onPointerLeave={handleSpotlightLeave}
                      style={
                        isFiltered
                          ? { animationDelay: `${Math.min(idx, 4) * 35}ms` }
                          : undefined
                      }
                      className={cn(
                        "group/found relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3 text-[#fff4d8] transition-all duration-200 hover:-translate-y-1 hover:border-[#ef5530] active:scale-[0.98] lg:p-4",
                        isFiltered ? "animate-ui-rise" : "",
                      )}
                    >
                      <div className="holo-card-glare" aria-hidden="true" />
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate font-mono text-[10.5px] font-bold text-[#e5a97c] lg:text-xs">
                            <span
                              aria-hidden="true"
                              className="mr-1 text-[#ef5530]/65 transition-colors duration-150 group-hover/found:text-[#ef5530]"
                            >
                              $_
                            </span>
                            {repo.title}
                          </span>
                          <a
                            href={repo.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${repo.title} on GitHub`}
                            className="shrink-0 text-[#fff4d8]/75 transition hover:text-[#ef5530]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover/found:translate-x-0.5 group-hover/found:-translate-y-0.5 lg:h-4 lg:w-4" />
                          </a>
                        </div>
                        <p className="mt-1.5 text-[10.5px] leading-snug text-[#fcecd3]/80 lg:mt-2 lg:text-xs lg:leading-relaxed">
                          {repo.summary}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-[#fff4d8]/15 pt-2 lg:mt-3 lg:gap-2 lg:pt-3">
                        <span className="truncate font-[family-name:var(--font-sans)] text-[10px] font-medium text-[#e5a97c]/85 lg:text-[11px]">
                          {repo.stack.slice(0, 2).join(" · ")}
                        </span>
                        <button
                          type="button"
                          onClick={(e) =>
                            onInspect(
                              { kind: "repo", data: repo },
                              getClickOrigin(e),
                            )
                          }
                          className="link-underline shrink-0 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.06em] text-[#ef5530] lg:text-[11px] cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Categorized Skills Matrix (Zero arbitrary fake percentage bars) */}
        <div id="skills" className="relative mt-12 pt-10 lg:mt-20 lg:pt-14">
          <span
            data-gsap-line
            className="absolute top-0 right-0 left-0 h-px origin-left bg-current/20"
            aria-hidden="true"
          />
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 lg:mb-8">
            <div data-gsap-heading>
              <p className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ef5530] lg:text-xs">
                Categorized Skills Matrix
              </p>
              <h2 className="mt-1 font-condensed text-[clamp(2.3rem,5.5vw,5rem)] uppercase tracking-tight leading-[0.9]">
                TECHNICAL CAPABILITIES
              </h2>
            </div>
            <span
              data-gsap-badge
              className="font-[family-name:var(--font-display)] text-[11px] font-medium uppercase tracking-[0.06em] opacity-80 lg:text-xs"
            >
              Zero arbitrary percentages — verified by code
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3 lg:gap-4">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                data-gsap-pop
                className="group/skillcard rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] transition-colors duration-200 hover:border-[#ef5530]/60 md:p-3.5 lg:p-4"
              >
                <div className="flex items-start justify-between gap-1.5 border-b border-[#fff4d8]/15 pb-1.5 md:items-center md:pb-2 lg:pb-2.5">
                  <h3 className="font-[family-name:var(--font-display)] text-[12px] leading-tight font-bold md:text-[14px] lg:text-base">
                    {group.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[10px] font-bold text-[#ef5530] transition-transform duration-200 group-hover/skillcard:scale-110 lg:text-xs">
                    {group.tag}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="mt-1 block h-[2px] origin-left scale-x-0 rounded-full bg-[#ef5530] transition-transform duration-300 group-hover/skillcard:scale-x-100"
                />

                <div className="mt-2 flex flex-wrap gap-1 md:mt-2.5 md:gap-1.5 lg:mt-3">
                  {group.skills.map((skill) => {
                    const isPicked = highlightedSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        data-gsap-pill
                        onClick={() => {
                          setHighlightedSkill(skill);
                          setSkillTick((t) => t + 1);
                        }}
                        className={cn(
                          "animate-tap-ring rounded-md border px-1.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] leading-tight font-medium text-[#fff4d8] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#ef5530] hover:bg-[#ef5530] hover:shadow-[0_6px_14px_-4px_rgba(239,85,48,0.55)] active:scale-95 md:px-2 lg:rounded-lg lg:px-2.5 lg:py-1 lg:text-xs cursor-pointer",
                          isPicked
                            ? "border-[#fff4d8] bg-[#ef5530] shadow-[0_6px_16px_-4px_rgba(239,85,48,0.7)]"
                            : "border-[#fff4d8]/20 bg-[#731e17]/45",
                          isPicked && skillTick > 0 ? "animate-tile-bounce" : "",
                        )}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CustomerWebsitesSection({
  onInspect,
}: {
  onInspect: (item: InspectableProject, origin?: ClickOrigin) => void;
}) {
  return (
    <section
      id="customers"
      className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-milestones-bg)] text-[var(--band-milestones-fg)] pt-14 pb-16 sm:pt-20 sm:pb-22 lg:pt-24 lg:pb-28"
    >
      <TechBandBackdrop variant="milestones" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-5 lg:px-10">
        <p
          data-gsap-scrub-x
          className="font-[family-name:var(--font-display)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ef5530] lg:text-xs"
        >
          Real Business Deployments · Client Storefronts
        </p>
        <div
          data-gsap-heading
          className="relative mt-2 flex flex-wrap items-baseline gap-2.5 lg:gap-3"
        >
          <span
            data-gsap-script
            className="font-script-accent text-4xl font-bold text-[#ef5530] md:text-5xl lg:text-6xl"
          >
            customers&apos;
          </span>
          <h2 className="font-condensed text-[clamp(2.8rem,9vw,8.5rem)] uppercase tracking-tight leading-[0.84]">
            WEBSITES
          </h2>
        </div>

        <p className="relative mt-4 max-w-2xl pt-4 text-sm leading-relaxed opacity-90 md:text-[14.5px] lg:mt-5 lg:pt-5 lg:text-lg">
          <span
            data-gsap-line
            className="absolute top-0 right-0 left-0 h-px origin-left bg-current/20"
            aria-hidden="true"
          />
          <span data-gsap-clip className="block">
            Production e-commerce storefronts and custom business web platforms designed, built, and deployed for real customers across India.
          </span>
        </p>

        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:mt-10 lg:gap-6">
          {CUSTOMER_WEBSITES.map((project, index) => (
            <FeaturedProjectCard
              key={project.id}
              project={project}
              index={index}
              section="Customers Websites"
              onInspect={(origin) =>
                onInspect({ kind: "featured", data: project }, origin)
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FlagshipSpotlightCard({
  project,
  index = 0,
  isFiltered = false,
  onInspect,
}: {
  project: FeaturedProject;
  index?: number;
  isFiltered?: boolean;
  onInspect: (origin?: ClickOrigin) => void;
}) {
  const metrics = project.spotlightMetrics ?? [];
  return (
    <article
      data-gsap-pop={!isFiltered ? "" : undefined}
      onPointerMove={handleSpotlightMove}
      onPointerLeave={handleSpotlightLeave}
      style={
        isFiltered ? { animationDelay: `${Math.min(index, 3) * 55}ms` } : undefined
      }
      className={cn(
        "relative overflow-hidden rounded-3xl border-2 bg-gradient-to-br from-[#190504] via-[#120403] to-[#260908] text-[#fff4d8]",
        project.isFlagship
          ? "border-[#ef5530] shadow-[0_28px_70px_rgba(239,85,48,0.18)]"
          : "border-[#ef5530]/75 shadow-[0_22px_54px_rgba(239,85,48,0.12)]",
        isFiltered ? "animate-ui-rise" : "",
      )}
    >
      <div className="holo-card-glare" aria-hidden="true" />
      <div className="grid gap-5 p-4 md:grid-cols-12 md:items-center md:gap-6 md:p-6 lg:gap-8 lg:p-7">
        {/* Left: Oversized Live Snapshot & Engineering Metrics */}
        <div className="space-y-3 md:col-span-6">
          <ProjectLivePreview
            id={project.id}
            title={project.title}
            heightClass="h-44 md:h-56 lg:h-64"
          />

          {metrics.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 font-mono text-[10px] lg:gap-2.5 lg:text-[11px]">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className={cn(
                    "rounded-xl border px-2.5 py-2 transition-all duration-200 hover:-translate-y-0.5",
                    m.highlight
                      ? "border-[#ef5530]/40 bg-[#731e17]/40 hover:border-[#ef5530]"
                      : "border-[#fff4d8]/15 bg-[#1b0706] hover:border-[#ef5530]/60",
                  )}
                >
                  <span
                    className={cn(
                      "block text-[9px] uppercase",
                      m.highlight ? "text-[#fcecd3]" : "text-[#e5a97c]",
                    )}
                  >
                    {m.label}
                  </span>
                  <span className="font-bold text-[#fff4d8]">{m.value}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right: Flagship Architecture Narrative & Actions */}
        <div className="flex h-full flex-col justify-between gap-4 md:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="badge-glint inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-3 py-1 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.08em] text-[#fff4d8] shadow-sm">
                {project.isFlagship ? (
                  <Crown className="h-3 w-3 transition-transform duration-200 hover:-rotate-12" />
                ) : (
                  <Sparkles className="h-3 w-3 transition-transform duration-200 hover:rotate-12" />
                )}
                <span>{project.badge}</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="font-[family-name:var(--font-display)] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#e5a97c]">
                  {project.priorityLabel ?? project.locationOrScope}
                </span>
                <LiquidHeartButton
                  projectId={project.id}
                  title={project.shortTitle}
                  section="Projects"
                />
              </div>
            </div>

            <h4 className="mt-3 font-[family-name:var(--font-display)] text-xl leading-tight font-extrabold tracking-tight md:text-2xl lg:text-3xl">
              {project.title}
            </h4>
            <p className="mt-1 text-xs font-medium text-[#e5a97c] lg:text-sm">
              {project.subtitle}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#fcecd3]/90 lg:text-sm">
              {project.summary}
            </p>

            <ul
              data-gsap-list={!isFiltered ? "" : undefined}
              className="mt-3 space-y-1.5 text-[11px] leading-relaxed text-[#fcecd3]/85 lg:text-xs"
            >
              {project.highlights.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 border-t border-[#fff4d8]/15 pt-3.5">
            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-[#ef5530]/35 bg-[#731e17]/45 px-2.5 py-0.5 font-mono text-[10px] text-[#fff4d8] transition-colors duration-150 hover:border-[#ef5530] lg:text-[11px]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:gap-3">
              <ShaderActionButton
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="cream"
                className="h-9 px-4 text-xs"
              >
                <span>Open Live App</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </ShaderActionButton>

              {project.repoUrl ? (
                <ShaderActionButton
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="dark"
                  className="h-9 px-4 text-xs"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>Source Code</span>
                </ShaderActionButton>
              ) : null}

              <ShaderActionButton
                variant="dark"
                onClick={(e) => onInspect(getClickOrigin(e))}
                className="ml-auto h-9 border border-[#ef5530]/60 px-4 text-xs"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Architecture Deep-Dive</span>
              </ShaderActionButton>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function FeaturedProjectCard({
  project,
  index = 0,
  isFiltered = false,
  section = "Projects",
  onInspect,
}: {
  project: FeaturedProject;
  index?: number;
  isFiltered?: boolean;
  section?: string;
  onInspect: (origin?: ClickOrigin) => void;
}) {
  return (
    <article
      data-gsap-pop={!isFiltered ? "" : undefined}
      onPointerMove={handleSpotlightMove}
      onPointerLeave={handleSpotlightLeave}
      style={
        isFiltered ? { animationDelay: `${Math.min(index, 5) * 45}ms` } : undefined
      }
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] shadow-2xl transition-all duration-200 hover:-translate-y-1.5 hover:border-[#ef5530] active:scale-[0.99]",
        isFiltered ? "animate-ui-rise" : "",
      )}
    >
      <div className="holo-card-glare" aria-hidden="true" />
      <div className="p-3.5 pb-2.5 md:p-4 md:pb-3 lg:p-5 lg:pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="badge-glint inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[9.5px] font-bold uppercase tracking-[0.06em] text-[#fff4d8] lg:text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#fff4d8] animate-pulse motion-reduce:animate-none" />
            {project.badge}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-[family-name:var(--font-display)] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#e5a97c] lg:text-[11px]">
              {project.category}
            </span>
            <LiquidHeartButton
              projectId={project.id}
              title={project.shortTitle}
              section={section}
            />
          </div>
        </div>

        <h4 className="mt-2 font-[family-name:var(--font-display)] text-base leading-tight font-bold tracking-tight md:text-[17px] lg:mt-2.5 lg:text-xl">
          {project.title}
        </h4>
        <p className="mt-0.5 text-xs text-[#e5a97c] lg:text-sm">{project.subtitle}</p>

        <div className="mt-2.5 lg:mt-3">
          <ProjectLivePreview
            id={project.id}
            title={project.title}
            heightClass="h-32 md:h-36 lg:h-44"
          />
        </div>

        <ul
          data-gsap-list={!isFiltered ? "" : undefined}
          className="mt-2.5 space-y-1 text-[11px] leading-[1.35] text-[#fcecd3]/85 lg:mt-3 lg:space-y-1.5 lg:text-xs lg:leading-relaxed"
        >
          {project.highlights.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530] transition-transform duration-200 group-hover:scale-125" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2.5 border-t border-[#fff4d8]/15 bg-[#1a0705] px-3.5 py-2.5 transition-colors duration-200 group-hover:border-[#ef5530]/40 md:px-4 md:py-3 lg:space-y-3 lg:px-5 lg:py-3.5">
        <div className="flex flex-wrap gap-1">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#fff4d8]/15 bg-[#731e17]/40 px-2 py-0.5 font-mono text-[9.5px] text-[#fcecd3] transition-all duration-150 hover:border-[#ef5530]/60 group-hover:[&:nth-child(odd)]:-translate-y-[1px] lg:text-[11px]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-nowrap items-center justify-between gap-1.5 lg:gap-2.5">
          <ShaderActionButton
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="cream"
            className="h-8 whitespace-nowrap px-2.5 text-[10px] md:px-3 md:text-[10.5px] lg:h-9 lg:px-4 lg:text-xs"
          >
            <span>{project.repoUrl ? "Live Demo" : "Visit Website"}</span>
            <ExternalLink className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
          </ShaderActionButton>

          {project.repoUrl ? (
            <ShaderActionButton
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="dark"
              className="h-8 whitespace-nowrap px-2.5 text-[10px] md:px-3 md:text-[10.5px] lg:h-9 lg:px-4 lg:text-xs"
            >
              <GitHubIcon className="h-3 w-3 lg:h-3.5 lg:w-3.5" />
              <span>Code</span>
            </ShaderActionButton>
          ) : null}

          <ShaderActionButton
            variant="dark"
            onClick={(e) => onInspect(getClickOrigin(e))}
            className="ml-auto h-8 whitespace-nowrap px-2.5 text-[10px] md:px-3 md:text-[10.5px] lg:h-9 lg:px-4 lg:text-[11px]"
          >
            <Layers className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Deep-Dive</span>
          </ShaderActionButton>
        </div>
      </div>
    </article>
  );
}
