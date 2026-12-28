// Pages for the projects that were in the database before it had blocks. Once a
// project's blocks or name are saved there, those are used instead.
export const written = {
  // Dazza: Locked In, a Family Planner for a Teenager
  '6b304520f8aebc90675d4ad3': {
    name: 'Dazza Locked In',
    blocks: [
      { type: 'lead', text: 'A private family web app that helps a teenager keep up with learning, fitness and hobbies.' },
      { type: 'picture' },
      { type: 'text', title: 'One page a day', text: 'School subjects, workouts, sport, music, speedcubing and family calendar events come together in one daily to-do page, with streaks and goals.' },
      { type: 'cards', title: 'Something for everyone at home', cards: [{ title: 'For parents', text: 'A stats dashboard gives a clear analysis of progress, with charts for daily habits, scores and topics mastered in each subject, training, music and speedcubing, and a PDF export.' }, { title: 'For the cuber', text: 'The app connects by Bluetooth to a GAN Smart Timer and records each solve the moment the timer stops.' }, { title: 'For training', text: 'Coach mode talks through the day’s workout in a natural AI voice, counting reps and timing sets and rests.' }] },
      { type: 'text', title: 'From a chat to the planner', text: 'An MCP server secured with OAuth lets ChatGPT turn tutoring, workout and idea chats into planner records, with no copying or typing.' },
      { type: 'text', title: 'Three themes', text: 'It comes in Emerald, Pop and Frost, for phones and computers.' },
      { type: 'skills' },
      { type: 'note', text: 'The app is private to the family, so there is no public link, and the pictures show made-up data.' },
    ],
  },
  // HupCast: Voice-Coached Workout Timer
  '6b2fa9c36774a2e0ffea5cb9': {
    name: 'HupCast',
    blocks: [
      { type: 'lead', text: 'Your workout, your way. A coach in your pocket.' },
      { type: 'picture' },
      { type: 'text', title: 'Press Start', text: 'HupCast (呼哈练) is a phone-first workout timer for the web, in Chinese and English. Add exercises by time or by count, press Start, and a voice coach takes you through it.' },
      { type: 'list', title: 'What the coach does', items: ['Names each exercise, counts down, calls halfway and adds encouragement, with every line scheduled so sounds never overlap.', 'Speaks with Azure AI voices and falls back to the device’s own voice.'] },
      { type: 'list', title: 'Easy to follow without sound', items: ['A small body figure shows which parts of the body each exercise trains, and the screen’s colours make the workout easy to follow.', 'Workouts can be paused and shrunk to a floating button.', 'Lists can be reordered by dragging and saved, and training is recorded in history charts.'] },
      { type: 'text', title: 'Let your AI build the workout', text: 'External AI assistants such as Claude or ChatGPT can connect through an MCP server secured with OAuth to add exercises or build a complete new workout list. They can only add, never read, change or delete what is already there.' },
      { type: 'skills' },
      { type: 'links' },
      { type: 'note', text: 'The live site needs a one-time trial code. Please get in touch through the contact page and I will send you one.' },
    ],
  },
  // Chill Otters Landing Page
  '6792ca3ad1ddb34ac4263de0': {
    name: 'Chill Otters',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'An engaging software agency website featuring sophisticated scroll-driven animations.' },
      { type: 'list', title: 'What moves', items: ['Interactive service cards with spring physics', 'Parallax effects and smooth transitions', 'Scroll-triggered transformations', 'Floating cloud elements', 'Dynamic 3D rotations that respond to user interaction'] },
      { type: 'text', title: 'How it scrolls', text: 'Built with React and Framer Motion, with TailwindCSS for styling and Lenis for smooth scrolling. The design adapts seamlessly between desktop and mobile views.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Ballance Agri-Nutrient: Site Checklist Mobile App
  '6752cda84673f0083517e20e': {
    name: 'Ballance Checklist',
    blocks: [
      { type: 'lead', text: 'An enterprise application developed for Ballance Agri-Nutrients Ltd. to streamline site inspection and maintenance.' },
      { type: 'picture' },
      { type: 'cards', title: 'Two halves of one system', cards: [{ title: 'Admin console', text: 'Based on React.' }, { title: 'Mobile app', text: 'Built with React Native.' }] },
      { type: 'list', title: 'What it manages, across multiple locations', items: ['Site checklists', 'Maintenance tasks', 'Facility inspections'] },
      { type: 'skills' },
    ],
  },
  // Double Happy Food Ordering Mobile App
  '6752cd8f4673f0083517e209': {
    name: 'Double Happy',
    blocks: [
      { type: 'lead', text: 'A proof of concept for takeaway orders, on more than one platform.' },
      { type: 'picture' },
      { type: 'cards', title: 'Three parts', cards: [{ title: 'The customer’s app', text: 'A cross-platform mobile application (MAUI) for customers to place food orders.' }, { title: 'The shop’s portal', text: 'A Blazor-based admin web portal for takeaway staff to manage menu items and orders.' }, { title: 'The shared library', text: 'Common models and entities used across both platforms.' }] },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Hush-Hush Hunt Game
  '6752cd844673f0083517e206': {
    name: 'Hush-Hush Hunt',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'A hidden object puzzle game: find and click the images hidden within a grid before time runs out.' },
      { type: 'steps', title: 'How to play', items: ['Find all the target items on the grid in a limited amount of time.', 'Use the hints along the way.', 'Move up a level: more barriers, fewer hints.'] },
      { type: 'text', title: 'What keeps it lively', text: 'A dynamic background and responsive UI elements, such as animations, scaling effects, and sound integration.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Glitch Fits Landing Page
  '6752cd7b4673f0083517e203': {
    name: 'Glitch Fits',
    blocks: [
      { type: 'picture' },
      { type: 'text', title: 'The job', text: 'I developed the Glitch Fits landing page as a contractor for WenLaunch, who partnered with Glitch Fits on the project.' },
      { type: 'text', title: 'The page', text: 'Smooth animations and transitions, with a prominent form submission feature for user interaction. Designed with responsiveness in mind, it is fully compatible across various devices and browsers.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Jinsook Taylor Web Gallery
  '6752cd724673f0083517e1ff': {
    name: 'Jinsook Gallery',
    blocks: [
      { type: 'lead', text: 'A home on the web for the artwork and handmade goods of a local Taupo-based business.' },
      { type: 'picture' },
      { type: 'text', title: 'The art', text: 'Jinsook Taylor’s creations are inspired by children’s illustrations, fairytale themes, and abstract expressions. Users can explore the collection of personalized art paints, illustrations, and handmade goods.' },
      { type: 'text', title: 'Behind the gallery', text: 'A full-stack MERN application with JWT authentication, CRUD operations and a RESTful API.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Vanta World Frontend
  '6752cd584673f0083517e1f9': {
    name: 'Vanta World',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'An interactive map you can zoom, pan and pinch, inside an interactive web experience.' },
      { type: 'list', title: 'Around the map', items: ['Smooth carousels and dynamic hover states', 'Scroll-triggered effects', 'Parallax-style mouse tracking that brings UI elements to life', 'Contextual sound design'] },
      { type: 'text', title: 'What I took from it', text: 'This proof of concept for WenLaunch Studios deepened my skills in performance optimization, animation systems, and responsive design.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Rain Ruan Portfolio Website
  '67538acfc1b30928cd1368b0': {
    name: 'Rain Ruan Website',
    blocks: [
      { type: 'lead', text: 'It started as a practice project to learn Framer Motion and Next.js.' },
      { type: 'picture' },
      { type: 'steps', title: 'How it grew', items: ['A practice project, to learn the tools.', 'I polished and refined the design, removing unnecessary elements and incorporating more of my personal style.', 'I focused on the user experience and added Next.js API Routes, so new projects can be added as I grow.'] },
      { type: 'skills' },
      { type: 'links' },
    ],
  },
  // Isa Kamera Web App
  '6752cd4e4673f0083517e1f5': {
    name: 'Isa Kamera',
    blocks: [
      { type: 'picture' },
      { type: 'text', title: 'What she needed', text: 'The client is a food photographer and wants a site to showcase her work at a low cost.' },
      { type: 'text', title: 'What I made', text: 'Considering the ongoing need to update her portfolio, I designed this React.js web app. It integrates with Firebase Firestore, storage, and authentication, so she can change the content herself.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Pin and Grab Sern Stack Project
  '6752cd454673f0083517e1f1': {
    name: 'Pin and Grab',
    blocks: [
      { type: 'lead', text: 'A web platform to connect individual job seekers and clients.' },
      { type: 'picture' },
      { type: 'list', title: 'My part', items: ['Conceptualized the core idea of Pin and Grab.', 'Utilized React and MUI for development.', 'Designed and implemented React component structure and styling.'] },
      { type: 'text', title: 'How the team worked', text: 'SERN stack and a Docker development environment, with agile scrum and kanban methodology.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Health Lounge Papamoa Website
  '6752cd394673f0083517e1ed': {
    name: 'Health Lounge',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'A serene and informative online space, in the spirit of Huangdi Neijing.' },
      { type: 'text', title: 'Working with the therapist', text: 'I collaborated with a health therapist client, and created engaging and informative website content that aligns with the client’s practice.' },
      { type: 'text', title: 'Design to launch', text: 'Leveraging React and Material-UI, I designed, developed, and deployed the website.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Otter Tots Learning App
  '6752cd304673f0083517e1ea': {
    name: 'Otter Tots',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'An outdated UWP game, revised into an interactive and inspiring kids learning app.' },
      { type: 'text', title: 'Answers you can see', text: 'Visual elements are manipulated in response to game events: images and text change to show correct or incorrect answers.' },
      { type: 'cards', title: 'What I practised', cards: [{ title: 'The foundations', text: 'Variables, loops, conditionals, and functions.' }, { title: 'Beyond the basics', text: 'Asynchronous operations, exception handling, and custom data structures such as Array, List, and Dictionary.' }] },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Jinsook Taylor Business Card Design
  '6752cd634673f0083517e1fc': {
    name: 'Jinsook Cards',
    blocks: [
      { type: 'picture', beside: true },
      { type: 'lead', text: 'Business cards for Jinsook Taylor, a local artist and illustrator.' },
      { type: 'text', text: 'A whimsical and creative layout, inspired by Jinsook Taylor’s unique artistic style.' },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Selene App Prototype
  '6752ccfc4673f0083517e1e0': {
    name: 'Selene',
    blocks: [
      { type: 'lead', text: 'A lifestyle app for astronomy enthusiasts and moon lovers, named after the Greek goddess of the moon.' },
      { type: 'picture' },
      { type: 'cards', title: 'By the light of the moon', cards: [{ title: 'A moon clock', text: 'Detailed moon-related information for each day, within a sleek clock app interface.' }, { title: 'A pet werewolf', text: 'A pet simulator that lets users adopt and care for a werewolf within the app.' }] },
      { type: 'steps', title: 'From idea to prototype', items: ['Conceptualized the app.', 'Designed its UI using Photoshop and Figma.', 'Developed the prototype using C# and Visual Studio.'] },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Fishy Business Menu Pamphlet Design
  '6752ccd94673f0083517e1db': {
    name: 'Fishy Business',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'A menu pamphlet for Fishy Business, a local seafood restaurant.' },
      { type: 'list', title: 'On the pamphlet', items: ['High-quality images of the dishes, with descriptions and pricing', 'The restaurant’s own logo, color scheme, and typography', 'A clean and modern layout that puts the seafood first'] },
      { type: 'links' },
      { type: 'skills' },
    ],
  },
  // Experimental Perfume Film
  '6752cd284673f0083517e1e8': {
    name: 'Perfume Film',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'Can a film evoke the feeling of smell?' },
      { type: 'text', title: 'The experiment', text: 'An experimental short film exploring lighting and angle in studio film making. It combines visual and auditory elements to evoke the feeling of smell and the memories associated with different scents.' },
      { type: 'note', text: 'A production of my home studio, arranged, directed and filmed by myself.' },
      { type: 'skills' },
    ],
  },
  // Buds After Storm
  '6752cd204673f0083517e1e6': {
    name: 'Buds After Storm',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'A song about hope and resilience after a storm.' },
      { type: 'text', title: 'Where it came from', text: 'Music composition inspired by Nakashima Mika’s hit song Boku ga Shinou to Omotta no Wa (僕が死のうと思ったのは), in a J-pop style.' },
      { type: 'skills' },
    ],
  },
  // Sipplus Photoshoot Scene Video
  '6752cd1c4673f0083517e1e4': {
    name: 'Sipplus Shoot',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'Behind the scenes of a photoshoot for Sipplus, a local dry flower company.' },
      { type: 'text', title: 'On the day', text: 'The video captures the creative energy and collaboration between the photographer, models, and stylists.' },
      { type: 'text', title: 'My role', text: 'Director and editor of the video.' },
      { type: 'note', text: 'The video is used on Sipplus’s social media.' },
      { type: 'skills' },
    ],
  },
  // Summer Snow
  '6752ccec4673f0083517e1de': {
    name: 'Summer Snow',
    blocks: [
      { type: 'picture' },
      { type: 'lead', text: 'A fleeting summer moment, as tranquil as a summer snowfall.' },
      { type: 'text', title: 'The music', text: 'A musical composition with delicate melodies and soothing harmonies.' },
      { type: 'text', title: 'The cover', text: 'I also designed the cover photo of this song.' },
      { type: 'note', text: 'Published on QQ Music and NetEase Cloud Music.' },
      { type: 'skills' },
    ],
  },
}
