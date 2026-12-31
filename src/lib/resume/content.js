// Public-facing resume draft. The current-role descriptions are generalised
// from Rain's professional review; no internal artefacts or identifiers belong here.
export const resume = {
  name: 'Rain Ruan',
  title: 'Software Developer & Digital Designer',
  // The PDF is formal, so it can be sent anywhere. The recipe book tells the
  // same facts in the site's own voice: every `page` below is for the web page.
  profile: [
    'BI Analyst working in data engineering and developing analytics engineering skills, with a background in software development and digital design. Experienced in AI-assisted development, combining code review, hands-on testing and UX iteration to deliver intuitive, reliable products.',
  ],
  profileHighlight: 'Focused on automating repetitive tasks and building efficient, reusable workflows.',
  page: {
    profile: [
      'By day I’m a BI Analyst working in data engineering, and growing into analytics engineering. The rest of the time I design and build apps of my own.',
      'Problem first, tool second. I build with AI, test by hand and keep polishing until it feels easy to use.',
    ],
    profileHighlight: 'If a task keeps repeating, I’d rather automate it.',
  },
  contact: [
    { label: 'Phone', text: '+64 22 021 8834', href: 'tel:+64220218834' },
    { label: 'Email', text: 'rainryy@gmail.com', href: 'mailto:rainryy@gmail.com' },
    { label: 'LinkedIn', text: 'linkedin.com/in/rain-ruan', href: 'https://www.linkedin.com/in/rain-ruan/' },
    { label: 'GitHub', text: 'github.com/AticeRuan', href: 'https://github.com/AticeRuan' },
    { label: 'Website', text: 'rain-ruan.info', href: 'https://www.rain-ruan.info' },
    { label: 'Live apps', text: 'rain-dev.site/en', href: 'https://rain-dev.site/en/' },
  ],
  work: [
    {
      title: 'Business Intelligence Analyst | Data Engineering',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'February 2025 to present',
      bullets: [
        'Contribute to the Next Gen Data programme, working with engineers, BI colleagues and business stakeholders to solve enterprise data and reporting challenges.',
        'Develop data models in SAP BW and reusable SQL and dbt transformations on AWS (Amazon Redshift), including full-refresh testing and data validation.',
        'Designed interactive HTML guides that simplify development, deployment and data validation workflows.',
        'Prototyped an Amazon QuickSight interface for data-quality investigations, and a Power Apps and SharePoint tool with form validation and draft saving.',
        'Collaborate through Git feature branches, pull requests, peer review and staging validation.',
        'Translate technical data exceptions into business-readable classifications and validate requirements with stakeholders.',
      ],
      page: [
        'Part of the Next Gen Data programme, solving data and reporting problems with engineers and business teams.',
        'Build data models in SAP BW, and reusable SQL and dbt transformations on AWS (Amazon Redshift), tested before they ship.',
        'Turn complicated workflows into interactive guides people can follow.',
      ],
    },
    {
      title: 'Intern Developer',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'July 2024 to January 2025 (fixed-term)',
      bullets: [
        'Collaborated with the BI team to develop digital solutions for internal business processes.',
        'Applied mobile development, database design and API development in an internship project, working remotely with business and technical colleagues.',
      ],
      page: [
        'Worked with the BI team on digital tools for everyday business processes, from the mobile app to its database and API.',
      ],
    },
    {
      title: 'Web Developer (Contract)',
      organisation: 'WenLaunch Studios',
      // The former CV said “Now” in 2024; do not assume the contract is ongoing.
      date: 'Selected contract work from May 2024',
      bullets: [
        'Contributed to Vanta World and Glitch Fits, developing responsive web pages and interactive elements with Next.js, React and Framer Motion.',
        'Collaborated with designers to translate Figma mock-ups into functional interfaces, using Tailwind CSS for consistent, reusable styling.',
      ],
      page: [
        'Turned designers’ Figma files into responsive, moving web pages for Vanta World and Glitch Fits.',
      ],
    },
  ],
  projects: [
    {
      title: 'Danzi | Collaborative List App',
      organisation: 'Independent Developer & UX Designer',
      date: 'December 2026',
      bullets: [
        'Designed a mobile-first checklist for everyday tasks, with link-based sharing, household groups and item assignment without account registration.',
        'Implemented collaborative synchronisation, offline change queuing and automatic completion and clean-up rules using Next.js, React, TypeScript, Cloudflare Workers and D1.',
        'Created a gouache-inspired interface with interchangeable everyday scenes and progressive onboarding to make sharing and managing lists feel natural.',
      ],
    },
    {
      title: 'HupCast | Voice-Guided Workout App',
      organisation: 'Independent Developer & UX Designer',
      date: '2026',
      bullets: [
        'Built a mobile-first bilingual workout app with timed and rep-based exercises, a drag-and-drop workout builder, saved routines and automatic training history, using Next.js and MongoDB.',
        'Designed voice-coaching schedules that prevent overlapping cues, with Azure Speech voice packs, device speech fallback, optional captions and clear visual progress.',
        'Configured and integrated the Model Context Protocol (MCP) for external AI assistants, including scoped authorisation and server-side input validation; designed structured prompts for exercise and routine imports.',
      ],
    },
    {
      title: 'iOS App for Ballance Agri-Nutrients',
      organisation: 'Mobile App Developer | Internship Project',
      date: '2024',
      bullets: [
        'Developed a React Native iOS application to help transition a paper-based process to a digital solution.',
        'Designed a Microsoft SQL Server database and built a Node.js and Express.js backend with RESTful API communication.',
      ],
    },
    {
      title: 'Vanta World',
      organisation: 'Frontend Developer | Contract Work',
      date: 'May 2024',
      bullets: [
        'Built a responsive landing page and interactive map with Next.js and React, incorporating animations and transitions with Framer Motion.',
        'Translated Figma designs into interactive components and implemented responsive styling with Tailwind CSS.',
      ],
    },
    {
      title: 'Jinsook Taylor Web Gallery',
      organisation: 'Full Stack Developer | Academic Project',
      date: 'May 2024',
      bullets: [
        'Designed and developed a full-stack web gallery with MongoDB, Express.js, React and Node.js.',
        'Implemented authentication with JWT and bcrypt, RESTful APIs for content management, and responsive React interfaces with Tailwind CSS.',
      ],
    },
    {
      title: 'Isa Kamera Portfolio Website',
      organisation: 'Full Stack Developer | Independent Project',
      date: 'December 2023',
      bullets: [
        'Developed a responsive React portfolio website with Firebase authentication, real-time data and cloud storage.',
        'Designed a content management system that allows the client to manage their own portfolio content.',
      ],
    },
  ],
  education: {
    institution: 'Toi Ohomai Institute of Technology',
    location: 'Tauranga, New Zealand',
    degree: 'Bachelor of Applied Information Technology',
    date: '2022 to 2024',
    // two commendation letters: July and December 2024
    award: 'Student Commendation ×2, 2024',
  },
  // What Rain can do, apart from what Rain does it with (`tools`), so that a
  // skill never stands in a row of products.
  skills: [
    { label: 'Data', items: ['Data Modelling', 'ELT Development', 'Data Transformation', 'Data Validation', 'Database Design'] },
    { label: 'Development', items: ['Frontend & Mobile Development', 'RESTful API Development', 'AI-Assisted Development', 'MCP Integration', 'Context Engineering'] },
    { label: 'Design', items: ['UI/UX Design', 'User-Centred Design', 'Responsive Design', 'Interactive Prototyping', 'Technical Documentation'] },
  ],
  // The web page has the groups' names and a part's `web` items, where it has
  // them; the PDF has a line for each part.
  tools: [
    { group: 'Data & Analytics', parts: [
      { label: 'Data & Databases', items: ['SAP BW', 'dbt Cloud', 'MongoDB', 'MySQL'] },
      { label: 'Analytics', items: ['Power BI', 'SAP Analytics Cloud', 'Amazon QuickSight'] },
    ] },
    { group: 'Cloud & Platforms', parts: [
      { label: 'Amazon (AWS)', items: ['Redshift', 'Athena'] },
      { label: 'Microsoft', items: ['SQL Server', 'Azure AI Speech', 'Power Apps', 'Power Automate', 'SharePoint', 'Excel'], web: ['SQL Server', 'Azure AI Speech', 'Power Apps', 'Power Automate', 'Excel'] },
      { label: 'Google Cloud', items: ['Firebase (Firestore, Cloud Storage, Authentication)'], web: ['Firebase'] },
      { label: 'Cloudflare', items: ['Workers', 'D1'] },
    ] },
    { group: 'Code & Design', parts: [
      { label: 'Languages', items: ['SQL', 'JavaScript', 'TypeScript', 'Python', 'C#', 'HTML5', 'CSS3'], web: ['SQL', 'JavaScript', 'TypeScript', 'Python'] },
      { label: 'Frameworks', items: ['React.js', 'Next.js', 'React Native', 'Node.js', 'Express.js', 'Tailwind CSS', 'Framer Motion', 'Redux'], web: ['React.js', 'Next.js', 'React Native', 'Node.js', 'Tailwind CSS'] },
      { label: 'Design & Workflow', items: ['Figma', 'Git', 'Docker'], web: ['Figma', 'Git'] },
    ] },
  ],
}
