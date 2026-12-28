// Public-facing resume draft. The current-role descriptions are generalised
// from Rain's professional review; no internal artefacts or identifiers belong here.
export const resume = {
  name: 'Rain Ruan',
  title: 'Software Developer & Digital Designer',
  profile: [
    'I work as a BI Analyst in data engineering, developing my analytics engineering skills while pursuing my passion for software development and digital design. I use AI-assisted development (vibe coding), hands-on testing and UX iteration to build intuitive products.',
  ],
  profileHighlight: 'I enjoy automating repetitive tasks and excel at building efficient, reusable workflows.',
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
      webSummary: 'Next Gen Data programme: working with engineers and business teams to solve enterprise data and reporting challenges across SAP BW and AWS using SQL and dbt.',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'February 2025 to present',
      bullets: [
        'Contribute to the Next Gen Data programme, working with engineers, BI colleagues and business stakeholders to solve enterprise data and reporting challenges.',
        'Develop data models in SAP BW and reusable SQL and dbt transformations on AWS (Amazon Redshift), including full-refresh testing and data validation.',
        'Designed interactive HTML guides to simplify complex development, deployment and data validation workflows.',
        'Prototyped an Amazon QuickSight interface with filters and detailed views for data-quality investigations.',
        'Collaborate via Git feature branches, pull requests, peer review and staging validation to deliver dependable changes.',
        'Translate technical data exceptions into business-readable classifications and validate requirements with stakeholders.',
        // Reported prototype; confirm the latest status before publishing.
        'Developing a Power Apps and SharePoint prototype with form validation, draft saving and data persistence.',
      ],
    },
    {
      title: 'Intern Developer',
      webSummary: 'Developed digital solutions for internal business processes with the BI team.',
      organisation: 'Ballance Agri-Nutrients Ltd',
      date: 'July 2024 to January 2025 (fixed-term)',
      bullets: [
        'Collaborated with the BI team to develop digital solutions for internal business processes.',
        'Applied mobile development, database design and API development in an internship project, working remotely with business and technical colleagues.',
      ],
    },
    {
      title: 'Web Developer (Contract)',
      webSummary: 'Built responsive interfaces and interactive web experiences with designers.',
      organisation: 'WenLaunch Studios',
      // The former CV said “Now” in 2024; do not assume the contract is ongoing.
      date: 'Selected contract work from May 2024',
      bullets: [
        'Contributed to Vanta World and Glitch Fits, developing responsive web pages and interactive elements with Next.js, React and Framer Motion.',
        'Collaborated with designers to translate Figma mock-ups into functional interfaces, using Tailwind CSS for consistent, reusable styling.',
      ],
    },
  ],
  projects: [
    {
      title: 'Danzi | Collaborative List App',
      webSummary: 'Shared household lists with task assignment, offline sync and a gouache-inspired interface.',
      organisation: 'Independent Developer & UX Designer | In development',
      date: 'December 2026',
      recent: true,
      bullets: [
        'Designed a mobile-first checklist for everyday tasks, with link-based sharing, household groups and item assignment without account registration.',
        'Implemented collaborative synchronisation, offline change queuing and automatic completion and clean-up rules using Next.js, React, TypeScript, Cloudflare Workers and D1.',
        'Created a gouache-inspired interface with interchangeable everyday scenes and progressive onboarding to make sharing and managing lists feel natural.',
      ],
    },
    {
      title: 'HupCast | Voice-Guided Workout App',
      webSummary: 'Bilingual voice-guided workouts with Azure Speech, custom routines and MCP integration.',
      organisation: 'Independent Developer & UX Designer',
      date: '2026',
      recent: true,
      bullets: [
        'Built a mobile-first bilingual workout app with timed and rep-based exercises, a drag-and-drop workout builder, saved routines and automatic training history, using Next.js and MongoDB.',
        'Designed voice-coaching schedules that prevent overlapping cues, with Azure Speech voice packs, device speech fallback, optional captions and clear visual progress.',
        'Configured and integrated the Model Context Protocol (MCP) for external AI assistants, including scoped authorisation and server-side input validation; designed structured prompts for exercise and routine imports.',
      ],
    },
    {
      title: 'iOS App for Ballance Agri-Nutrients',
      webSummary: 'Digitised paper-based processes with React Native, Node.js and SQL Server.',
      organisation: 'Mobile App Developer | Internship Project',
      date: '2024',
      bullets: [
        'Developed a React Native iOS application to help transition a paper-based process to a digital solution.',
        'Designed a Microsoft SQL Server database and built a Node.js and Express.js backend with RESTful API communication.',
      ],
    },
    {
      title: 'Vanta World',
      webSummary: 'Responsive landing page and interactive map with Next.js and Framer Motion.',
      organisation: 'Frontend Developer | Contract Work',
      date: 'May 2024',
      bullets: [
        'Built a responsive landing page and interactive map with Next.js and React, incorporating animations and transitions with Framer Motion.',
        'Translated Figma designs into interactive components and implemented responsive styling with Tailwind CSS.',
      ],
    },
    {
      title: 'Jinsook Taylor Web Gallery',
      webSummary: 'Full-stack gallery with secure content management and responsive design.',
      organisation: 'Full Stack Developer | Academic Project',
      date: 'May 2024',
      bullets: [
        'Designed and developed a full-stack web gallery with MongoDB, Express.js, React and Node.js.',
        'Implemented authentication with JWT and bcrypt, RESTful APIs for content management, and responsive React interfaces with Tailwind CSS.',
      ],
    },
    {
      title: 'Isa Kamera Portfolio Website',
      webSummary: 'Responsive portfolio and self-managed content system using React and Firebase.',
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
    coursework: 'Data structures, algorithms, web development, database management, artificial intelligence, prompt engineering, human-computer interaction and project management.',
  },
  skills: [
    { group: 'Data Engineering & Analytics', items: ['SAP BW', 'SQL', 'dbt', 'ETL', 'Database Design', 'Data Modelling', 'Data Transformation', 'AWS', 'Amazon Redshift', 'Amazon Athena', 'Power BI', 'Amazon QuickSight', 'SAP Analytics Cloud'], webItems: ['SAP BW', 'SQL', 'dbt', 'ETL', 'Database Design', 'Data Modelling', 'AWS', 'Amazon Redshift', 'Amazon Athena', 'Power BI', 'Amazon QuickSight', 'SAP Analytics Cloud'] },
    { group: 'Development & Automation', items: ['Enterprise Solutions', 'Vibe Coding', 'MCP Configuration & Integration', 'Context Engineering', 'Git', 'Docker', 'Agile/Scrum', 'Power Apps', 'Power Automate', 'SharePoint'], webItems: ['Enterprise Solutions', 'Vibe Coding', 'MCP Configuration & Integration', 'Context Engineering', 'Git', 'Power Apps', 'Power Automate'] },
    { group: 'Frontend & Mobile Development', items: ['React.js', 'Next.js', 'React Native', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'Framer Motion', 'Redux'], webItems: ['React.js', 'Next.js', 'React Native', 'JavaScript', 'TypeScript', 'Tailwind CSS'] },
    { group: 'Backend & Databases', items: ['Node.js', 'Express.js', 'C#', 'Python', 'RESTful APIs', 'MongoDB', 'Firebase', 'MySQL', 'SQL Server', 'JWT'], webItems: ['Node.js', 'RESTful APIs', 'MongoDB', 'Firebase', 'SQL Server', 'MySQL'] },
    { group: 'Design & Prototyping', items: ['Figma', 'UI/UX Design', 'User-Centred Design', 'UX Iteration', 'Responsive Design', 'Information Design', 'Interactive Prototyping', 'Technical Documentation'], webItems: ['Figma', 'UI/UX Design', 'UX Iteration', 'Responsive Design'] },
  ],
}
