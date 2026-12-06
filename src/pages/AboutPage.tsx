import { ArrowUpRight, Download, Eye, Flag, Leaf } from 'lucide-react';
import { COLLEGE_IMAGES, QUALITY_REPORTS } from '../data/collegeData';

interface AboutPageProps {
  onOpenProspectus: () => void;
  onOpenQualityReport: (id: 'iqac' | 'audit') => void;
}

export function AboutPage({ onOpenProspectus, onOpenQualityReport }: AboutPageProps) {
  return (
    <>
      <section id="about" className="bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 order-2 lg:order-1 flex flex-col justify-center gap-4">
              <span className="font-label text-xs uppercase tracking-wider text-light-primary">
                The Institute · Since 1992
              </span>
              <h1 className="font-headline text-[32px] leading-[38px] md:text-[48px] md:leading-[54px] font-bold tracking-[-0.02em] text-light-on-surface text-balance">
                Dr. Bhabha Vidnyan Lokshikshan Sanstha&#39;s K.Z.S. Science College
              </h1>
              <p className="font-body text-base md:text-lg leading-relaxed text-light-on-surface-variant text-pretty">
                Established in 1992 in Bramhani – Kalmeshwar and affiliated to R.T.M. Nagpur University, K.Z.S. Science College advances scientific inquiry, rural empowerment, and NEP-aligned higher education.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onOpenProspectus}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span className="font-label text-sm font-semibold">NEP Prospectus 2026</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenQualityReport('iqac')}
                  className="font-label text-sm font-semibold text-light-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View IQAC Reports →
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="h-56 sm:h-72 lg:h-[380px] rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container-low">
                <img
                  src={COLLEGE_IMAGES.hero}
                  alt="K.Z.S. Science College main building in Bramhani, Kalmeshwar"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col gap-1 mb-8">
            <span className="font-label text-xs uppercase tracking-wider text-light-primary">
              Institutional Charter
            </span>
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface">
              Vision, Mission &amp; Goal
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3 h-full">
              <Eye className="w-6 h-6 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                Vision
              </h3>
              <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                To cultivate scientific temper, ethical citizenship, and accessible higher education for students across Kalmeshwar and the Vidarbha region.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3 h-full">
              <Flag className="w-6 h-6 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                Mission
              </h3>
              <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                Deliver university-aligned curricula through active Board of Studies participation, modern laboratories, and dedicated faculty mentorship.
              </p>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col gap-3 h-full">
              <Leaf className="w-6 h-6 text-light-primary" aria-hidden="true" />
              <h3 className="font-headline text-xl font-semibold text-light-on-surface">
                Goal
              </h3>
              <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant text-pretty">
                Strengthen research linkages, community outreach via NSS, and sustainable campus practices through annual Green &amp; Energy Audits.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="iqac" className="bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <div className="flex flex-col gap-1 mb-8">
            <span className="font-label text-xs uppercase tracking-wider text-light-primary">
              Quality Assurance
            </span>
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[42px] font-bold tracking-[-0.015em] text-light-on-surface">
              IQAC, Green Audit &amp; Governance
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(['iqac', 'audit'] as const).map((key) => {
              const report = QUALITY_REPORTS[key];
              return (
                <button
                  key={report.id}
                  type="button"
                  onClick={() => onOpenQualityReport(report.id)}
                  className="group text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex items-start justify-between gap-4 hover:border-light-primary transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-xs text-light-tertiary uppercase tracking-wider">
                      {report.kicker}
                    </span>
                    <h3 className="font-headline text-xl font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                      {report.title}
                    </h3>
                    <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant">
                      {report.description}
                    </p>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
