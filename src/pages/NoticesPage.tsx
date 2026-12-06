import { useState } from 'react';
import { CalendarCheck, Download, Search } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { CAMPUS_EVENTS, NOTICES } from '../data/collegeData';
import { upsertEventRsvp } from '../services/collegeFirestore';
import type { CampusEventItem, NoticeCategory, NoticeItem } from '../types/college';

interface NoticesPageProps {
  notices?: NoticeItem[];
  events?: CampusEventItem[];
  onOpenNotice: (notice: NoticeItem) => void;
}

const CATEGORIES: { id: NoticeCategory; label: string }[] = [
  { id: 'All', label: 'All Circulars' },
  { id: 'Admissions', label: 'Admissions' },
  { id: 'Examinations', label: 'Examinations' },
  { id: 'Scholarships', label: 'Scholarships' },
  { id: 'Placements', label: 'Placements' },
];

export function NoticesPage({
  notices = NOTICES,
  events = CAMPUS_EVENTS,
  onOpenNotice,
}: NoticesPageProps) {
  const { user, profile } = useFirebase();
  const [selectedCategory, setSelectedCategory] = useState<NoticeCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedEvents, setSavedEvents] = useState<Record<string, boolean>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredNotices = notices.filter((notice) => {
    const matchesCategory =
      selectedCategory === 'All' || notice.category === selectedCategory;
    const matchesSearch =
      !normalizedQuery ||
      notice.title.toLowerCase().includes(normalizedQuery) ||
      notice.refCode.toLowerCase().includes(normalizedQuery) ||
      notice.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  const toggleEventReminder = async (evt: CampusEventItem) => {
    const nextSaved = !savedEvents[evt.id];
    setSavedEvents((prev) => ({ ...prev, [evt.id]: nextSaved }));
    if (user && evt.isLive) {
      try {
        await upsertEventRsvp(
          evt.id,
          user.uid,
          profile?.displayName ?? user.displayName ?? 'Student',
          user.email ?? '',
          nextSaved ? 'Registered' : 'Cancelled'
        );
      } catch {
        // Keep optimistic UI state cleanly
      }
    }
  };

  return (
    <>
      <section className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                Official Circulars &amp; Calendar
              </span>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Notices &amp; Campus Events
              </h1>
              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant text-pretty">
                Verified circulars from the Principal&#39;s Office, Examination Cell, Scholarship Desk, and Training &amp; Placement Cell.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0 relative">
              <label htmlFor="notice-search" className="sr-only">
                Search notices
              </label>
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="notice-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circular or ref code..."
                className="w-full pl-10 pr-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-sm focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="notices-hub" className="bg-light-surface-container-low">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div
                role="tablist"
                aria-label="Filter notices by category"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container border border-light-outline-variant self-start"
              >
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 sm:px-4 py-2 rounded text-sm font-label font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div role="tabpanel" className="flex flex-col gap-3">
                {filteredNotices.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
                    <p className="font-headline text-lg font-semibold text-light-on-surface">
                      No circulars matched “{searchQuery}”
                    </p>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      Try clearing your search filter or switching to All Circulars.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                      }}
                      className="px-4 py-2 rounded border border-light-outline-variant text-sm font-label font-semibold text-light-primary hover:border-light-primary cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  filteredNotices.map((notice) => (
                    <button
                      key={notice.id}
                      type="button"
                      onClick={() => onOpenNotice(notice)}
                      className="group w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-light-primary transition-colors duration-150 cursor-pointer"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-center shrink-0">
                          <span className="block font-label text-xs font-semibold text-light-primary tabular-nums whitespace-nowrap">
                            {notice.dateBadge}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-label">
                            <span className="font-semibold uppercase text-light-primary">
                              {notice.category}
                            </span>
                            <span aria-hidden="true" className="text-light-outline">·</span>
                            <span className="text-light-on-surface-variant tabular-nums">
                              {notice.refCode} · {notice.fileSize}
                            </span>
                          </div>
                          <h2 className="font-headline text-base font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                            {notice.title}
                          </h2>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-4">
                <span className="font-label text-xs uppercase tracking-wider text-light-secondary">
                  Upcoming Campus Events
                </span>
                <ul className="flex flex-col gap-4">
                  {events.map((evt, index) => {
                    const isSaved = Boolean(savedEvents[evt.id]);
                    return (
                      <li
                        key={evt.id}
                        className={`flex flex-col gap-1.5 ${
                          index < events.length - 1
                            ? 'pb-4 border-b border-light-outline-variant/60'
                            : ''
                        }`}
                      >
                        <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
                          {evt.dateTime}
                        </span>
                        <h3 className="font-headline text-base font-semibold text-light-on-surface">
                          {evt.title}
                        </h3>
                        <p className="font-body text-[13px] text-light-on-surface-variant">
                          {evt.venue}
                        </p>
                        <button
                          type="button"
                          onClick={() => void toggleEventReminder(evt)}
                          className={`mt-1 self-start inline-flex items-center gap-1.5 font-label text-xs font-semibold transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-light-tertiary'
                              : 'text-light-primary hover:underline'
                          }`}
                        >
                          <CalendarCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isSaved
                              ? user && evt.isLive
                                ? 'RSVP Saved ✓'
                                : 'Reminder Saved'
                              : 'Save Event Reminder'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
