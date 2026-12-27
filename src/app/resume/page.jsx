import { brush, hand } from '@/app/fonts'
import { renderResume } from '@/lib/resume/markup'
import { resumeStyles } from '@/lib/resume/styles'
import BackToTopButton from '@/components/backToTopButton'

export const metadata = {
  title: 'Resume | Rain Ruan',
  description: 'Professional experience, projects, education and technical skills of Rain Ruan.',
}

export default function ResumePage() {
  return (
    <main className="relative z-10 mx-auto w-[94%] max-w-[1060px] pt-2 md:pt-8">
      <style>{resumeStyles}</style>
      <div className="flex justify-end mb-8 md:mb-10 print:hidden">
        <a
          href="/resume/download"
          download="Rain_Ruan_Resume.pdf"
          className="gouache-button gouache-red inline-flex items-center gap-2 font-semibold text-sm md:text-base"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
          </svg>
          Download full PDF
        </a>
      </div>
      <article
        className="resume-paper"
        style={{ '--resume-brush': brush.style.fontFamily, '--resume-hand': hand.style.fontFamily }}
        dangerouslySetInnerHTML={{ __html: renderResume() }}
      />
      <BackToTopButton />
    </main>
  )
}
