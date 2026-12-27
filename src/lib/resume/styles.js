// Shared styling for the web page and standalone, offline-downloadable HTML.
export const resumeStyles = `
.resume-paper, .resume-paper * { box-sizing: border-box; }
.resume-paper {
  --ink: #17352e;
  --muted: #50675c;
  --red: #a92c24;
  position: relative;
  color: var(--ink);
  max-width: 1060px;
  margin-inline: auto;
  padding: clamp(2rem, 5vw, 4.25rem);
  font-family: var(--resume-hand, system-ui, sans-serif);
  font-size: 15px;
  line-height: 1.65;
  font-weight: 400;
  border: 0 solid transparent;
  border-image: url('/paint/fpaper.webp') 64 fill / 32px / 8px round;
  background: linear-gradient(#fffefb, #fffefb) 6px 6px / calc(100% - 26px) calc(100% - 24px) no-repeat;
}
.resume-paper::before {
  content: '';
  position: absolute;
  top: -18px;
  left: calc(50% - 24px);
  width: 48px;
  height: 48px;
  background: url('/paint/mag_red.webp') center / contain no-repeat;
  pointer-events: none;
}
.resume-paper h1, .resume-paper h2, .resume-paper h3,
.resume-paper p, .resume-paper ul, .resume-paper address { margin: 0; }
.resume-paper h1, .resume-paper h2 {
  font-family: var(--resume-brush, system-ui, sans-serif);
  font-weight: 400;
  letter-spacing: -0.025em;
  line-height: 1.1;
}
.resume-heading { padding-bottom: 1.75rem; border-bottom: 3px solid var(--ink); border-radius: 0 0 18% 1%; }
.resume-heading h1 { font-size: clamp(3.2rem, 7.2vw, 5.5rem); }
.resume-paper .resume-role {
  font-size: clamp(1rem, 2.5vw, 1.45rem);
  font-weight: 700;
  color: var(--red);
  margin-top: 0.3rem;
}
.resume-profile { margin-top: 1.3rem; max-width: 56rem; }
.resume-profile p + p { margin-top: 0.6rem; }
.resume-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  padding-top: 2rem;
}
.resume-side-column { border-left: 1px solid #d8dcd1; padding-left: clamp(1.25rem, 3vw, 2rem); min-width: 0; }
.resume-section + .resume-section { margin-top: 2rem; }
.resume-paper .resume-section-title {
  font-size: clamp(1.5rem, 2vw, 1.95rem);
  margin-bottom: 1.1rem;
  padding-bottom: 0.45rem;
  border-bottom: 3px solid #b5dfce;
  border-radius: 0 0 7% 1%;
}
.resume-paper h3 { font-size: 1.02rem; line-height: 1.5; font-weight: 750; overflow-wrap: anywhere; }
.resume-entry + .resume-entry { margin-top: 1.15rem; padding-top: 1.15rem; border-top: 1px solid #e5e4da; }
.resume-organisation { font-size: 0.93rem; font-weight: 550; color: var(--muted); }
.resume-paper .resume-date { font-size: 0.83rem; color: var(--muted); margin-top: 0.15rem; }
.resume-entry ul { padding-left: 1.12rem; margin-top: 0.48rem; list-style: disc; }
.resume-entry li { padding-left: 0.12rem; margin-top: 0.2rem; }
.resume-entry li::marker { color: var(--red); }
.resume-contact { font-style: normal; font-size: 0.9rem; }
.resume-contact > div + div { margin-top: 0.6rem; }
.resume-contact span { display: block; color: var(--muted); font-size: 0.78rem; }
.resume-contact a { color: var(--ink); text-decoration: underline; text-decoration-color: #94b4a3; text-underline-offset: 3px; overflow-wrap: anywhere; }
.resume-contact a:hover { color: var(--red); }
.resume-contact a:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
.resume-paper .resume-coursework { margin-top: 0.8rem; font-size: 0.91rem; }
.resume-skill-group + .resume-skill-group { margin-top: 1rem; }
.resume-paper .resume-skills { padding: 0; display: flex; flex-wrap: wrap; gap: 0.28rem; list-style: none; margin-top: 0.35rem; }
.resume-skills li { padding: 0.24rem 0.65rem 0.35rem; font-size: 0.79rem; border: 0 solid transparent; border-image: url('/paint/chip_mint.webp') 45 fill / 12px stretch; }
.resume-skills-1 li { border-image-source: url('/paint/chip_yel.webp'); }
.resume-skills-2 li { border-image-source: url('/paint/chip_blue.webp'); }
.resume-skills-3 li { border-image-source: url('/paint/chip_peach.webp'); }
.resume-award p { font-size: 0.88rem; }
@media (max-width: 699px) {
  .resume-paper { padding: 2.5rem 1.4rem 2rem; }
  .resume-grid { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
  .resume-side-column { border-left: 0; padding-left: 0; }
}
@media print {
  @page { margin: 14mm; }
  .resume-paper { padding: 0; max-width: none; border-image: none; background: white; font-size: 10pt; line-height: 1.4; }
  .resume-paper::before { display: none; }
  .resume-heading h1 { font-size: 36pt; }
  .resume-paper .resume-role { font-size: 14pt; }
  .resume-grid { grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr); gap: 6mm; padding-top: 5mm; }
  .resume-side-column { padding-left: 4mm; border-left: 1px solid #d8dcd1; }
  .resume-paper .resume-section-title { font-size: 16pt; }
  .resume-entry, .resume-skill-group, .resume-contact > div { break-inside: avoid; }
  .resume-section-title { break-after: avoid; }
  .resume-skills li { border: 1px solid #b5dfce; border-image: none; border-radius: 4px; }
}
`
