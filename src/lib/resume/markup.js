import { resume } from './content.js'

// Concise online resume; the formal PDF keeps the full experience bullets and skills.
// Escape all copy, including links, rather than interpreting it as markup.
const escape = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character])

const section = (id, title, content) => `
  <section class="resume-section" aria-labelledby="${id}">
    <h2 id="${id}" class="resume-section-title">${escape(title)}</h2>
    ${content}
  </section>`

const experience = (items) => items.map((item) => `
  <div class="resume-entry">
    <h3>${escape(item.title)}</h3>
    <p class="resume-entry-meta"><span class="resume-organisation">${escape(item.organisation)}</span> <span class="resume-date">${escape(item.date)}</span></p>
    <p class="resume-summary">${escape(item.webSummary || item.bullets[0] || '')}</p>
  </div>`).join('')

export function renderResume() {
  const { name, title, profile, profileHighlight, contact, work, projects, education, skills } = resume

  return `
    <header class="resume-heading">
      <h1>${escape(name)}</h1>
      <p class="resume-role">${escape(title)}</p>
      <div class="resume-profile">${profile.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}${profileHighlight ? `<p class="resume-profile-highlight"><strong>${escape(profileHighlight)}</strong></p>` : ''}</div>
    </header>
    <div class="resume-grid">
      <div class="resume-main-column">
        ${section('resume-work', 'Work Experience', experience(work))}
        ${section('resume-projects', 'Selected Development Projects', experience(projects))}
      </div>
      <div class="resume-side-column">
        ${section('resume-contact', 'Contact', `
          <address class="resume-contact">
            ${contact.map(({ label, text, href }) => `<div><span>${escape(label)}</span><a href="${escape(href)}">${escape(text)}</a></div>`).join('')}
          </address>`)}
        ${section('resume-education', 'Education History', `
          <div class="resume-entry">
            <h3>${escape(education.degree)}</h3>
            <p class="resume-organisation">${escape(education.institution)}</p>
            <p>${escape(education.location)}</p>
            <p class="resume-date">${escape(education.date)}</p>
          </div>`)}
        ${section('resume-skills', 'Technical Skills', skills.map(({ group, items, webItems }, index) => `
          <div class="resume-skill-group">
            <h3>${escape(group)}</h3>
            <ul class="resume-skills resume-skills-${index}">${(webItems || items).map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
          </div>`).join(''))}

      </div>
    </div>`
}
