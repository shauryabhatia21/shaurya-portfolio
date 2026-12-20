"use client";

import * as React from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  FolderGit2,
  Gamepad2,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  GitHubIcon,
  ProjectLivePreview,
} from "@/components/portfolio/brand-icons";
import { TechBandBackdrop } from "@/components/portfolio/tech-backdrop";
import { ShaderActionButton } from "@/components/ui/shader-action-button";
import type { InspectableProject } from "@/components/portfolio/project-modal";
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

export function ProjectsDirectoryAndSkills({
  onInspect,
}: {
  onInspect: (item: InspectableProject) => void;
}) {
  const [selectedCategory, setSelectedCategory] =
    React.useState<ProjectCategory>("All");
  const dirRef = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: dirRef,
    offset: ["start end", "end start"],
  });
  const dirHeadingX = useTransform(scrollYProgress, [0, 0.5], [-20, 0]);

  const visibleFeatured = React.useMemo(
    () => filterFeaturedProjects(FEATURED_PROJECTS, selectedCategory),
    [selectedCategory],
  );
  const visibleRepos = React.useMemo(
    () => filterEngineeringRepos(ENGINEERING_REPOS, selectedCategory),
    [selectedCategory],
  );

  const majorRepos = visibleRepos.filter((r) => !r.isCompact);
  const foundationRepos = visibleRepos.filter((r) => r.isCompact);

  return (
    <section
      ref={dirRef}
      id="directory"
      className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-directory-bg)] text-[var(--band-directory-fg)] pt-16 pb-20 sm:pt-24 sm:pb-28"
    >
      <TechBandBackdrop variant="directory" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
        {/* Giant ARCA "the DIRECTORY" Header */}
        <div className="relative">
          <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.16em] text-[#ef5530]">
            Complete Engineering Index · Filterable Showcase
          </p>
          <div data-gsap-heading className="relative mt-2 flex flex-wrap items-baseline gap-3">
            <span className="font-script-accent text-4xl font-bold text-[#ef5530] sm:text-6xl">
              the
            </span>
            <motion.h2
              style={{ x: dirHeadingX }}
              className="font-condensed text-[clamp(3.3rem,11vw,9.5rem)] uppercase tracking-tight leading-[0.84]"
            >
              DIRECTORY
            </motion.h2>
          </div>

          <div className="mt-6 grid gap-6 border-t border-current/20 pt-6 lg:grid-cols-12 lg:items-center">
            <p className="text-base leading-relaxed opacity-90 lg:col-span-5 sm:text-lg">
              Filter across Shaurya’s 4 live deployed applications, AI &amp; data tools, Python/SQL enterprise suites, and core CS repositories. Click any card to inspect architecture and verification tests.
            </p>

            {/* Filter Tab Bar */}
            <div className="lg:col-span-7 lg:flex lg:justify-end">
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap gap-1.5 rounded-2xl border border-current/20 bg-[#120403] p-1.5 text-[#fff4d8]"
              >
                {PROJECT_FILTERS.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        "relative rounded-xl px-3.5 py-2 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer",
                        active
                          ? "font-bold text-[#160504]"
                          : "text-[#fff4d8]/80 hover:text-[#fff4d8]",
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="directory-filter-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-[#fff4d8]"
                        />
                      ) : null}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Featured Live Applications Grid */}
        {visibleFeatured.length > 0 ? (
          <div className="mt-12">
            <h3 className="mb-5 flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.12em] opacity-85">
              <Sparkles className="h-4 w-4 text-[#ef5530]" />
              <span>Featured Live Deployed Projects ({visibleFeatured.length})</span>
            </h3>

            <motion.div layout className="grid gap-6 lg:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {visibleFeatured.map((project, index) => (
                  <FeaturedProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                    onInspect={() => onInspect({ kind: "featured", data: project })}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        ) : null}

        {/* Engineering Suites & Core CS Repositories */}
        {visibleRepos.length > 0 ? (
          <div className="mt-14">
            <h3 className="mb-5 flex items-center gap-2 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.12em] opacity-85">
              <FolderGit2 className="h-4 w-4 text-[#ef5530]" />
              <span>
                Engineering Suites, AI, Games &amp; Core CS Repositories ({visibleRepos.length})
              </span>
            </h3>

            {majorRepos.length > 0 ? (
              <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {majorRepos.map((repo, idx) => (
                    <motion.article
                      key={repo.id}
                      layout
                      initial={{ opacity: 0.2, y: 38, scale: 0.92 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 8 }}
                      viewport={{ once: true, amount: 0.04 }}
                      transition={{
                        type: "spring",
                        stiffness: 220,
                        damping: 20,
                        delay: Math.min(idx, 5) * 0.05,
                      }}
                      whileHover={{ y: -5, scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      className="group flex flex-col justify-between rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3.5 text-[#fff4d8] shadow-xl transition hover:border-[#ef5530] sm:p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.06em] text-[#fff4d8]">
                            {repo.category}
                          </span>
                          {repo.id === "python-retro-arcade-games" ? (
                            <Gamepad2 className="h-4 w-4 text-[#e5a97c]" />
                          ) : (
                            <Code2 className="h-4 w-4 text-[#e5a97c]" />
                          )}
                        </div>

                        <h4 className="mt-2.5 font-[family-name:var(--font-display)] text-base font-bold sm:mt-3 sm:text-lg">
                          {repo.title}
                        </h4>
                        <p className="mt-1 text-xs leading-snug text-[#fcecd3]/85 sm:text-sm">
                          {repo.summary}
                        </p>

                        <ul className="mt-2.5 space-y-1 text-[11px] leading-snug text-[#fcecd3]/80 sm:text-xs">
                          {repo.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530]" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-3.5 space-y-2.5 border-t border-[#fff4d8]/15 pt-3 sm:mt-4 sm:space-y-3">
                        <div className="flex flex-wrap gap-1.5">
                          {repo.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-[#fff4d8]/15 bg-[#731e17]/40 px-2.5 py-0.5 font-[family-name:var(--font-sans)] text-[11px] font-medium text-[#fcecd3]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <a
                            href={repo.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.06em] text-[#fff4d8] hover:text-[#ef5530]"
                          >
                            <GitHubIcon className="h-3.5 w-3.5" />
                            <span>Repository</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>

                          <ShaderActionButton
                            variant="cream"
                            onClick={() => onInspect({ kind: "repo", data: repo })}
                            className="h-8 px-3.5 text-[11px]"
                          >
                            Deep-Dive
                          </ShaderActionButton>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : null}

            {foundationRepos.length > 0 ? (
              <div className="mt-10">
                <p className="mb-3 font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.08em] opacity-80">
                  CS Foundations Showcase
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 xl:grid-cols-5">
                  {foundationRepos.map((repo, idx) => (
                    <motion.div
                      key={repo.id}
                      initial={{ opacity: 0.2, y: 32, scale: 0.91 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.04 }}
                      whileHover={{ y: -4, scale: 1.015 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{
                        type: "spring",
                        stiffness: 230,
                        damping: 20,
                        delay: Math.min(idx, 4) * 0.045,
                      }}
                      className="flex flex-col justify-between rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-3 text-[#fff4d8] transition-colors hover:border-[#ef5530] sm:p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-xs font-bold text-[#e5a97c]">
                            {repo.title}
                          </span>
                          <a
                            href={repo.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${repo.title} on GitHub`}
                            className="shrink-0 text-[#fff4d8]/75 transition hover:text-[#ef5530]"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </a>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#fcecd3]/80">
                          {repo.summary}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#fff4d8]/15 pt-3">
                        <span className="font-[family-name:var(--font-sans)] text-[11px] font-medium text-[#e5a97c]/85">
                          {repo.stack.slice(0, 2).join(" · ")}
                        </span>
                        <button
                          type="button"
                          onClick={() => onInspect({ kind: "repo", data: repo })}
                          className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.06em] text-[#ef5530] hover:underline cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Categorized Skills Matrix (Zero arbitrary fake percentage bars) */}
        <div id="skills" className="mt-16 border-t border-current/20 pt-14 sm:mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div data-gsap-heading>
              <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.16em] text-[#ef5530]">
                Categorized Skills Matrix
              </p>
              <h2 className="mt-1 font-condensed text-[clamp(2.5rem,6vw,5rem)] uppercase tracking-tight leading-[0.9]">
                TECHNICAL CAPABILITIES
              </h2>
            </div>
            <span className="font-[family-name:var(--font-display)] text-xs font-medium uppercase tracking-[0.06em] opacity-80">
              Zero arbitrary percentages — verified by code
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.id}
                data-gsap-pop
                className="rounded-2xl border border-[#fff4d8]/20 bg-[#120403] p-2.5 text-[#fff4d8] sm:p-4"
              >
                <div className="flex items-start justify-between gap-1.5 border-b border-[#fff4d8]/15 pb-1.5 sm:items-center sm:pb-2.5">
                  <h3 className="font-[family-name:var(--font-display)] text-[12px] leading-tight font-bold sm:text-base">
                    {group.title}
                  </h3>
                  <span className="shrink-0 font-mono text-[10px] font-bold text-[#ef5530] sm:text-xs">
                    {group.tag}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1 sm:mt-3 sm:gap-1.5">
                  {group.skills.map((skill) => (
                    <motion.span
                      key={skill}
                      whileHover={{ y: -2, scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 320, damping: 18 }}
                      className="rounded-md border border-[#fff4d8]/20 bg-[#731e17]/45 px-1.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] leading-tight font-medium text-[#fff4d8] transition-colors hover:border-[#ef5530] hover:bg-[#ef5530] sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-xs"
                    >
                      {skill}
                    </motion.span>
                  ))}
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
  onInspect: (item: InspectableProject) => void;
}) {
  return (
    <section
      id="customers"
      className="slant-band-top tech-surface relative overflow-hidden bg-[var(--band-milestones-bg)] text-[var(--band-milestones-fg)] pt-16 pb-20 sm:pt-24 sm:pb-28"
    >
      <TechBandBackdrop variant="milestones" />
      <div className="relative z-10 mx-auto max-w-[1640px] px-4 sm:px-6 lg:px-10">
        <p className="font-[family-name:var(--font-display)] text-xs font-semibold uppercase tracking-[0.16em] text-[#ef5530]">
          Real Business Deployments · Client Storefronts
        </p>
        <div
          data-gsap-heading
          className="relative mt-2 flex flex-wrap items-baseline gap-3"
        >
          <span className="font-script-accent text-4xl font-bold text-[#ef5530] sm:text-6xl">
            customers&apos;
          </span>
          <h2 className="font-condensed text-[clamp(3rem,10vw,8.5rem)] uppercase tracking-tight leading-[0.84]">
            WEBSITES
          </h2>
        </div>

        <p className="mt-5 max-w-2xl border-t border-current/20 pt-5 text-base leading-relaxed opacity-90 sm:text-lg">
          Production e-commerce storefronts and custom business web platforms designed, built, and deployed for real customers across India.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {CUSTOMER_WEBSITES.map((project, index) => (
            <FeaturedProjectCard
              key={project.id}
              project={project}
              index={index}
              onInspect={() => onInspect({ kind: "featured", data: project })}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedProjectCard({
  project,
  index,
  onInspect,
}: {
  project: FeaturedProject;
  index: number;
  onInspect: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0.2, y: 42, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, y: 8 }}
      viewport={{ once: true, amount: 0.04 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.985 }}
      transition={{
        type: "spring",
        stiffness: 215,
        damping: 20,
        delay: Math.min(index, 5) * 0.055,
      }}
      className="flex flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#fff4d8]/20 bg-[#120403] text-[#fff4d8] shadow-2xl transition-colors hover:border-[#ef5530]"
    >
      <div className="p-3.5 pb-2.5 sm:p-5 sm:pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ef5530] px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.06em] text-[#fff4d8]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fff4d8]" />
            {project.badge}
          </span>
          <span className="font-[family-name:var(--font-display)] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#e5a97c] sm:text-[11px]">
            {project.category}
          </span>
        </div>

        <h4 className="mt-2 font-[family-name:var(--font-display)] text-base leading-tight font-bold tracking-tight sm:mt-2.5 sm:text-xl">
          {project.title}
        </h4>
        <p className="mt-0.5 text-xs text-[#e5a97c] sm:text-sm">{project.subtitle}</p>

        <div className="mt-2.5 sm:mt-3">
          <ProjectLivePreview
            id={project.id}
            title={project.title}
            heightClass="h-32 sm:h-44"
          />
        </div>

        <ul className="mt-2.5 space-y-1 text-[11.5px] leading-[1.36] text-[#fcecd3]/85 sm:mt-3 sm:space-y-1.5 sm:text-xs sm:leading-relaxed">
          {project.highlights.map((point) => (
            <li key={point} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ef5530]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2.5 border-t border-[#fff4d8]/15 bg-[#1a0705] px-3.5 py-3 sm:space-y-3 sm:px-5 sm:py-3.5">
        <div className="flex flex-wrap gap-1">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-[#fff4d8]/15 bg-[#731e17]/40 px-2 py-0.5 font-mono text-[10px] text-[#fcecd3] sm:text-[11px]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2.5">
          <ShaderActionButton
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="cream"
            className="h-8 whitespace-nowrap px-2.5 text-[10px] sm:h-9 sm:px-4 sm:text-xs"
          >
            <span>Live Demo</span>
            <ExternalLink className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          </ShaderActionButton>

          {project.repoUrl ? (
            <ShaderActionButton
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="dark"
              className="h-8 whitespace-nowrap px-2.5 text-[10px] sm:h-9 sm:px-4 sm:text-xs"
            >
              <GitHubIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>Code</span>
            </ShaderActionButton>
          ) : null}

          <ShaderActionButton
            variant="dark"
            onClick={onInspect}
            className="ml-auto h-8 whitespace-nowrap px-2.5 text-[10px] sm:h-9 sm:px-4 sm:text-[11px]"
          >
            <Layers className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Deep-Dive</span>
          </ShaderActionButton>
        </div>
      </div>
    </motion.article>
  );
}
