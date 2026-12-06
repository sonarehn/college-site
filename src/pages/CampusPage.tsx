import {
  Atom,
  BookOpen,
  Dna,
  FlaskConical,
  HeartHandshake,
  Laptop,
} from 'lucide-react';
import { COLLEGE_IMAGES, DEPARTMENTS } from '../data/collegeData';
import type { DepartmentItem } from '../types/college';

interface CampusPageProps {
  onSelectDepartment: (dept: DepartmentItem) => void;
}

function DepartmentIcon({ icon }: { icon: DepartmentItem['icon'] }) {
  const cls = 'w-6 h-6 text-light-primary';
  switch (icon) {
    case 'science':
      return <Atom className={cls} aria-hidden="true" />;
    case 'biotech':
      return <FlaskConical className={cls} aria-hidden="true" />;
    case 'genetics':
      return <Dna className={cls} aria-hidden="true" />;
    case 'computer':
      return <Laptop className={cls} aria-hidden="true" />;
    case 'menu_book':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'volunteer_activism':
      return <HeartHandshake className={cls} aria-hidden="true" />;
  }
}

export function CampusPage({ onSelectDepartment }: CampusPageProps) {
  return (
    <>
      <section id="campus" className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center gap-4">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                Departments &amp; Campus Life
              </span>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Science Departments, Library &amp; Indoor Stadium
              </h1>
              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant text-pretty">
                Explore our core science departments, Central Library, National Service Scheme (NSS) unit, and the K.Z.S. Science College Indoor Stadium in Bramhani – Kalmeshwar.
              </p>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="h-56 sm:h-72 lg:h-[360px] rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                <img
                  src={COLLEGE_IMAGES.stadium}
                  alt="K.Z.S. Science College Indoor Stadium"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-low">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col gap-1 mb-8">
            <span className="font-label text-xs uppercase tracking-wider text-light-primary">
              Departmental Directory
            </span>
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface">
              Core Science Departments &amp; Units
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => onSelectDepartment(dept)}
                className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 h-full hover:border-light-primary transition-colors duration-150 cursor-pointer"
              >
                <div className="flex flex-col gap-3">
                  <DepartmentIcon icon={dept.icon} />
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                    {dept.title}
                  </h3>
                  <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
                    {dept.shortDescription}
                  </p>
                </div>
                <span className="font-label text-xs font-semibold text-light-primary pt-2 border-t border-light-outline-variant/60">
                  View Labs &amp; Faculty →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
