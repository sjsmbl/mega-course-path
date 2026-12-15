import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, BookOpen, GraduationCap, Search, Bookmark,
  ChartNoAxesCombined, ShieldCheck, Clock3, CheckCircle2, Circle,
  Play, Plus, Library, Target, ExternalLink, Filter, X
} from "lucide-react";

type Course = {
  id: string;
  title: string;
  provider: string;
  subject: string;
  level: string;
  description: string;
  url: string;
  cost: string;
  certificate: string;
  ects: number | null;
  hours: number | null;
  verified: boolean;
};

type LearningRecord = {
  status: "planned" | "in-progress" | "completed";
  progress: number;
  hours: number;
};

const courses: Course[] = [
  {
    id: "oulu-blockchain",
    title: "A Basic Understanding of Blockchain in Business",
    provider: "University of Oulu",
    subject: "Business & Economics",
    level: "Beginner",
    description: "Explore blockchain technology, cryptocurrencies and their potential applications in sustainable business.",
    url: "https://digicampus.fi/course/info.php?id=7359",
    cost: "Free course access",
    certificate: "Academic credits available after successful completion and registration",
    ects: 2,
    hours: 54,
    verified: true
  },
  {
    id: "harvard-cs50",
    title: "CS50x: Introduction to Computer Science",
    provider: "Harvard University",
    subject: "Computer Science",
    level: "Beginner",
    description: "An introduction to computer science and programming, covering algorithms, data structures and several programming languages.",
    url: "https://cs50.harvard.edu/x/",
    cost: "Free learning option",
    certificate: "Free CS50 certificate subject to requirements; optional paid edX verified certificate",
    ects: null,
    hours: null,
    verified: true
  },
  {
    id: "openlearn-excel",
    title: "Data Analysis: Visualisations in Excel",
    provider: "The Open University",
    subject: "Business & Economics",
    level: "Beginner",
    description: "Learn to organise, analyse and visualise data using Excel, including tables, histograms and scatter diagrams.",
    url: "https://www.open.edu/openlearn/science-maths-technology/data-analysis-visualisations-excel",
    cost: "Free",
    certificate: "Free Statement of Participation",
    ects: null,
    hours: 6,
    verified: true
  },
  { id: "anthropic-claude-101", title: "Claude 101", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Learn everyday Claude use, effective prompting, projects, artifacts, skills and connected tools.", url: "https://academy.claude.com/courses/claude-101", cost: "Free course access", certificate: "Completion badge available", ects: null, hours: 2.5, verified: true },
  { id: "anthropic-claude-code-101", title: "Claude Code 101", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Learn AI coding-agent concepts, Claude Code workflows, project context, subagents and MCP.", url: "https://academy.claude.com/courses/claude-code-101", cost: "Free course access; some usage may require a paid plan or API key", certificate: "Completion badge available", ects: null, hours: 1.5, verified: true },
  { id: "anthropic-cowork", title: "Introduction to Claude Cowork", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Learn to delegate multi-step work, manage projects, use plugins and review AI-produced work.", url: "https://academy.claude.com/courses/introduction-to-claude-cowork", cost: "Paid Claude plan required", certificate: "Completion badge available", ects: null, hours: 2.5, verified: true },
  { id: "anthropic-claude-tag", title: "Introduction to Claude Tag", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Explore Claude Tag and its collaborative workflows for teams.", url: "https://academy.claude.com/courses/introduction-to-claude-tag", cost: "Requires access to Claude Tag in a team workspace", certificate: "Completion badge available", ects: null, hours: 2.5, verified: true },
  { id: "anthropic-platform-101", title: "Claude Platform 101", provider: "Anthropic", subject: "AI Development", level: "Beginner", description: "Get started with the Claude platform and understand its core developer capabilities.", url: "https://academy.claude.com/courses/claude-platform-101", cost: "Free course access; API usage may incur charges", certificate: "Completion badge available", ects: null, hours: 1.5, verified: true },
  { id: "anthropic-code-action", title: "Claude Code in Action", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Apply Claude Code to practical software-development workflows.", url: "https://academy.claude.com/courses/claude-code-in-action", cost: "Free course access; tool usage may require a paid plan or API key", certificate: "Completion badge available", ects: null, hours: 1, verified: true },
  { id: "anthropic-mcp-intro", title: "Introduction to Model Context Protocol", provider: "Anthropic", subject: "AI Development", level: "Beginner", description: "Understand MCP and how it connects AI applications with external tools and data.", url: "https://academy.claude.com/courses/introduction-to-model-context-protocol", cost: "Free", certificate: "Completion badge available", ects: null, hours: 1, verified: true },
  { id: "anthropic-mcp-advanced", title: "Model Context Protocol: Advanced topics", provider: "Anthropic", subject: "AI Development", level: "Advanced", description: "Explore advanced concepts and implementation patterns for the Model Context Protocol.", url: "https://academy.claude.com/courses/model-context-protocol-advanced-topics", cost: "Free", certificate: "Completion badge available", ects: null, hours: 1.5, verified: true },
  { id: "anthropic-subagents", title: "Introduction to subagents", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Learn how specialized subagents can divide work and support agentic workflows.", url: "https://academy.claude.com/courses/introduction-to-subagents", cost: "Free", certificate: "No completion badge listed", ects: null, hours: 0.75, verified: true },
  { id: "anthropic-agent-skills", title: "Introduction to agent skills", provider: "Anthropic", subject: "AI Development", level: "Beginner", description: "Learn the foundations of reusable skills that extend AI agent capabilities.", url: "https://academy.claude.com/courses/introduction-to-agent-skills", cost: "Free", certificate: "No completion badge listed", ects: null, hours: 1, verified: true },
  { id: "anthropic-sdlc", title: "The AI-native SDLC playbook", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Explore how AI can support the software development lifecycle.", url: "https://academy.claude.com/courses/ai-native-sdlc-playbook", cost: "Free", certificate: "No completion badge listed", ects: null, hours: 1.5, verified: true },
  { id: "anthropic-enterprise", title: "Deploying Claude Enterprise with confidence", provider: "Anthropic", subject: "Business & Economics", level: "Advanced", description: "Understand key decisions involved in planning and deploying Claude Enterprise.", url: "https://academy.claude.com/courses/deploying-claude-enterprise-with-confidence", cost: "Free course access; enterprise features require organizational access", certificate: "Completion badge available", ects: null, hours: 2.5, verified: true },
  { id: "anthropic-ai-fluency-framework", title: "AI Fluency: Framework and foundations", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Build a foundation for understanding, evaluating and collaborating with AI systems.", url: "https://academy.claude.com/courses/ai-fluency-framework-foundations", cost: "Free", certificate: "Completion badge available", ects: null, hours: 4, verified: true },
  { id: "anthropic-ai-capabilities", title: "AI capabilities and limitations", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Understand what AI systems can do, where they struggle and how to use them responsibly.", url: "https://academy.claude.com/courses/ai-capabilities-and-limitations", cost: "Free", certificate: "Completion badge available", ects: null, hours: 3.5, verified: true },
  { id: "anthropic-human-agent", title: "Building effective human-agent teams (beta)", provider: "Anthropic", subject: "AI & Technology", level: "Intermediate", description: "Explore effective collaboration between people and AI agents.", url: "https://academy.claude.com/courses/building-effective-human-agent-teams", cost: "Free; beta course", certificate: "Completion badge available", ects: null, hours: 0.75, verified: true },
  { id: "anthropic-scientists", title: "AI Fluency for Scientists (beta)", provider: "Anthropic", subject: "Science & Engineering", level: "Intermediate", description: "Explore AI fluency concepts and workflows for scientific work.", url: "https://academy.claude.com/courses/ai-fluency-for-scientists", cost: "Free; beta course", certificate: "No completion badge listed", ects: null, hours: 3, verified: true },
  { id: "anthropic-builders", title: "AI Fluency for builders", provider: "Anthropic", subject: "AI Development", level: "Beginner", description: "Apply AI fluency principles to building products and technical projects.", url: "https://academy.claude.com/courses/ai-fluency-for-builders", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-creative", title: "AI Fluency for creative work", provider: "Anthropic", subject: "AI & Technology", level: "Beginner", description: "Explore ways to use AI thoughtfully in creative workflows.", url: "https://academy.claude.com/courses/ai-fluency-for-creative-work", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-educators", title: "AI Fluency for educators", provider: "Anthropic", subject: "Education", level: "Beginner", description: "Explore AI fluency and practical applications in education.", url: "https://academy.claude.com/courses/ai-fluency-for-educators", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-k12", title: "AI Fluency for pK12 educators", provider: "Anthropic", subject: "Education", level: "Beginner", description: "Learn about AI fluency for primary and secondary education contexts.", url: "https://academy.claude.com/courses/ai-fluency-for-k-12-educators", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-trainer", title: "AI Fluency for pK-12 Train the Trainer", provider: "Anthropic", subject: "Education", level: "Intermediate", description: "Explore how to support others teaching AI fluency in pK12 settings.", url: "https://academy.claude.com/courses/ai-fluency-for-pk-12-train-the-trainer", cost: "Free", certificate: "No completion badge listed", ects: null, hours: null, verified: true },
  { id: "anthropic-teaching", title: "Teaching AI Fluency", provider: "Anthropic", subject: "Education", level: "Intermediate", description: "Learn approaches for teaching and facilitating AI fluency.", url: "https://academy.claude.com/courses/teaching-ai-fluency", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-nonprofits", title: "AI Fluency for nonprofits", provider: "Anthropic", subject: "Business & Economics", level: "Beginner", description: "Explore practical AI fluency applications for nonprofit organizations.", url: "https://academy.claude.com/courses/ai-fluency-for-nonprofits", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-small-business", title: "AI Fluency for small businesses", provider: "Anthropic", subject: "Business & Economics", level: "Beginner", description: "Explore how small businesses can use AI effectively and responsibly.", url: "https://academy.claude.com/courses/ai-fluency-for-small-businesses", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-ai-fluency-students", title: "AI Fluency for students", provider: "Anthropic", subject: "Education", level: "Beginner", description: "Learn how students can work effectively and responsibly with AI.", url: "https://academy.claude.com/courses/ai-fluency-for-students", cost: "Free", certificate: "Completion badge subject to course requirements", ects: null, hours: null, verified: true },
  { id: "anthropic-api", title: "Building with the Claude API", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Learn how to build applications using the Claude API, from fundamentals to more advanced workflows.", url: "https://academy.claude.com/courses/building-with-the-claude-api", cost: "Free course access; API usage may incur charges", certificate: "Completion badge available", ects: null, hours: 9, verified: true },
  { id: "anthropic-tool-use", title: "Tool use with the Messages API", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Learn how to connect Claude to external tools through the Messages API.", url: "https://academy.claude.com/courses/tool-use-with-the-messages-api", cost: "Free course access; API usage may incur charges", certificate: "Completion badge available", ects: null, hours: 1.5, verified: true },
  { id: "anthropic-evals", title: "Introduction to evals", provider: "Anthropic", subject: "AI Development", level: "Intermediate", description: "Understand evaluation fundamentals for testing and improving AI applications.", url: "https://academy.claude.com/courses/introduction-to-evals", cost: "Free", certificate: "Completion badge available", ects: null, hours: 1, verified: true },
  { id: "anthropic-bedrock", title: "Claude with Amazon Bedrock", provider: "Anthropic", subject: "AI Development", level: "Advanced", description: "Learn about building with Claude through Amazon Bedrock.", url: "https://academy.claude.com/courses/claude-with-amazon-bedrock", cost: "Free course access; cloud and API usage may incur charges", certificate: "Completion badge available", ects: null, hours: 8, verified: true },
  { id: "anthropic-google-cloud", title: "Claude on Google Cloud", provider: "Anthropic", subject: "AI Development", level: "Advanced", description: "Learn about deploying and building with Claude on Google Cloud Vertex AI.", url: "https://academy.claude.com/courses/claude-with-google-cloud-s-vertex-ai", cost: "Free course access; cloud and API usage may incur charges", certificate: "Completion badge available", ects: null, hours: 8.5, verified: true },
  {
    id: "aero-tudelft-intro",
    title: "Introduction to Aeronautical Engineering",
    provider: "TU Delft",
    subject: "Science & Engineering",
    level: "Beginner",
    description: "Learn the fundamentals of flight, aircraft design, aerodynamics, propulsion, stability and flight mechanics.",
    url: "https://learningforlife.tudelft.nl/introduction-aeronautical-engineering/",
    cost: "Free",
    certificate: "Optional paid certificate",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-tudelft-structures",
    title: "Introduction to Aerospace Structures and Materials",
    provider: "TU Delft",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Explore aircraft and spacecraft structures, materials, manufacturing, loads, stresses and structural safety.",
    url: "https://learningforlife.tudelft.nl/introduction-to-aerospace-structures-and-materials/",
    cost: "Free",
    certificate: "Optional paid certificate",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-design",
    title: "Introduction to Aerospace Engineering and Design",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "An introduction to aerospace engineering concepts and the design of aerospace vehicles.",
    url: "https://learn.mit.edu/search?resource=5118&resource_title=introduction-to-aerospace-engineering-and-design",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-astronautics",
    title: "Introduction to Aerospace Engineering: Astronautics and Human Spaceflight",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "Explore astronautics, human spaceflight and the engineering principles behind space missions.",
    url: "https://learn.mit.edu/search?resource=2766&resource_title=introduction-to-aerospace-engineering-astronautics-and",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-propulsion",
    title: "Introduction to Propulsion Systems",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "Study aircraft and rocket propulsion systems, their performance, design constraints and engineering trade-offs.",
    url: "https://learn.mit.edu/search?resource=5199&resource_title=introduction-to-propulsion-systems",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-rocket",
    title: "Rocket Propulsion",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Graduate",
    description: "Study the engineering principles behind chemical rocket propulsion and launch systems.",
    url: "https://learn.mit.edu/search?resource=4980&resource_title=rocket-propulsion",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-aerodynamics",
    title: "Aerodynamics",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "Explore aerodynamic principles and the physics of airflow around aircraft and other vehicles.",
    url: "https://learn.mit.edu/search?resource=3511&resource_title=aerodynamics",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-satellite",
    title: "Satellite Engineering",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Graduate",
    description: "Learn about spacecraft subsystems, satellite design, communications, power, control and orbital environments.",
    url: "https://learn.mit.edu/search?resource=4832&resource_title=satellite-engineering",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-materials",
    title: "Unified Engineering: Materials and Structures",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "Study engineering materials and structural principles used in aerospace applications.",
    url: "https://learn.mit.edu/search?resource=3585&resource_title=unified-engineering-materials-and-structures",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-mit-unified",
    title: "Unified Engineering I, II, III, & IV",
    provider: "MIT",
    subject: "Science & Engineering",
    level: "Undergraduate",
    description: "A broad engineering foundation covering core principles relevant to aeronautics and astronautics.",
    url: "https://learn.mit.edu/search?resource=5733&resource_title=unified-engineering-i-ii-iii-iv",
    cost: "Free",
    certificate: "No certificate listed",
    ects: 0,
    hours: 0,
    verified: true
  },
  {
    id: "aero-badge-airfoil",
    title: "Flow over an Airfoil",
    provider: "Cornell University / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Learn CFD simulation of airflow around an aircraft wing and estimate lift and drag.",
    url: "https://innovationspace.ansys.com/product/flow-over-an-airfoil/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 5,
    verified: true
  },
  {
    id: "aero-badge-elasticity",
    title: "Aero Elasticity and Aircraft Design",
    provider: "IIT Kanpur / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Study wing deformation, aeroelasticity and their effects on aircraft design.",
    url: "https://innovationspace.ansys.com/product/aero-elasticity-and-aircraft-design/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 6,
    verified: true
  },
  {
    id: "aero-badge-flutter",
    title: "Understanding Circulation and Flutter Analysis",
    provider: "IIT Kanpur / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Explore aerodynamic circulation, wing flutter, damping and aircraft stability.",
    url: "https://innovationspace.ansys.com/product/understanding-circulation-and-flutter-analysis/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 5,
    verified: true
  },
  {
    id: "aero-badge-supersonic",
    title: "Supersonic, Subsonic and Two Dimensional Flows",
    provider: "IIT Kanpur / Ansys",
    subject: "Science & Engineering",
    level: "Advanced",
    description: "Study compressible flow, Mach cones, aerofoil pressure and supersonic aerodynamics.",
    url: "https://innovationspace.ansys.com/product/supersonic-subsonic-and-two-dimensional-flows/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 6,
    verified: true
  },
  {
    id: "aero-badge-aerodynamics",
    title: "Aerodynamics Theory and Applications",
    provider: "IIT Kharagpur / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Learn aerodynamic forces, lift, drag, wind tunnels and aircraft airflow.",
    url: "https://innovationspace.ansys.com/product/aerodynamics-theory-and-applications/",
    cost: "Free",
    certificate: "Free Credly digital completion badge; availability to confirm",
    ects: 0,
    hours: 4,
    verified: true
  },
  {
    id: "aero-badge-fluids",
    title: "What Are Fluids?",
    provider: "Ansys",
    subject: "Science & Engineering",
    level: "Beginner",
    description: "Understand fluid properties and fundamental fluid-flow concepts used in engineering.",
    url: "https://innovationspace.ansys.com/product/what-are-fluids/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 5,
    verified: true
  },
  {
    id: "aero-badge-kinematics",
    title: "Fluid Kinematics",
    provider: "Ansys",
    subject: "Science & Engineering",
    level: "Beginner",
    description: "Study fluid motion, flow visualization and the principles behind moving air.",
    url: "https://innovationspace.ansys.com/product/kinematika-fluida/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 4,
    verified: true
  },
  {
    id: "aero-badge-stress",
    title: "Stress Analysis in Solid Mechanics",
    provider: "Ansys",
    subject: "Science & Engineering",
    level: "Beginner",
    description: "Learn stress, strain and structural simulation under external loads.",
    url: "https://innovationspace.ansys.com/product/stress-analysis-in-solid-mechanics/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 3,
    verified: true
  },
  {
    id: "aero-badge-structural-dynamics",
    title: "Structural Dynamics Principles and Applications",
    provider: "IIT Guwahati / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Explore vibration, stiffness, damping and the dynamics of engineering structures.",
    url: "https://innovationspace.ansys.com/product/structural-dynamics-principles-and-applications/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 5,
    verified: true
  },
  {
    id: "aero-badge-cantilever",
    title: "Point Loading of Cantilever Beam",
    provider: "Cornell University / Ansys",
    subject: "Science & Engineering",
    level: "Intermediate",
    description: "Learn structural analysis and simulation of beams under applied loads.",
    url: "https://innovationspace.ansys.com/product/point-loading-of-cantilever-beam/",
    cost: "Free",
    certificate: "Free Credly digital completion badge",
    ects: 0,
    hours: 2,
    verified: true
  },

];

const completedAnthropic: Record<string, LearningRecord> = {
  "anthropic-claude-101": { status: "completed", progress: 100, hours: 0 },
  "anthropic-ai-fluency-framework": { status: "completed", progress: 100, hours: 0 },
  "anthropic-ai-fluency-students": { status: "completed", progress: 100, hours: 0 }
};
const emptyRecord: LearningRecord = {
  status: "planned",
  progress: 0,
  hours: 0
};

function App() {
  const [page, setPage] = useState<"discover" | "learning">("discover");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [saved, setSaved] = useState<string[]>(Object.keys(completedAnthropic));
  const [records, setRecords] = useState<Record<string, LearningRecord>>(completedAnthropic);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("mcp-learning-v1");
      if (stored) {
        const parsed = JSON.parse(stored);
        setSaved([...new Set([...(parsed.saved ?? []), ...Object.keys(completedAnthropic)])]);
        setRecords({ ...(parsed.records ?? {}), ...completedAnthropic });
      }
    } catch {
      console.warn("Could not load saved learning data.");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("mcp-learning-v1", JSON.stringify({ saved, records }));
  }, [saved, records]);

  const getRecord = (id: string) => records[id] ?? emptyRecord;

  const updateRecord = (id: string, changes: Partial<LearningRecord>) => {
    setRecords(previous => ({
      ...previous,
      [id]: { ...(previous[id] ?? emptyRecord), ...changes }
    }));
  };

  const toggleSaved = (id: string) => {
    setSaved(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  };

  const filteredCourses = useMemo(() => {
    const query = search.toLowerCase().trim();
    return courses.filter(course => {
      const matchesSearch = !query ||
        `${course.title} ${course.provider} ${course.subject} ${course.description}`.toLowerCase().includes(query);
      const matchesSubject = subject === "All subjects" || course.subject === subject;
      const matchesSaved = !showSavedOnly || saved.includes(course.id);
      return matchesSearch && matchesSubject && matchesSaved;
    });
  }, [search, subject, showSavedOnly, saved]);

  const learningCourses = courses.filter(course =>
    saved.includes(course.id) || getRecord(course.id).status !== "planned" ||
    getRecord(course.id).progress > 0 || getRecord(course.id).hours > 0
  );

  const completed = learningCourses.filter(c => getRecord(c.id).status === "completed").length;
  const totalHours = learningCourses.reduce((sum, c) => sum + getRecord(c.id).hours, 0);
  const totalEcts = learningCourses
    .filter(c => getRecord(c.id).status === "completed" && c.ects !== null)
    .reduce((sum, c) => sum + (c.ects ?? 0), 0);
  const averageProgress = learningCourses.length
    ? Math.round(learningCourses.reduce((sum, c) => sum + getRecord(c.id).progress, 0) / learningCourses.length)
    : 0;

  const startCourse = (id: string) => {
    updateRecord(id, { status: "in-progress" });
    if (!saved.includes(id)) setSaved(previous => [...previous, id]);
    setPage("learning");
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#182438]">
      <header className="sticky top-0 z-40 border-b border-[#E7E5DE] bg-[#F7F6F2]/95 backdrop-blur">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-12">
          <button onClick={() => setPage("discover")} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center bg-[#244D83] text-white">
              <GraduationCap size={23}/>
            </span>
            <span>
              <span className="block text-[17px] font-bold tracking-tight">mega course path</span>
              <span className="block text-[9px] uppercase tracking-[.24em] text-[#77808C]">Learn without limits</span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button onClick={() => setPage("discover")} className={`px-4 py-3 text-[12px] font-semibold transition ${page === "discover" ? "bg-[#E8EDF3] text-[#244D83]" : "text-[#77808C] hover:text-[#244D83]"}`}>
              <Library size={15} className="mr-2 inline"/> Discover
            </button>
            <button onClick={() => setPage("learning")} className={`px-4 py-3 text-[12px] font-semibold transition ${page === "learning" ? "bg-[#E8EDF3] text-[#244D83]" : "text-[#77808C] hover:text-[#244D83]"}`}>
              <ChartNoAxesCombined size={15} className="mr-2 inline"/> My Learning
              {learningCourses.length > 0 && <span className="ml-2 rounded-full bg-[#244D83] px-2 py-0.5 text-[9px] text-white">{learningCourses.length}</span>}
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-12 md:px-12 md:py-16">
        {page === "discover" ? (
          <>
            <section className="mb-14 grid gap-10 border-b border-[#E4E2DA] pb-14 md:grid-cols-[1.3fr_.7fr] md:items-end">
              <div>
                <div className="mb-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.23em] text-[#38699F]">
                  <span className="h-px w-8 bg-[#38699F]"/> Your education, organised
                </div>
                <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-.06em] md:text-7xl">
                  Find knowledge.<br/><span className="text-[#37699F]">Build your future.</span>
                </h1>
                <p className="mt-7 max-w-xl text-[14px] leading-7 text-[#727C89]">
                  Discover university courses, compare learning opportunities and build a record of everything you achieve.
                </p>
              </div>
              <div className="border border-[#E1DFD7] bg-white p-6">
                <div className="flex items-center gap-3 text-[#244D83]">
                  <ShieldCheck size={21}/>
                  <span className="text-[12px] font-bold">Research-first catalogue</span>
                </div>
                <p className="mt-3 text-[12px] leading-6 text-[#77808C]">
                  Course details are linked to official providers. Unknown academic credits are never assumed.
                </p>
                <div className="mt-5 border-t border-[#E9E7E0] pt-4 text-[10px] text-[#9299A2]">
                  {courses.length} courses in the catalogue
                </div>
              </div>
            </section>

            <section>
              <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <div className="mb-3 text-[10px] font-bold uppercase tracking-[.23em] text-[#38699F]">The catalogue</div>
                  <h2 className="text-3xl font-semibold tracking-[-.045em] md:text-4xl">Explore courses.</h2>
                  <p className="mt-2 text-[12px] text-[#77808C]">Find a course worth your time.</p>
                </div>
                <button onClick={() => setShowSavedOnly(!showSavedOnly)} className={`flex items-center gap-2 border px-4 py-3 text-[11px] font-semibold ${showSavedOnly ? "border-[#244D83] bg-[#E8EDF3] text-[#244D83]" : "border-[#DCDAD3] hover:bg-white"}`}>
                  <Bookmark size={15}/> {showSavedOnly ? "Showing saved" : "Saved courses"}
                </button>
              </div>

              <div className="mb-8 grid gap-3 md:grid-cols-[1fr_230px]">
                <div className="flex items-center border border-[#DCDAD3] bg-white px-4 py-3">
                  <Search size={17} className="text-[#77808C]"/>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses, universities or subjects..." className="ml-3 w-full bg-transparent text-[12px] outline-none placeholder:text-[#A0A6AE]"/>
                  {search && <button onClick={() => setSearch("")}><X size={15}/></button>}
                </div>
                <div className="flex items-center border border-[#DCDAD3] bg-white px-4">
                  <Filter size={15} className="text-[#77808C]"/>
                  <select value={subject} onChange={e => setSubject(e.target.value)} className="w-full bg-transparent px-3 py-3 text-[12px] outline-none">
                    <option>All subjects</option>
                    <option>Business & Economics</option>
                    <option>Computer Science</option>
                    <option>Mathematics</option>
                    <option>Science & Engineering</option>
                    <option>AI & Technology</option>
                    <option>AI Development</option>
                    <option>Education</option>
                  </select>
                </div>
              </div>

              <div className="mb-4 flex justify-between text-[11px] text-[#818995]">
                <span>{filteredCourses.length} courses found</span>
                <span>Official-source listings</span>
              </div>

              {filteredCourses.length ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  {filteredCourses.map(course => {
                    const record = getRecord(course.id);
                    const isSaved = saved.includes(course.id);
                    return (
                      <article key={course.id} className="flex flex-col border border-[#E2E0D8] bg-white p-6 transition hover:border-[#AABBD0] md:p-8">
                        <div className="flex items-start justify-between gap-4">
                          <span className="bg-[#E8EDF3] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#315D91]">{course.subject}</span>
                          <button onClick={() => toggleSaved(course.id)} aria-label="Save course" className={`p-2 ${isSaved ? "text-[#244D83]" : "text-[#A1A7AF] hover:text-[#244D83]"}`}>
                            <Bookmark size={19} fill={isSaved ? "currentColor" : "none"}/>
                          </button>
                        </div>
                        <div className="mt-6 text-[11px] font-semibold text-[#77808C]">{course.provider}</div>
                        <h3 className="mt-2 text-[22px] font-semibold leading-tight tracking-[-.035em]">{course.title}</h3>
                        <p className="mt-4 min-h-[60px] text-[12px] leading-6 text-[#77808C]">{course.description}</p>
                        <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#EEECE6] py-4 text-[11px]">
                          <div><span className="block text-[#9299A2]">Level</span><strong className="mt-1 block">{course.level}</strong></div>
                          <div><span className="block text-[#9299A2]">Cost</span><strong className="mt-1 block">{course.cost}</strong></div>
                          <div><span className="block text-[#9299A2]">Academic credit</span><strong className="mt-1 block">{course.ects === null ? "Not listed" : `${course.ects} ECTS`}</strong></div>
                          <div><span className="block text-[#9299A2]">Estimated time</span><strong className="mt-1 block">{course.hours === null ? "Not specified" : `${course.hours} hours`}</strong></div>
                        </div>
                        <div className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#77808C]">
                          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#38699F]"/>
                          <span>{course.certificate}</span>
                        </div>
                        {record.status !== "planned" || record.progress > 0 ? (
                          <div className="mt-5">
                            <div className="mb-2 flex justify-between text-[10px]"><span className="font-semibold text-[#315D91]">{record.status === "completed" ? "Completed" : "In progress"}</span><span>{record.progress}%</span></div>
                            <div className="h-1.5 bg-[#E9E7E0]"><div className="h-1.5 bg-[#37699F]" style={{width: `${record.progress}%`}}/></div>
                          </div>
                        ) : null}
                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                          <a href={course.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[11px] font-bold text-[#244D83] hover:underline">
                            Official course <ExternalLink size={13}/>
                          </a>
                          <button onClick={() => startCourse(course.id)} className="bg-[#244D83] px-5 py-3 text-[11px] font-semibold text-white transition hover:bg-[#18385F]">
                            {record.status === "completed" ? "View progress" : record.status === "in-progress" ? "Continue tracking" : "Start learning"} <ArrowRight size={13} className="ml-2 inline"/>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-[#E2E0D8] bg-white px-6 py-16 text-center">
                  <Search size={25} className="mx-auto text-[#9299A2]"/>
                  <p className="mt-4 text-sm font-semibold">No courses found</p>
                  <p className="mt-2 text-xs text-[#77808C]">Try changing your search or filters.</p>
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            <section className="mb-12">
              <div className="mb-4 text-[10px] font-bold uppercase tracking-[.23em] text-[#38699F]">Your personal workspace</div>
              <h1 className="text-5xl font-semibold tracking-[-.06em] md:text-6xl">My Learning.</h1>
              <p className="mt-4 text-[13px] text-[#77808C]">Your progress, your pace. Every step counts.</p>
            </section>

            <section className="mb-12 grid gap-px border border-[#E3E1D9] bg-[#E3E1D9] sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Courses saved", value: saved.length, icon: Bookmark },
                { label: "Completed", value: completed, icon: CheckCircle2 },
                { label: "Study hours", value: totalHours, icon: Clock3 },
                { label: "Verified ECTS", value: totalEcts, icon: GraduationCap }
              ].map(item => {
                const Icon = item.icon;
                return <div key={item.label} className="bg-white p-6 md:p-8">
                  <Icon size={19} className="text-[#37699F]"/>
                  <div className="mt-5 text-3xl font-semibold tracking-tight">{item.value}</div>
                  <div className="mt-1 text-[11px] text-[#818995]">{item.label}</div>
                </div>;
              })}
            </section>

            <section className="mb-12 border border-[#E2E0D8] bg-white p-6 md:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[.18em] text-[#38699F]">Overall progress</div>
                  <h2 className="mt-2 text-xl font-semibold">Your learning momentum</h2>
                </div>
                <Target size={25} className="text-[#37699F]"/>
              </div>
              <div className="mt-7 flex items-end justify-between">
                <span className="text-4xl font-semibold tracking-tight">{averageProgress}%</span>
                <span className="text-[11px] text-[#818995]">{learningCourses.length} courses in your workspace</span>
              </div>
              <div className="mt-3 h-2 bg-[#E9E7E0]"><div className="h-2 bg-[#37699F] transition-all" style={{width: `${averageProgress}%`}}/></div>
            </section>

            <section>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[.18em] text-[#38699F]">Your courses</div>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">Learning workspace</h2>
                </div>
                <button onClick={() => setPage("discover")} className="text-[11px] font-bold text-[#244D83] hover:underline"><Plus size={14} className="mr-1 inline"/> Add courses</button>
              </div>

              {learningCourses.length ? (
                <div className="space-y-4">
                  {learningCourses.map(course => {
                    const record = getRecord(course.id);
                    return <article key={course.id} className="border border-[#E2E0D8] bg-white p-6 md:p-7">
                      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                        <div className="max-w-2xl">
                          <div className="text-[10px] font-semibold text-[#77808C]">{course.provider} В· {course.subject}</div>
                          <h3 className="mt-2 text-xl font-semibold tracking-tight">{course.title}</h3>
                          <div className="mt-3 flex items-center gap-2 text-[10px] text-[#77808C]">
                            {record.status === "completed" ? <CheckCircle2 size={14} className="text-[#38699F]"/> : record.status === "in-progress" ? <Play size={13} className="text-[#38699F]"/> : <Circle size={13}/>}
                            {record.status === "completed" ? "Completed" : record.status === "in-progress" ? "In progress" : "Planned"}
                          </div>
                        </div>
                        <select value={record.status} onChange={e => {
                          const status = e.target.value as LearningRecord["status"];
                          updateRecord(course.id, { status, progress: status === "completed" ? 100 : record.progress });
                        }} className="border border-[#DCDAD3] bg-[#F7F6F2] px-3 py-2 text-[11px]">
                          <option value="planned">Planned</option>
                          <option value="in-progress">In progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                      <div className="mt-7">
                        <div className="mb-2 flex justify-between text-[10px]"><span className="font-semibold">Course progress</span><span>{record.progress}%</span></div>
                        <input type="range" min="0" max="100" step="5" value={record.progress} onChange={e => {
                          const progress = Number(e.target.value);
                          updateRecord(course.id, { progress, status: progress === 100 ? "completed" : progress > 0 ? "in-progress" : "planned" });
                        }} className="w-full accent-[#37699F]"/>
                      </div>
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#EEECE6] pt-5">
                        <label className="flex items-center gap-2 text-[11px] text-[#77808C]">
                          <Clock3 size={14}/>
                          Study hours
                          <input type="number" min="0" max="9999" value={record.hours} onChange={e => updateRecord(course.id, {hours: Math.max(0, Number(e.target.value))})} className="w-16 border border-[#DCDAD3] bg-[#F7F6F2] px-2 py-1.5 text-center text-[#182438]"/>
                        </label>
                        <div className="flex items-center gap-4">
                          <a href={course.url} target="_blank" rel="noreferrer" className="text-[10px] font-semibold text-[#244D83] hover:underline">Open course <ExternalLink size={12} className="ml-1 inline"/></a>
                          <button onClick={() => toggleSaved(course.id)} className="text-[10px] text-[#9299A2] hover:text-red-600">Remove</button>
                        </div>
                      </div>
                    </article>;
                  })}
                </div>
              ) : (
                <div className="border border-dashed border-[#CFCFC8] px-6 py-16 text-center">
                  <BookOpen size={30} className="mx-auto text-[#9299A2]"/>
                  <h3 className="mt-4 text-lg font-semibold">Your learning journey starts here.</h3>
                  <p className="mt-2 text-xs text-[#77808C]">Save a course or start learning to see it in this workspace.</p>
                  <button onClick={() => setPage("discover")} className="mt-6 bg-[#244D83] px-5 py-3 text-[11px] font-semibold text-white">Explore courses <ArrowRight size={13} className="ml-2 inline"/></button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="mt-20 border-t border-[#E7E5DE]">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-6 py-8 text-[10px] text-[#818995] md:flex-row md:px-12">
          <span className="font-bold text-[#1D3049]">mega course path.</span>
          <span>Learn without limits.</span>
          <span>Independent educational discovery project В· 2026</span>
        </div>
      </footer>
    </div>
  );
}

export default App;



