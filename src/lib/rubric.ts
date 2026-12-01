export type Statement = { id: string; text: string };
export type SubDomain = {
  code: string;
  title: string;
  statements: Statement[];
  lookFors: string;
  new?: boolean;
};
export type Domain = { code: string; title: string; note?: string; subDomains: SubDomain[] };

export const RUBRIC: Domain[] = [
  {
    code: "CM",
    title: "Classroom Management",
    subDomains: [
      {
        code: "CM1",
        title: "Routines and Procedures",
        statements: [
          { id: "a", text: "Routines and procedures are implemented effectively in the classroom, are developmentally appropriate, and are reinforced." },
          { id: "b", text: "Spaces are created to build and practise strategies for self-management." },
          { id: "c", text: "Teacher uses multiple strategies to redirect behaviour." },
        ],
        lookFors: "Teacher look, movement across the class, non-verbal cues, group points, involvement, positive narration, tracking.",
      },
      {
        code: "CM2",
        title: "Clarity of Directions",
        statements: [
          { id: "a", text: "Teacher gives clear and concise directions using multiple modes to accommodate the needs of different learners." },
        ],
        lookFors: "Audio/visual instructions, predictability, visibility of directions, font size if displayed in writing.",
      },
      {
        code: "CM3",
        title: "Checking for Understanding (Clarifying Directions)",
        statements: [
          { id: "a", text: "Teacher asks the class what the directions were to ensure all students are clear on what to do." },
        ],
        lookFors: "\"Can ___ repeat the instructions?\"",
      },
    ],
  },
  {
    code: "CEC",
    title: "Classroom Environment and Culture",
    subDomains: [
      {
        code: "CEC1",
        title: "Safe, Respectful Learning Environment",
        statements: [
          { id: "a", text: "Teacher and students listen to each other and show respect for each other's voice and opinion." },
          { id: "b", text: "Students are comfortable asking and answering questions and feel safe to participate." },
          { id: "c", text: "Classroom displays are purposeful, well-organised and support learning without causing distraction; they are useful and accessible to all students, and references are made to the displays where applicable." },
        ],
        lookFors: "Purposeful displays — student work, goals, vision, progress, academic/behaviour tracking, aspirations and role models, values, self-management strategies, books read, exemplar work, key points/steps that help students work independently.",
      },
      {
        code: "CEC2",
        title: "Trust and Rapport between Teacher and Students",
        statements: [
          { id: "a", text: "Teacher fosters a positive relationship between students and teachers." },
          { id: "b", text: "Teacher praises effort and risk-taking, and reinforces belief in every child's potential." },
          { id: "c", text: "Teacher encourages peer support and feedback between students." },
        ],
        lookFors: "Growth-mindset sentence frames; celebrating effort, growth, mistakes, participation; motivating language (\"striving group\" instead of \"struggling group\").",
      },
      {
        code: "CEC3",
        title: "Equity of Voice in the Classroom",
        statements: [
          { id: "a", text: "There is sufficient time for all students to talk, discuss and share (at least a 50-50 distribution of teacher–student voice)." },
          { id: "b", text: "Students are provided opportunities for self-evaluation and peer evaluation." },
        ],
        lookFors: "Reduced teacher talk time by design; more student discussion and work time; all students get a chance to think, speak, write and discuss — not just a few.",
      },
    ],
  },
  {
    code: "LP",
    title: "Lesson Planning",
    note: "Observed during the classroom observation and during lesson-plan review.",
    subDomains: [
      {
        code: "LP1",
        title: "Skill-focused and Rigorous Objective",
        statements: [
          { id: "a", text: "The lesson objective is skills-focused (academic domain), meets the expected rigour of the grade level and ranges across Bloom's taxonomy." },
          { id: "b", text: "The teacher makes clear connections between the learning objective, its real-life application and its relevance to students' lives." },
        ],
        lookFors: "More analyse/evaluate/create objectives across the unit, beyond only recall/identify/understand. E.g. lower: \"Students will identify and define key administrative terms of the Medieval period.\" Higher: \"Students will evaluate the effectiveness of administrative strategies used by Medieval rulers\" / \"analyse primary and secondary sources to form a reasoned, evidence-backed argument.\"",
      },
      {
        code: "LP2",
        title: "Methods (Authentic, Skill-focused)",
        new: true,
        statements: [
          { id: "a", text: "Planned content and activities are relevant/authentic for students (connected to self, community, world)." },
          { id: "b", text: "Activities, texts and materials give students opportunities to communicate, collaborate, and think critically and creatively to meet the objective by solving real-life problems or making sense of complex ideas." },
        ],
        lookFors: "Communicate (share, present), Collaborate (pair/group work), Critical thinking (analyse, evaluate, research, form opinions, summarise, compare), Creativity (original thinking, alternative ideas/methods). Simulations, problem solving, case studies, community projects, performance tasks, interviews, research, real-life objects.",
      },
      {
        code: "LP3",
        title: "Methods (Personalised)",
        new: true,
        statements: [
          { id: "a", text: "Differentiation and choice are factored into activities, materials, technology and ways of working to include as many students as possible." },
          { id: "b", text: "There is an attempt to cater to varying student interests and levels." },
        ],
        lookFors: "Scaffolding, varied materials/assessments, text themes, problem contexts, extension activities, differentiated worksheets, IPs, different modes of showing mastery, tech/apps for differentiated support.",
      },
      {
        code: "LP4",
        title: "Aligned with Learning Outcome",
        statements: [
          { id: "a", text: "The hook, teach, guided practice (GP) and independent practice (IP) components are aligned with the lesson's learning outcome." },
          { id: "b", text: "The lesson is aligned with the curriculum objectives for the subject/grade." },
        ],
        lookFors: "",
      },
      {
        code: "LP5",
        title: "Model or Exemplar",
        statements: [
          { id: "a", text: "Teacher prepares an accurate exemplar for the activities/tasks, with rubrics/success criteria, to demonstrate clear and high expectations for quality of work." },
        ],
        lookFors: "",
      },
      {
        code: "LP6",
        title: "Lesson Plan Internalisation & Contextualisation",
        statements: [
          { id: "a", text: "The lesson plan and the teaching in the classroom are aligned." },
          { id: "b", text: "Teacher plans the session using insights/data to adjust pacing, groupings, or to revisit content." },
        ],
        lookFors: "Data from CFUs, exit tickets, circulation, IP observations, other student-learning analysis.",
      },
    ],
  },
  {
    code: "LI",
    title: "Lesson Implementation",
    subDomains: [
      {
        code: "LI1",
        title: "Engagement (High Expectations & Engagement)",
        statements: [
          { id: "a", text: "All students actively participate in discussions, show eagerness to engage with the material and a positive attitude towards learning activities." },
          { id: "b", text: "All children get multiple opportunities throughout the lesson to express what they have learnt/are learning and to interact with others through a variety of engagement techniques." },
          { id: "c", text: "Tasks challenge students to think deeply/critically, analyse, evaluate, apply knowledge and engage in self/peer reflection." },
          { id: "d", text: "The teacher sets high expectations and supports all students to meet them." },
        ],
        lookFors: "Methods reflect those described in LP2 and LP3.",
      },
      {
        code: "LI2",
        title: "Demonstrating Mastery (Exit Tickets)",
        statements: [
          { id: "a", text: "Students independently answer questions and showcase learning to demonstrate understanding (IP, exit ticket, performance task)." },
          { id: "b", text: "Students choose how to present their learning, with options across difficulty levels." },
          { id: "c", text: "There are opportunities for self, peer or teacher review/evaluation." },
        ],
        lookFors: "Self/peer review using rubrics, checklists, exemplars, reflection questions; teacher noting accuracy of answers while circulating.",
      },
      {
        code: "LI3",
        title: "Check for Understanding",
        statements: [
          { id: "a", text: "The teacher uses quick checks and open-ended questions to gauge understanding." },
          { id: "b", text: "The teacher uses this information to clarify misconceptions or recap concepts/steps." },
        ],
        lookFors: "Thumbs up/down, hold-up cards, signals, cold calls.",
      },
      {
        code: "LI4",
        title: "Circulate with Purpose (Academic Monitoring)",
        statements: [
          { id: "a", text: "The teacher circulates during guided and independent practice, engages with students about their work, gives feedback and clarifies misconceptions." },
          { id: "b", text: "The teacher adjusts pacing and rigour (where relevant) based on evidence gathered during circulation or before the session." },
        ],
        lookFors: "In GP, circulation is for guidance, support and clarification. In IP, it is to monitor and track what students have learnt by the end of class.",
      },
      {
        code: "LI5",
        title: "Questioning",
        statements: [
          { id: "a", text: "The teacher uses varied strategies and question types so students respond at a high level, puts the thinking back on students, and encourages them to explain their ideas." },
          { id: "b", text: "The teacher creates opportunities for peer questioning and discussion." },
        ],
        lookFors: "",
      },
      {
        code: "LI6",
        title: "Model / Exemplar",
        statements: [
          { id: "a", text: "The teacher models thinking and problem-solving (how to solve/write/think) with content accuracy." },
        ],
        lookFors: "Key points, guiding questions, rubrics/checklists, exemplars, think-alouds.",
      },
      {
        code: "LI7",
        title: "Pacing",
        statements: [
          { id: "a", text: "The lesson is well paced and completed in the appropriate time, accounting for students' pace of learning." },
        ],
        lookFors: "",
      },
    ],
  },
];

