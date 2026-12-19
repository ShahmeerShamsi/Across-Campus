/* =====================================================================
   Across Campus — js/data.js
   The "mock database". Every page reads its sample data from here.
   Owner: Member 1 (Project Lead). Other members add their own sections
   (news, job fairs, sports, e-sports, blogs) through pull requests.
   ===================================================================== */
"use strict";

/**
 * Builds a date relative to today so the demo always looks "live".
 * acDate(0, 14, 30) = today at 2:30 PM, acDate(3, 9) = 3 days from now at 9:00 AM.
 */
function acDate(daysFromToday, hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(hour, minute || 0, 0, 0);
  return d.toISOString();
}

/* ---------- Event categories ---------- */
const CATEGORIES = [
  { id: "workshop", label: "Workshops", icon: "🛠️", blurb: "Hands-on skill building" },
  { id: "seminar", label: "Seminars", icon: "🎤", blurb: "Talks from experts" },
  { id: "club", label: "Clubs & Societies", icon: "🤝", blurb: "Meet your people" },
  { id: "jobfair", label: "Job Fairs", icon: "💼", blurb: "Internships and jobs" },
  { id: "sports", label: "Sports", icon: "🏅", blurb: "Matches and leagues" },
  { id: "cultural", label: "Cultural / Other", icon: "🎭", blurb: "Festivals, nights and more" }
];

