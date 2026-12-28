// Public-facing resume draft. The current-role descriptions are generalised
// from Rain's professional review; no internal artefacts or identifiers belong here.
export const resume = {
  name: 'Rain Ruan',
  title: 'Software Developer & Digital Designer',
  profile: [
    'By day I’m a BI Analyst working in data engineering, and growing into analytics engineering. The rest of the time I design and build apps of my own.',
    'Problem first, tool second. I build with AI, test by hand and keep polishing until it feels easy to use.',
  ],
  profileHighlight: 'If a task keeps repeating, I’d rather automate it.',
  contact: [
    { label: 'Phone', text: '+64 22 021 8834', href: 'tel:+64220218834' },
    { label: 'Email', text: 'rainryy@gmail.com', href: 'mailto:rainryy@gmail.com' },
    { label: 'LinkedIn', text: 'linkedin.com/in/rain-ruan', href: 'https://www.linkedin.com/in/rain-ruan/' },
    { label: 'GitHub', text: 'github.com/AticeRuan', href: 'https://github.com/AticeRuan' },
    { label: 'Website', text: 'rain-ruan.info', href: 'https://rain-ruan.info' },
  ],
  work: [
    {
      title: 'Business Intelligence Analyst | Data Engineering',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'February 2025 to present',
      bullets: [
        'Part of the Next Gen Data programme, solving data and reporting problems with engineers and business teams.',
        'Build data models in SAP BW, and reusable SQL and dbt transformations on AWS (Amazon Redshift), tested before they ship.',
        'Turn complicated workflows into interactive guides people can follow.',
        'Explain data problems in plain words, and check the fix with the people who need it.',
        'Prototype small tools in Amazon QuickSight, Power Apps and SharePoint.',
      ],
    },
    {
      title: 'Intern Developer',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'July 2024 to January 2025 (fixed-term)',
      bullets: [
        'Worked with the BI team on digital tools for everyday business processes, from the mobile app to its database and API.',
      ],
    },
    {
      title: 'Web Developer (Contract)',
      organisation: 'WenLaunch Studios',
      // The former CV said “Now” in 2024; do not assume the contract is ongoing.
      date: 'Selected contract work from May 2024',
      bullets: [
        'Turned designers’ Figma files into responsive, moving web pages for Vanta World and Glitch Fits.',
      ],
    },
  ],
  projects: [
    {
      title: 'Danzi | Collaborative List App',
      organisation: 'Independent Developer & UX Designer | In development',
      date: 'December 2026',
      recent: true,
      bullets: [
        'A shared list for everyday tasks. Send a link and start; no account needed.',
        'Works offline and syncs when you’re back. Hand-painted look, with scenes you can swap.',
        'Next.js, React, TypeScript, Cloudflare Workers and D1.',
      ],
    },
    {
      title: 'HupCast | Voice-Guided Workout App',
      organisation: 'Independent Developer & UX Designer',
      date: '2026',
      recent: true,
      bullets: [
        'A workout coach that talks you through it, in two languages, so you don’t have to watch the screen.',
        'Build your own routine, or let an AI assistant add one through the Model Context Protocol (MCP).',
        'Next.js, MongoDB and Azure Speech.',
      ],
    },
    {
      title: 'iOS App for Ballance Agri-Nutrients',
      organisation: 'Mobile App Developer | Internship Project',
      date: '2024',
      bullets: [
        'Helped move a paper process onto the phone.',
        'React Native, Node.js, Express.js and SQL Server.',
      ],
    },
    {
      title: 'Vanta World',
      organisation: 'Frontend Developer | Contract Work',
      date: 'May 2024',
      bullets: [
        'A landing page and interactive map, full of movement.',
        'Next.js, React, Framer Motion and Tailwind CSS.',
      ],
    },
    {
      title: 'Jinsook Taylor Web Gallery',
      organisation: 'Full Stack Developer | Academic Project',
      date: 'May 2024',
      bullets: [
        'An online gallery with its own secure content manager.',
        'MongoDB, Express.js, React and Node.js.',
      ],
    },
    {
      title: 'Isa Kamera Portfolio Website',
      organisation: 'Full Stack Developer | Independent Project',
      date: 'December 2023',
      bullets: [
        'A portfolio the client can update without me.',
        'React and Firebase.',
      ],
    },
  ],
  education: {
    institution: 'Toi Ohomai Institute of Technology',
    location: 'Tauranga, New Zealand',
    degree: 'Bachelor of Applied Information Technology',
    date: '2022 to 2024',
  },
  skills: [
    { group: 'Data Engineering & Analytics', items: ['SAP BW', 'SQL', 'dbt Cloud', 'ETL', 'Database Design', 'Data Modelling', 'Data Transformation', 'AWS', 'Amazon Redshift', 'Amazon Athena', 'Power BI', 'Amazon QuickSight', 'SAP Analytics Cloud'], webItems: ['SAP BW', 'SQL', 'dbt Cloud', 'ETL', 'Database Design', 'Data Modelling', 'AWS', 'Amazon Redshift', 'Amazon Athena', 'Power BI', 'Amazon QuickSight', 'SAP Analytics Cloud'] },
    { group: 'Development & Automation', items: ['Enterprise Solutions', 'Vibe Coding', 'MCP Configuration & Integration', 'Context Engineering', 'Git', 'Docker', 'Agile/Scrum', 'Power Apps', 'Power Automate', 'SharePoint'], webItems: ['Enterprise Solutions', 'Vibe Coding', 'MCP Configuration & Integration', 'Context Engineering', 'Git', 'Power Apps', 'Power Automate'] },
    { group: 'Frontend & Mobile Development', items: ['React.js', 'Next.js', 'React Native', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Framer Motion', 'Redux'], webItems: ['React.js', 'Next.js', 'React Native', 'JavaScript', 'TypeScript', 'Tailwind CSS'] },
    { group: 'Backend & Databases', items: ['Node.js', 'Express.js', 'C#', 'Python', 'RESTful APIs', 'MongoDB', 'Firebase', 'MySQL', 'SQL Server', 'JWT'], webItems: ['Node.js', 'RESTful APIs', 'MongoDB', 'Firebase', 'SQL Server', 'MySQL'] },
    { group: 'Design & Prototyping', items: ['Figma', 'UI/UX Design', 'User-Centred Design', 'UX Iteration', 'Responsive Design', 'Information Design', 'Interactive Prototyping', 'Technical Documentation'], webItems: ['Figma', 'UI/UX Design', 'UX Iteration', 'Responsive Design'] },
  ],
}
