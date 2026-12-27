import { resume } from './content'

// One semantic HTML rendering for the site and the downloaded document.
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
    <p class="resume-organisation">${escape(item.organisation)}</p>
    <p class="resume-date">${escape(item.date)}</p>
    <ul>${item.bullets.map((bullet) => `<li>${escape(bullet)}</li>`).join('')}</ul>
  </div>`).join('')

export function renderResume() {
  const { name, title, profile, contact, work, projects, education, skills, awards } = resume

  return `
    <header class="resume-heading">
      <h1>${escape(name)}</h1>
      <p class="resume-role">${escape(title)}</p>
      <div class="resume-profile">${profile.map((paragraph) => `<p>${escape(paragraph)}</p>`).join('')}</div>
    </header>
    <div class="resume-grid">
      <div class="resume-main-column">
        ${section('resume-work', 'Work Experience', experience(work))}
        ${section('resume-projects', 'Recent Project Experience', experience(projects))}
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
            <p class="resume-coursework"><strong>Relevant Coursework:</strong> ${escape(education.coursework)}</p>
          </div>`)}
        ${section('resume-skills', 'Technical Skills', skills.map(({ group, items }, index) => `
          <div class="resume-skill-group">
            <h3>${escape(group)}</h3>
            <ul class="resume-skills resume-skills-${index}">${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
          </div>`).join(''))}
        ${section('resume-awards', 'Awards and Recognition', awards.map((award) => `
          <div class="resume-entry resume-award">
            <h3>${escape(award.title)}</h3>
            <p>${escape(award.institution)}</p>
            <p class="resume-date">${escape(award.date)}</p>
          </div>`).join(''))}
      </div>
    </div>`
}