/* ---------- Events (Member 2 uses these on Events, Details, Schedule) ---------- */
const EVENTS = [
  {
    id: "e101", title: "Intro to Git & GitHub Workshop", category: "workshop",
    start: acDate(0, 14), end: acDate(0, 16), venue: "Lab 102, CCSIS Building",
    organizer: "Computer Science Society", email: "css@campus.edu.pk",
    seats: 40, registered: 31, featured: true, tags: ["git", "coding", "beginner"],
    summary: "Learn commits, branches and pull requests in two hands-on hours.",
    description: [
      "Never used Git before? This beginner workshop walks you through version control from zero: what a repository is, how commits work, and how teams collaborate with branches and pull requests.",
      "Bring a laptop with Git installed. By the end you will have pushed your first project to GitHub."
    ],
    agenda: ["2:00 PM — What is version control?", "2:30 PM — Your first repository", "3:15 PM — Branches & pull requests", "3:45 PM — Q&A"]
  },
  {
    id: "e102", title: "Winter Food Festival", category: "cultural",
    start: acDate(0, 12), end: acDate(0, 17), venue: "Main Lawn",
    organizer: "Student Affairs Office", email: "studentaffairs@campus.edu.pk",
    seats: 500, registered: 288, featured: true, tags: ["food", "festival", "music"],
    summary: "Thirty student-run stalls, live music and a dessert competition.",
    description: [
      "The Main Lawn turns into a food street for one afternoon. Student societies run stalls with home-style dishes, snacks and chai.",
      "Live acoustic sets run from 3 PM, and the dessert competition results are announced at 4:30 PM."
    ],
    agenda: ["12:00 PM — Stalls open", "3:00 PM — Live music", "4:30 PM — Dessert competition results"]
  },
  {
    id: "e103", title: "AI in Everyday Life", category: "seminar",
    start: acDate(1, 11), end: acDate(1, 12, 30), venue: "Lab 102, CCSIS Building",
    organizer: "Department of Computer Science", email: "cs.dept@campus.edu.pk",
    seats: 60, registered: 48, featured: true, tags: ["ai", "technology", "talk"],
    summary: "How AI quietly shapes search, maps, banking and healthcare.",
    description: [
      "A guest speaker from industry explains where AI is already used in daily life, what it gets wrong, and which skills students need to work alongside it.",
      "Open to students of every department. Certificates of attendance are provided."
    ],
    agenda: ["11:00 AM — Keynote", "11:45 AM — Panel discussion", "12:15 PM — Audience Q&A"]
  },
  {
    id: "e104", title: "Web Design Bootcamp: HTML & CSS", category: "workshop",
    start: acDate(2, 10), end: acDate(2, 13), venue: "Lab 102, CCSIS Building",
    organizer: "Google Developer Student Club", email: "gdsc@campus.edu.pk",
    seats: 35, registered: 35, featured: false, tags: ["web", "design", "coding"],
    summary: "Build and style a responsive personal page from scratch.",
    description: [
      "A three-hour practical bootcamp covering semantic HTML, Flexbox, Grid and media queries. You leave with a portfolio page you can publish.",
      "Seats are limited to lab capacity."
    ],
    agenda: ["10:00 AM — Semantic HTML", "11:00 AM — Flexbox & Grid", "12:15 PM — Responsive design"]
  },
  {
    id: "e105", title: "Debate Society Open Trials", category: "club",
    start: acDate(2, 12), end: acDate(2, 14), venue: "SSK Building",
    organizer: "Debating Society", email: "debate@campus.edu.pk",
    seats: 60, registered: 22, featured: false, tags: ["debate", "public speaking"],
    summary: "Try out for this season's inter-university debating squad.",
    description: [
      "Speak for three minutes on a motion given on the spot. No experience needed — the panel looks for clear thinking and confidence.",
      "Selected speakers join weekly training sessions."
    ],
    agenda: []
  },
  {
    id: "e106", title: "Career Fair — Tech & Engineering", category: "jobfair",
    start: acDate(5, 9, 30), end: acDate(5, 16), venue: "CCSIS Building",
    organizer: "Career Development Centre", email: "careers@campus.edu.pk",
    seats: 400, registered: 268, featured: true, tags: ["jobs", "internships", "career"],
    summary: "25+ companies hiring interns and fresh graduates on the spot.",
    description: [
      "Meet recruiters from software houses, telecom companies and engineering firms. Many companies conduct on-the-spot interviews.",
      "See the Job Fairs page for the full list of companies and what to bring."
    ],
    agenda: ["9:30 AM — Doors open", "11:00 AM — CV review corner opens", "2:00 PM — Industry panel"]
  },
  {
    id: "e107", title: "Inter-Department Cricket Final", category: "sports",
    start: acDate(4, 15), end: acDate(4, 18, 30), venue: "Main Cricket Ground",
    organizer: "Sports Department", email: "sports@campus.edu.pk",
    seats: 1000, registered: 340, featured: false, tags: ["cricket", "final"],
    summary: "Computer Science vs Business — T20 final under the lights.",
    description: [
      "The two unbeaten teams of the season meet in the final. Bring your department colours.",
      "Seating is first come, first served."
    ],
    agenda: []
  },
  {
    id: "e108", title: "Resume & LinkedIn Clinic", category: "workshop",
    start: acDate(3, 14), end: acDate(3, 15, 30), venue: "SSK Building",
    organizer: "Career Development Centre", email: "careers@campus.edu.pk",
    seats: 50, registered: 41, featured: false, tags: ["career", "cv", "linkedin"],
    summary: "Get your CV reviewed before the career fair.",
    description: [
      "Career counsellors review your CV one-on-one and show you how to write a LinkedIn headline recruiters actually read.",
      "Bring a printed or digital copy of your current CV."
    ],
    agenda: []
  },
  {
    id: "e109", title: "Mental Health Awareness Talk", category: "seminar",
    start: acDate(6, 11), end: acDate(6, 12), venue: "SSK Building",
    organizer: "Student Counselling Services", email: "counselling@campus.edu.pk",
    seats: 200, registered: 87, featured: false, tags: ["wellbeing", "health"],
    summary: "Managing exam stress, sleep and burnout — with practical tips.",
    description: [
      "A clinical psychologist shares practical ways to handle exam pressure and where to find support on campus.",
      "All conversations after the talk are confidential."
    ],
    agenda: []
  },
  {
    id: "e110", title: "Photography Club Photo Walk", category: "club",
    start: acDate(7, 8), end: acDate(7, 10), venue: "Main Gate",
    organizer: "Photography Club", email: "photo@campus.edu.pk",
    seats: 30, registered: 18, featured: false, tags: ["photography", "outdoors"],
    summary: "A golden-hour walk around campus. Phones welcome.",
    description: [
      "Learn composition and lighting basics while exploring the quietest corners of campus.",
      "The best shots are featured on the club's page."
    ],
    agenda: []
  },
  {
    id: "e111", title: "Qawwali Night", category: "cultural",
    // Fixed date: Friday 18 December 2026, 5:00 PM – 10:00 PM
    start: new Date("2026-12-18T17:00:00").toISOString(), end: new Date("2026-12-18T22:00:00").toISOString(),
    venue: "Open Air Theatre",
    organizer: "E.P.S", email: "eps@campus.edu.pk",
    seats: 600, registered: 415, featured: true, tags: ["music", "culture", "night"],
    ticket: { price: "PKR 500", where: "SAC: Student Activity Center" },
    summary: "An evening of live qawwali under the stars. Tickets PKR 500 at SAC.",
    description: [
      "E.P.S presents the biggest cultural night of the semester: an evening of live qawwali at the Open Air Theatre.",
      "Tickets cost PKR 500 only and can be purchased from SAC: Student Activity Center. Bring your student card when buying and at the entrance.",
      "Food stalls open from 5:00 PM."
    ],
    agenda: ["5:00 PM — Gates and food stalls open", "6:30 PM — Opening performance", "8:00 PM — Main qawwali", "10:00 PM — Close"]
  },
  {
    id: "e112", title: "Cybersecurity Capture the Flag", category: "workshop",
    start: acDate(12, 10), end: acDate(12, 17), venue: "Lab 102, CCSIS Building",
    organizer: "Cyber Security Club", email: "cyber@campus.edu.pk",
    seats: 60, registered: 26, featured: false, tags: ["security", "competition"],
    summary: "Solve security puzzles in teams of three. Prizes for the top teams.",
    description: [
      "A beginner-friendly capture-the-flag competition with challenges in web, cryptography and forensics.",
      "Register individually; teams are formed on the day."
    ],
    agenda: []
  },
  {
    id: "e113", title: "Business & Finance Job Fair", category: "jobfair",
    start: acDate(20, 10), end: acDate(20, 15), venue: "Auditorium, CBM Building",
    organizer: "Career Development Centre", email: "careers@campus.edu.pk",
    seats: 600, registered: 170, featured: false, tags: ["jobs", "finance", "business"],
    summary: "Banks, consultancies and FMCG companies looking for interns.",
    description: [
      "Meet recruiters from banking, audit, marketing and supply chain companies.",
      "Business attire recommended."
    ],
    agenda: []
  },
  {
    id: "e114", title: "Futsal League Kick-off", category: "sports",
    start: acDate(8, 16), end: acDate(8, 19), venue: "Indoor Sports Court",
    organizer: "Sports Department", email: "sports@campus.edu.pk",
    seats: 300, registered: 96, featured: false, tags: ["futsal", "football", "league"],
    summary: "Opening matches of the 12-team inter-hostel futsal league.",
    description: [
      "Three matches back to back on opening night. Team registration is open on the Sports page.",
      "Spectators welcome."
    ],
    agenda: []
  },
  {
    id: "e115", title: "From Idea to Startup", category: "seminar",
    start: acDate(10, 13), end: acDate(10, 14, 30), venue: "Auditorium, CBM Building",
    organizer: "Entrepreneurship Society", email: "eship@campus.edu.pk",
    seats: 250, registered: 120, featured: false, tags: ["startup", "business"],
    summary: "Alumni founders share how they turned a class project into a company.",
    description: [
      "Three alumni founders talk about validating an idea, building a team and finding the first customers.",
      "Pitch your own idea in the open-mic segment at the end."
    ],
    agenda: []
  },
  {
    id: "e116", title: "Robotics Club Showcase", category: "club",
    start: acDate(14, 11), end: acDate(14, 15), venue: "Lab 102, CCSIS Building",
    organizer: "Robotics Club", email: "robotics@campus.edu.pk",
    seats: 80, registered: 34, featured: false, tags: ["robotics", "engineering"],
    summary: "Line followers, robotic arms and a live robot race.",
    description: [
      "Club members demo this semester's builds. New members can sign up at the stall.",
      "The robot race starts at 1 PM."
    ],
    agenda: []
  },
  {
    id: "e117", title: "Basketball Team Trials", category: "sports",
    start: acDate(3, 16), end: acDate(3, 18), venue: "Basketball Court",
    organizer: "Sports Department", email: "sports@campus.edu.pk",
    seats: 60, registered: 29, featured: false, tags: ["basketball", "trials"],
    summary: "Try out for the university basketball squad. All levels welcome.",
    description: [
      "Coaches are selecting players for the inter-university basketball team. Expect drills, shooting practice and a short scrimmage.",
      "Wear sports shoes and bring water."
    ],
    agenda: []
  },
  {
    id: "e118", title: "Badminton Team Trials", category: "sports",
    start: acDate(5, 15), end: acDate(5, 17), venue: "Badminton Court",
    organizer: "Sports Department", email: "sports@campus.edu.pk",
    seats: 40, registered: 17, featured: false, tags: ["badminton", "trials"],
    summary: "Singles and doubles trials for the university badminton team.",
    description: [
      "Show your skills in short singles and doubles games. Rackets are available, but bring your own if you have one.",
      "Selected players train twice a week."
    ],
    agenda: []
  },
  {
    id: "e119", title: "GTA VI Campus Showdown", category: "sports",
    start: new Date("2027-01-08T10:00:00").toISOString(), end: new Date("2027-01-08T17:00:00").toISOString(),
    venue: "Room 404, SAC: Student Activity Center",
    organizer: "E-Sports Society", email: "esports@campus.edu.pk",
    seats: 32, registered: 19, featured: true, tags: ["esports", "gaming", "gta"],
    link: { href: "esports.html#register", label: "Register on the E-Sports page" },
    summary: "Solo and duo brackets in the campus GTA VI tournament.",
    description: [
      "The E-Sports Society's GTA VI tournament with timed challenge rounds in solo and duo brackets.",
      "Registration and the live countdown are on the E-Sports page."
    ],
    agenda: []
  },
  {
    id: "e120", title: "FIFA Campus Cup", category: "sports",
    start: new Date("2027-01-16T14:00:00").toISOString(), end: new Date("2027-01-16T20:00:00").toISOString(),
    venue: "Room 404, SAC: Student Activity Center",
    organizer: "E-Sports Society", email: "esports@campus.edu.pk",
    seats: 64, registered: 27, featured: false, tags: ["esports", "gaming", "fifa", "football"],
    link: { href: "esports.html#register", label: "Register on the E-Sports page" },
    summary: "1v1 knockout FIFA tournament. Champion takes the trophy.",
    description: [
      "A 1v1 knockout tournament with 6-minute halves. Consoles and controllers are provided.",
      "Registration and the live countdown are on the E-Sports page."
    ],
    agenda: []
  }
];

