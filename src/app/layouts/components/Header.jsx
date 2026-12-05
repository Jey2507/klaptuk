import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, useLocation } from "react-router";
import { usePages } from "@/features/pages/hooks";
import { useLocalized } from "@/shared/i18n/useLocalized";
import { cn } from "@/shared/lib/cn";
import { useHashTab } from "@/shared/lib/useHashTab";
import { useScrollSpy } from "@/shared/lib/useScrollSpy";
import { Logo } from "@/shared/ui/Logo";
import { Container } from "@/shared/ui/Container";
import { Icon } from "@/shared/ui/Icon";
import { LanguageSwitcher } from "./LanguageSwitcher";

/**
 * Nav items -> anchors on the home page. "voice" and "posters" are the two
 * tabs of the #works section, opened via the URL hash.
 */
const NAV = [
  { id: "about", section: "about" },
  { id: "showreel", section: "showreel" },
  { id: "clan", section: "clan" },
  { id: "voice", section: "works" },
  { id: "posters", section: "works" },
  { id: "teams", section: "teams" },
];
const WORK_TABS = ["voice", "posters"];
// Contacts is the main call to action: an outlined button on desktop, a regular item in the mobile menu.
const CONTACTS = { id: "contacts", section: "contacts" };
// "top" (the hero) is watched too but has no nav item, so nothing is highlighted on the first screen.
const SECTIONS = [
  "top",
  ...new Set(NAV.map((item) => item.section)),
  CONTACTS.section,
];

const itemClass = (active) =>
  cn(
    "relative py-1 text-[0.95rem] font-medium transition-colors duration-200",
    "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-gold-400 after:transition-transform after:duration-300",
    active
      ? "text-gold-400 after:scale-x-100"
      : "text-muted after:scale-x-0 hover:text-bone",
  );

export function Header() {
  const { t } = useTranslation();
  const { pick } = useLocalized();
  const { pathname } = useLocation();
  const { data: pages = [] } = usePages();
  const [open, setOpen] = useState(false);

  const onHome = pathname === "/";
  const activeSection = useScrollSpy(SECTIONS, onHome);
  const worksTab = useHashTab(WORK_TABS);
  const isActive = (item) =>
    activeSection === item.section &&
    (item.section !== "works" || worksTab === item.id);
  // Custom pages flagged `showInNav` in the admin become extra tabs.
  const customPages = pages.filter((p) => p.showInNav);

  const items = (withContacts) => (
    <>
      {(withContacts ? [...NAV, CONTACTS] : NAV).map((item) => (
        <Link
          key={item.id}
          to={`/#${item.id}`}
          onClick={() => setOpen(false)}
          className={itemClass(isActive(item))}
        >
          {t(`nav.${item.id}`)}
        </Link>
      ))}
      {customPages.map((page) => (
        <NavLink
          key={page.slug}
          to={`/p/${page.slug}`}
          onClick={() => setOpen(false)}
          className={({ isActive: a }) => itemClass(a)}
        >
          {pick(page.title)}
        </NavLink>
      ))}
    </>
  );

  return (
    // Fixed (not sticky) with a spacer below: the sticky header jittered on every scroll frame in Chrome.
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-ink-700/70 bg-ink-950">
        <Container className="flex h-16 items-center justify-between gap-6">
          <Link
            to="/#top"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3"
          >
            <Logo className="size-9 rounded-md" />
            <span className="text-lg font-bold tracking-tight">
              {pick({ uk: "Клаптик", en: "Klaptuk" })}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {items(false)}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/#contacts"
              className={cn(
                "hidden rounded-md border px-4 py-1.5 text-sm font-semibold transition-colors duration-200 lg:inline-flex",
                isActive(CONTACTS)
                  ? "border-gold-400 text-gold-300"
                  : "border-ink-600 text-bone hover:border-gold-400 hover:text-gold-300",
              )}
            >
              {t("nav.contacts")}
            </Link>
            <LanguageSwitcher />
            <button
              type="button"
              className="p-1 text-bone lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? t("nav.close") : t("nav.menu")}
            >
              <Icon name={open ? "close" : "menu"} className="size-6" />
            </button>
          </div>
        </Container>

        {/* Mobile menu slides open via the grid-rows trick (animates to auto height). */}
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-(--ease-soft) lg:hidden",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <nav className="overflow-hidden" inert={!open}>
            <Container className="flex flex-col items-start gap-4 border-t border-ink-700 py-5">
              {items(true)}
            </Container>
          </nav>
        </div>
      </header>
      {/* Takes the header's place in the flow (h-16 + 1px border). */}
      <div aria-hidden="true" className="h-[65px] shrink-0" />
    </>
  );
}