export const ALL_SUBDOMAINS = RUBRIC.flatMap((d) => d.subDomains.map((s) => ({ ...s, domainCode: d.code })));

export const STATEMENT_STATUSES = [
  { value: "not_attempted", label: "Not attempted" },
  { value: "attempted", label: "Attempted" },
  { value: "met", label: "Met desired result" },
] as const;
export type StatementStatus = (typeof STATEMENT_STATUSES)[number]["value"];

export const RATINGS = [
  { value: "beginning", label: "Beginning", score: 1, descriptor: "Practice not attempted. None of the statements in the sub-domain were attempted." },
  { value: "emerging", label: "Emerging", score: 2, descriptor: "Practice attempted, at times meets intended impact. Some statements attempted, OR most attempted but did not meet the desired results." },
  { value: "developing", label: "Developing", score: 3, descriptor: "Practice executed and often meets intended impact. Most statements attempted with visible impact, OR all attempted but some did not meet the desired results." },
  { value: "well_developed", label: "Well-developed", score: 4, descriptor: "Practice executed and consistently meets intended impact. All statements attempted and met the desired results." },
  { value: "not_observed", label: "Not observed", score: null, descriptor: "Not seen in this lesson. Excluded from all averages." },
] as const;
export type RatingValue = (typeof RATINGS)[number]["value"];

export const ratingLabel = (v: string) => RATINGS.find((r) => r.value === v)?.label ?? "";