/* ---------- News & Notices (Member 3) ---------- */
const NEWS = [
  { id: "n1", title: "Final exam date sheet published", category: "Academic", date: acDate(-1, 9), pinned: true, urgent: true,
    body: "The final examination date sheet is now available on the student portal. Check your papers for clashes and report them to the Examinations Office by Friday." },
  { id: "n2", title: "Fee submission deadline extended", category: "Administration", date: acDate(-2, 10), pinned: true, urgent: false,
    body: "The deadline for the spring semester fee has been extended by one week. Late fee charges apply after the new deadline." },
  { id: "n3", title: "Bus route 7 suspended this week", category: "Transport", date: acDate(0, 8), pinned: false, urgent: true,
    body: "Route 7 is suspended due to road construction. Students on that route can use Route 5 from the main roundabout stop." },
  { id: "n4", title: "Library opens 24/7 during exams", category: "Library", date: acDate(-3, 12), pinned: false, urgent: false,
    body: "The main library will remain open around the clock during the exam period. A valid student card is required after 10 PM." },
  { id: "n5", title: "Need-based scholarship applications open", category: "Scholarships", date: acDate(-4, 11), pinned: false, urgent: false,
    body: "Applications for need-based scholarships are open until the end of the month. Forms are available at the Financial Aid Office." },
  { id: "n6", title: "Wi-Fi maintenance on Saturday", category: "General", date: acDate(-1, 15), pinned: false, urgent: false,
    body: "Campus Wi-Fi will be unavailable from 8 AM to 12 PM on Saturday for an upgrade." },
  { id: "n7", title: "Course withdrawal window closes Monday", category: "Academic", date: acDate(-5, 9), pinned: false, urgent: true,
    body: "Students who wish to withdraw from a course must submit the withdrawal form before Monday 4 PM." },
  { id: "n8", title: "New water coolers installed in all blocks", category: "General", date: acDate(-6, 13), pinned: false, urgent: false,
    body: "Filtered water coolers are now available on every floor of the academic blocks." }
];

/* ---------- Job Fairs (Member 3) ---------- */
const JOB_FAIRS = [
  {
    id: "jf1", eventId: "e106", title: "Career Fair — Tech & Engineering",
    companies: [
      { name: "CodeCrafters Ltd", sector: "Software", roles: "Software Engineer, QA Intern" },
      { name: "SkyLink Telecom", sector: "Telecom", roles: "Network Intern, Data Analyst" },
      { name: "PixelForge Studios", sector: "Software", roles: "Frontend Intern, ML Intern" },
      { name: "BrightByte Solutions", sector: "Software", roles: "Associate Software Engineer" },
      { name: "PowerGrid Energy", sector: "Energy", roles: "Electrical Engineer Trainee" },
      { name: "Nimbus Software", sector: "Software", roles: "UI/UX Intern, DevOps Intern" },
      { name: "Indus Engineering Group", sector: "Engineering", roles: "Management Trainee (Engineering)" }
    ]
  },
  {
    id: "jf2", eventId: "e113", title: "Business & Finance Job Fair",
    companies: [
      { name: "Crescent Bank", sector: "Banking", roles: "Management Trainee" },
      { name: "Ledger & Co. Auditors", sector: "Audit", roles: "Audit Trainee" },
      { name: "FreshMart Consumer Goods", sector: "FMCG", roles: "Marketing Intern, Supply Chain Intern" },
      { name: "Harbour Bank", sector: "Banking", roles: "Graduate Trainee" },
      { name: "GreenValley Foods", sector: "FMCG", roles: "Sales Intern" }
    ]
  }
];
/* Note: all company names are fictional sample data for the demo. */

const JOB_FAIR_CHECKLIST = [
  "5–10 printed copies of your CV",
  "Student ID card",
  "A short (30-second) introduction about yourself",
  "Smart / business-casual clothes",
  "A folder for certificates and transcripts",
  "Your LinkedIn profile, updated",
  "A list of companies you want to visit first",
  "A pen and small notebook"
];

/* ---------- Sports (Member 4) ---------- */
const SPORTS_FIXTURES = [
  { sport: "Cricket", home: "Computer Science", away: "Business", date: acDate(4, 15), venue: "Main Cricket Ground", round: "Final", score: "" },
  { sport: "Cricket", home: "Computer Science", away: "Electrical Eng.", date: acDate(-3, 14), venue: "Main Cricket Ground", round: "Semi-final", score: "CS won by 6 wickets" },
  { sport: "Cricket", home: "Business", away: "Media Studies", date: acDate(-4, 14), venue: "Main Cricket Ground", round: "Semi-final", score: "Business won by 22 runs" },
  { sport: "Futsal", home: "Hostel A", away: "Hostel C", date: acDate(8, 16), venue: "Indoor Sports Court", round: "Group stage", score: "" },
  { sport: "Futsal", home: "Day Scholars", away: "Hostel B", date: acDate(8, 17), venue: "Indoor Sports Court", round: "Group stage", score: "" },
  { sport: "Basketball", home: "Engineering", away: "Social Sciences", date: acDate(3, 17), venue: "Basketball Court", round: "Quarter-final", score: "" },
  { sport: "Basketball", home: "Computer Science", away: "Pharmacy", date: acDate(-1, 17), venue: "Basketball Court", round: "Group stage", score: "62 – 55" },
  { sport: "Badminton", home: "Open Singles", away: "Round of 16", date: acDate(6, 10), venue: "Badminton Court", round: "Knockouts", score: "" },
  { sport: "Table Tennis", home: "Mixed Doubles", away: "Group draw", date: acDate(11, 14), venue: "Student Centre", round: "Group stage", score: "" }
];

const SPORTS_TOURNAMENTS = [
  { id: "futsal", name: "Inter-Hostel Futsal League", sport: "Futsal", start: acDate(8, 16), deadline: acDate(6, 23, 59), format: "12 teams · 5-a-side", minPlayers: 5, maxPlayers: 8 },
  { id: "basketball", name: "Basketball Championship", sport: "Basketball", start: acDate(15, 17), deadline: acDate(11, 23, 59), format: "8 teams · knockout", minPlayers: 5, maxPlayers: 10 },
  { id: "cricket", name: "Spring T20 Cup", sport: "Cricket", start: acDate(30, 14), deadline: acDate(21, 23, 59), format: "10 teams · T20", minPlayers: 11, maxPlayers: 15 },
  { id: "volleyball", name: "Volleyball Open", sport: "Volleyball", start: acDate(25, 16), deadline: acDate(18, 23, 59), format: "Open entry · round robin", minPlayers: 6, maxPlayers: 9 }
];

/* ---------- E-Sports (Member 4) ----------
   Change these two dates before your presentation if they have passed.
   Format: "YYYY-MM-DDTHH:MM:SS" in local time. */
const ESPORTS_TOURNAMENTS = [
  {
    id: "gta", name: "GTA VI Campus Showdown", game: "Grand Theft Auto VI",
    date: "2027-01-08T10:00:00", venue: "Room 404, SAC: Student Activity Center",
    slots: 32, preRegistered: 19, platforms: ["PlayStation 5", "Xbox Series X|S"],
    format: "Solo and duo brackets · timed challenge rounds",
    prize: "Trophy, certificates and gaming gear for the top 3",
    accent: "gta"
  },
  {
    id: "fifa", name: "FIFA Campus Cup", game: "EA SPORTS FC (FIFA)",
    date: "2027-01-16T14:00:00", venue: "Room 404, SAC: Student Activity Center",
    slots: 64, preRegistered: 27, platforms: ["PlayStation 5", "Xbox Series X|S"],
    format: "1v1 knockout · 6-minute halves",
    prize: "Champion's trophy and a year of E-Sports Society membership",
    accent: "fifa"
  }
];

/* ---------- Blogs (Member 3) ---------- */
const BLOGS = [
  {
    id: "b1", title: "How I balanced a part-time job and 18 credit hours", category: "story",
    author: "Ayesha Khan", role: "BS Computer Science, 3rd year", date: acDate(-2, 10), readMins: 4,
    excerpt: "Time-blocking, saying no, and the one habit that saved my GPA.",
    content: [
      "When I took a part-time job in my third semester, everyone told me my grades would drop. For the first month, they did.",
      "What changed everything was time-blocking. Every Sunday I open my timetable and block my classes, my shifts and two hours of study every day. If it is not on the calendar, it does not happen.",
      "The second lesson was learning to say no. I skipped some society events — and used Across Campus to pick only the ones that mattered for my career.",
      "My advice: protect your sleep, plan your week on Sunday, and do not be afraid to ask teachers for help early."
    ]
  },
  {
    id: "b2", title: "Recap: Winter Food Festival was a full house", category: "recap",
    author: "Student Affairs Media Team", role: "Event coverage", date: acDate(-1, 18), readMins: 3,
    excerpt: "Thirty stalls, one sold-out biryani stand and a dessert battle to remember.",
    content: [
      "The Main Lawn was packed from noon as societies set up thirty food stalls. The Hostel C biryani stall sold out within two hours.",
      "The dessert competition drew fourteen entries. A gulab jamun cheesecake took first place.",
      "Funds raised from the stalls go to the student welfare fund. Thank you to every volunteer who made it happen."
    ]
  },
  {
    id: "b3", title: "7 campus spots to study when the library is full", category: "tips",
    author: "Bilal Ahmed", role: "BBA, 2nd year", date: acDate(-5, 9), readMins: 5,
    excerpt: "Quiet corners, plug points and the best chai within walking distance.",
    content: [
      "1. The second-floor lounge in the CCSIS Building — quiet before 11 AM and full of plug points.",
      "2. The SSK Building courtyard benches — perfect for group discussions.",
      "3. The CBM Building reading room — open until 9 PM and rarely full.",
      "4. The cafeteria mezzanine — noisy, but great for revising with friends.",
      "5. The CBM Auditorium foyer — empty when there are no events. Check Across Campus first!",
      "6. The prayer area garden — calm and shaded in the afternoon.",
      "7. The SAC lounge — when the E-Sports Society is not using Room 404 next door."
    ]
  },
  {
    id: "b4", title: "Recap: What we learned at the Career Fair", category: "recap",
    author: "Career Development Centre", role: "Careers team", date: acDate(-12, 16), readMins: 4,
    excerpt: "Recruiters told us what they look for in a fresh graduate's CV.",
    content: [
      "Over 600 students attended last semester's career fair. We asked recruiters what makes a CV stand out.",
      "Their top answers: projects with links, clear one-page layouts, and evidence of teamwork — like a group project on GitHub.",
      "The most common mistake? Generic objectives at the top of the CV. Replace them with a two-line summary of what you can do."
    ]
  },
  {
    id: "b5", title: "My first semester as a transfer student", category: "story",
    author: "Hamza Siddiqui", role: "BS Electrical Engineering, 1st year", date: acDate(-8, 12), readMins: 4,
    excerpt: "Making friends from scratch and finding where everything is.",
    content: [
      "Transferring halfway through a degree feels like being the new kid at school again.",
      "Joining the Robotics Club in my first week was the best decision I made. I found friends who shared my interests and seniors who helped me with tough courses.",
      "If you are new: go to at least one club event in your first two weeks. It is the fastest way to feel at home."
    ]
  },
  {
    id: "b6", title: "Exam week survival checklist", category: "tips",
    author: "Student Counselling Services", role: "Wellbeing team", date: acDate(-3, 8), readMins: 3,
    excerpt: "Sleep, snacks and a plan — the basics that make the biggest difference.",
    content: [
      "Make a plan for every paper: list the topics, then assign them to days.",
      "Sleep at least seven hours. All-nighters hurt memory more than they help.",
      "Take a ten-minute walk every two hours of study.",
      "If you feel overwhelmed, the Counselling Office is open every weekday from 9 AM to 5 PM."
    ]
  },
  {
    id: "b7", title: "From zero friends to society president in one year", category: "story",
    author: "Fatima Noor", role: "BBA, 3rd year", date: acDate(-4, 17), readMins: 5,
    excerpt: "I almost didn't go to my first club meeting. Here's why I'm glad I did.",
    content: [
      "In my first semester I went home straight after every class. I didn't know anyone, and walking into a room full of strangers felt impossible.",
      "A friend dragged me to an Entrepreneurship Society meeting in the CBM Building. I said nothing the whole hour — but I went back the next week.",
      "By my second semester I was helping organise events. This year the members voted me president.",
      "If you feel invisible on campus, pick one society and go three times. The first visit is awkward, the second is easier, and by the third you belong."
    ]
  },
  {
    id: "b8", title: "Recap: Robotics Club's line-follower race", category: "recap",
    author: "Robotics Club", role: "Club media team", date: acDate(-9, 15), readMins: 3,
    excerpt: "Twelve robots, one taped track and a photo finish in Lab 102.",
    content: [
      "Lab 102 in the CCSIS Building was packed as twelve teams raced their line-following robots on a taped track.",
      "The final came down to a photo finish. Team Circuit Breakers won by less than a second after rewriting their turning code the night before.",
      "Every robot was built by students in the club's weekly sessions. New members are welcome — no experience needed."
    ]
  },
  {
    id: "b9", title: "Your first week on campus: a survival guide", category: "tips",
    author: "Student Affairs Office", role: "Orientation team", date: acDate(-14, 10), readMins: 4,
    excerpt: "Where things are, who to ask and the five things to do before week two.",
    content: [
      "1. Get your student card from the Admin Office first — you need it for the library, SAC and most events.",
      "2. Walk your timetable once before classes start: CCSIS, CBM and SSK buildings are further apart than they look.",
      "3. Save Across Campus on your phone's home screen so events and notices are one tap away.",
      "4. Visit SAC: Student Activity Center to see which societies are recruiting.",
      "5. Introduce yourself to one person in every class. Group projects come sooner than you think."
    ]
  },
  {
    id: "b10", title: "Why I joined the E-Sports Society (and what my parents said)", category: "story",
    author: "Ahmed Raza", role: "BS Software Engineering, 2nd year", date: acDate(-6, 19), readMins: 4,
    excerpt: "Gaming taught me teamwork, time management — and how to lose gracefully.",
    content: [
      "When I told my parents I had joined the E-Sports Society, the first question was: 'What about your studies?'",
      "The society has one rule: no practice during class hours, and your GPA has to stay above the limit to play in tournaments. My grades actually went up.",
      "Playing in a duo taught me to communicate under pressure. Losing in a final taught me more than winning ever did.",
      "Come to Room 404 at SAC on a practice evening and watch first. You might be surprised."
    ]
  },
  {
    id: "b11", title: "Recap: Mental Health Awareness Week", category: "recap",
    author: "Student Counselling Services", role: "Wellbeing team", date: acDate(-20, 12), readMins: 3,
    excerpt: "Talks, a quiet room and 300 handwritten notes of encouragement.",
    content: [
      "Over five days, more than 500 students attended talks and workshops in the SSK Building.",
      "The most popular corner was the 'note wall', where students left over 300 anonymous messages of encouragement for each other.",
      "The Counselling Office remains open every weekday from 9 AM to 5 PM. Talking to someone is a sign of strength."
    ]
  },
  {
    id: "b12", title: "How to never miss a campus event again", category: "tips",
    author: "Across Campus Team", role: "Student editors", date: acDate(-1, 9), readMins: 3,
    excerpt: "Three habits that take less than five minutes a week.",
    content: [
      "Sunday check: open the Events page, set the filter to 'Next 7 days' and save anything that interests you.",
      "Watch for clashes: My Schedule warns you when two saved events overlap, so you can pick one before the day.",
      "Export to your calendar: one tap on 'Export to calendar' adds your saved events to Google or Outlook Calendar with reminders.",
      "That's it. No more finding out about the career fair the day after it happened."
    ]
  }
];

const BLOG_CATEGORIES = [
  { id: "story", label: "Student Stories" },
  { id: "recap", label: "Event Recaps" },
  { id: "tips", label: "Campus Tips" }
];

const DEPARTMENTS = [
  "Computer Science", "Software Engineering", "Electrical Engineering", "Business Administration",
  "Media Studies", "Social Sciences", "Pharmacy", "Other"
];
