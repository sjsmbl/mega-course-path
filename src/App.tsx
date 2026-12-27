import { useEffect, useMemo, useState } from "react";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import ChristmasTheme from "./themes/christmas/ChristmasTheme";
import {
  ArrowRight, BookOpen, GraduationCap, Search, Bookmark, Moon, Sun,
  ChartNoAxesCombined, ShieldCheck, Clock3, CheckCircle2, Circle,
  Play, Plus, Library, Target, ExternalLink, Filter, X, Info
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
    hours:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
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
    ects:null,
    hours: 2,
    verified: true
  },
{
        "url":  "https://learn.saylor.org/course/ma001",
        "level":  "Beginner",
        "id":  "math-saylor-ma001",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Algebraic operations, equations, functions and mathematical problem-solving.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "College Algebra"
    },
    {
        "url":  "https://learn.saylor.org/course/ma005",
        "level":  "Intermediate",
        "id":  "math-saylor-ma005",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Functions, limits, continuity, derivatives and applications of calculus.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Calculus I"
    },
    {
        "url":  "https://learn.saylor.org/course/ma006",
        "level":  "Beginner",
        "id":  "math-saylor-ma006",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Practical mathematics for everyday and professional problem-solving.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Foundations of Real World Math"
    },
    {
        "url":  "https://learn.saylor.org/course/ma007",
        "level":  "Beginner",
        "id":  "math-saylor-ma007",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Practical algebra, equations and quantitative reasoning.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Real World Math: Algebra"
    },
    {
        "url":  "https://learn.saylor.org/course/ma008",
        "level":  "Beginner",
        "id":  "math-saylor-ma008",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Geometry concepts and their real-world applications.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Real World Math: Geometry"
    },
    {
        "url":  "https://learn.saylor.org/course/ma120",
        "level":  "Intermediate",
        "id":  "math-saylor-ma120",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "College algebra concepts applied to quantitative problems.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Applied College Algebra"
    },
    {
        "url":  "https://learn.saylor.org/course/ma121",
        "level":  "Beginner",
        "id":  "math-saylor-ma121",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Descriptive statistics, probability, distributions and statistical reasoning.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Mathematics",
        "verified":  true,
        "title":  "Introduction to Statistics"
    },
    {
        "url":  "https://learn.saylor.org/course/cs101",
        "level":  "Beginner",
        "id":  "cs-saylor-cs101",
        "hours":  26,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Programming fundamentals, logic, variables, conditionals, loops and methods.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Introduction to Programming I"
    },
    {
        "url":  "https://learn.saylor.org/course/cs102",
        "level":  "Intermediate",
        "id":  "cs-saylor-cs102",
        "hours":  51,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Object-oriented programming, Java, C++ and advanced programming concepts.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Introduction to Programming II"
    },
    {
        "url":  "https://learn.saylor.org/course/cs105",
        "level":  "Beginner",
        "id":  "cs-saylor-cs105",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Python syntax, data structures, functions and practical programming.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Introduction to Python"
    },
    {
        "url":  "https://learn.saylor.org/course/cs107",
        "level":  "Beginner",
        "id":  "cs-saylor-cs107",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Learn programming fundamentals using C++.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "C++ Programming"
    },
    {
        "url":  "https://learn.saylor.org/course/cs201",
        "level":  "Intermediate",
        "id":  "cs-saylor-cs201",
        "hours":  36,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Data structures, abstract data types, algorithms and efficiency.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Elementary Data Structures"
    },
    {
        "url":  "https://learn.saylor.org/course/cs202",
        "level":  "Intermediate",
        "id":  "cs-saylor-cs202",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Logic, sets, relations, graphs, combinatorics and discrete mathematics.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Discrete Structures"
    },
    {
        "url":  "https://learn.saylor.org/course/cs250",
        "level":  "Intermediate",
        "id":  "cs-saylor-cs250",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Use Python to work with datasets and perform data analysis.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Python for Data Science"
    },
    {
        "url":  "https://learn.saylor.org/course/cs260",
        "level":  "Intermediate",
        "id":  "cs-saylor-cs260",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Cryptographic principles, secure communication and network security concepts.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Introduction to Cryptography and Network Security"
    },
    {
        "url":  "https://www.open.edu/openlearn/digital-computing/simple-coding/",
        "level":  "Beginner",
        "id":  "cs-ou-simple-coding",
        "hours":  2,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "An introduction to Python, instructions, sequences, repetition and functions.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Simple Coding"
    },
    {
        "url":  "https://www.open.edu/openlearn/digital-computing/data-and-processes-computing/",
        "level":  "Intermediate",
        "id":  "cs-ou-data-processes",
        "hours":  14,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "How software stores, represents and processes data.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Computer Science",
        "verified":  true,
        "title":  "Data and Processes in Computing"
    },
    {
        "url":  "https://learn.saylor.org/course/bus101",
        "level":  "Beginner",
        "id":  "business-saylor-bus101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Business environments, organizations, management and entrepreneurship.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Introduction to Business"
    },
    {
        "url":  "https://learn.saylor.org/course/bus103",
        "level":  "Beginner",
        "id":  "business-saylor-bus103",
        "hours":  63,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Accounting cycles, financial statements, assets, liabilities and equity.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Introduction to Financial Accounting"
    },
    {
        "url":  "https://learn.saylor.org/course/bus105",
        "level":  "Intermediate",
        "id":  "business-saylor-bus105",
        "hours":  53,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Cost accounting, budgeting, variance analysis and management decisions.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Managerial Accounting"
    },
    {
        "url":  "https://learn.saylor.org/course/bus202",
        "level":  "Beginner",
        "id":  "business-saylor-bus202",
        "hours":  33,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Financial markets, investment decisions, risk, return and capital budgeting.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Principles of Finance"
    },
    {
        "url":  "https://learn.saylor.org/course/bus203",
        "level":  "Beginner",
        "id":  "business-saylor-bus203",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Marketing strategy, customer behavior, market research and branding.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Principles of Marketing"
    },
    {
        "url":  "https://learn.saylor.org/course/bus204",
        "level":  "Intermediate",
        "id":  "business-saylor-bus204",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Statistical methods for business analysis and decision-making.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Business Statistics"
    },
    {
        "url":  "https://learn.saylor.org/course/bus208",
        "level":  "Beginner",
        "id":  "business-saylor-bus208",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Management functions, leadership, planning and organizational performance.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Principles of Management"
    },
    {
        "url":  "https://learn.saylor.org/course/bus305",
        "level":  "Beginner",
        "id":  "business-saylor-bus305",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Business ideas, opportunity evaluation, startup planning and entrepreneurship.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Foundations of Entrepreneurship"
    },
    {
        "url":  "https://www.open.edu/openlearn/money-business/organisations-and-the-financial-system/",
        "level":  "Intermediate",
        "id":  "business-ou-financial-system",
        "hours":  8,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "How organizations raise, manage and use financial resources.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Business \u0026 Economics",
        "verified":  true,
        "title":  "Organisations and the Financial System"
    },
    {
        "url":  "https://learn.saylor.org/course/phys101",
        "level":  "Beginner",
        "id":  "science-saylor-phys101",
        "hours":  33,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Motion, forces, energy, momentum and classical mechanics.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Introduction to Mechanics"
    },
    {
        "url":  "https://learn.saylor.org/course/phys102",
        "level":  "Intermediate",
        "id":  "science-saylor-phys102",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Electricity, magnetism, fields and electromagnetic waves.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Introduction to Electromagnetism"
    },
    {
        "url":  "https://learn.saylor.org/course/chem101",
        "level":  "Beginner",
        "id":  "science-saylor-chem101",
        "hours":  73,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Atoms, chemical bonding, reactions, stoichiometry and thermodynamics.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "General Chemistry"
    },
    {
        "url":  "https://learn.saylor.org/course/bio101",
        "level":  "Beginner",
        "id":  "science-saylor-bio101",
        "hours":  36,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Cells, molecules, biological systems and scientific methods.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Introduction to Molecular and Cellular Biology"
    },
    {
        "url":  "https://www.open.edu/openlearn/science-maths-technology/introducing-engineering/",
        "level":  "Beginner",
        "id":  "science-ou-engineering",
        "hours":  15,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "Engineering design, manufacturing, materials and energy generation.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Introducing Engineering"
    },
    {
        "url":  "https://www.open.edu/openlearn/science-maths-technology/engineering-technology/an-introduction-design-engineering/",
        "level":  "Beginner",
        "id":  "science-ou-design-engineering",
        "hours":  10,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "Design thinking, engineering constraints and creative problem-solving.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "An Introduction to Design Engineering"
    },
    {
        "url":  "https://www.open.edu/openlearn/science-maths-technology/an-introduction-electronics/",
        "level":  "Intermediate",
        "id":  "science-ou-electronics",
        "hours":  10,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "Electrical quantities, circuits, components and signal analysis.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "An Introduction to Electronics"
    },
    {
        "url":  "https://www.open.edu/openlearn/science-maths-technology/design-innovation/design/",
        "level":  "Beginner",
        "id":  "science-ou-design",
        "hours":  28,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "Design processes, innovation, engineering models and design constraints.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Design"
    },
    {
        "url":  "https://www.open.edu/openlearn/science-maths-technology/design-innovation/manufacturing/",
        "level":  "Beginner",
        "id":  "science-ou-manufacturing",
        "hours":  20,
        "certificate":  "Free OpenLearn Statement of Participation; no academic credit",
        "cost":  "Free",
        "description":  "How products are made, materials, manufacturing processes and production.",
        "provider":  "The Open University",
        "ects":  0,
        "subject":  "Science \u0026 Engineering",
        "verified":  true,
        "title":  "Manufacturing"
    },
    {
        "url":  "https://learn.saylor.org/course/cs205",
        "level":  "Intermediate",
        "id":  "ai-saylor-cs205",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Explore practical applications and foundations of artificial intelligence.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Building with Artificial Intelligence"
    },
    {
        "url":  "https://learn.saylor.org/course/cs207",
        "level":  "Intermediate",
        "id":  "ai-saylor-cs207",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Machine learning foundations, models, training and evaluation.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Fundamentals of Machine Learning"
    },
    {
        "url":  "https://www.freecodecamp.org/learn/python-v9/",
        "level":  "Beginner",
        "id":  "ai-fcc-python",
        "hours":  0,
        "certificate":  "FreeCodeCamp certification after completing required projects and exam",
        "cost":  "Free",
        "description":  "Python programming, data structures, functions and practical projects.",
        "provider":  "freeCodeCamp",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Python Certification"
    },
    {
        "url":  "https://www.freecodecamp.org/learn/scientific-computing-with-python-v7/",
        "level":  "Intermediate",
        "id":  "ai-fcc-scientific-python",
        "hours":  0,
        "certificate":  "FreeCodeCamp certification after completing required projects and exam",
        "cost":  "Free",
        "description":  "Use Python for algorithms, data processing and scientific programming projects.",
        "provider":  "freeCodeCamp",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Scientific Computing with Python"
    },
    {
        "url":  "https://www.freecodecamp.org/learn/data-analysis-with-python-v7/",
        "level":  "Intermediate",
        "id":  "ai-fcc-data-analysis",
        "hours":  0,
        "certificate":  "FreeCodeCamp certification after completing required projects and exam",
        "cost":  "Free",
        "description":  "Analyze datasets using Python, statistics, visualization and libraries.",
        "provider":  "freeCodeCamp",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Data Analysis with Python"
    },
    {
        "url":  "https://www.freecodecamp.org/learn/machine-learning-with-python/",
        "level":  "Advanced",
        "id":  "ai-fcc-ml-python",
        "hours":  0,
        "certificate":  "FreeCodeCamp certification after completing required projects and exam",
        "cost":  "Free",
        "description":  "Build machine-learning models and explore practical Python applications.",
        "provider":  "freeCodeCamp",
        "ects":  0,
        "subject":  "AI \u0026 Technology",
        "verified":  true,
        "title":  "Machine Learning with Python"
    },
    {
        "url":  "https://learn.saylor.org/course/comm101",
        "level":  "Beginner",
        "id":  "edu-saylor-comm101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Speech preparation, delivery, audience analysis and communication.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "Principles of Public Speaking"
    },
    {
        "url":  "https://learn.saylor.org/course/comm311",
        "level":  "Intermediate",
        "id":  "edu-saylor-comm311",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Communication across cultures, identity and global collaboration.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "Intercultural Communication"
    },
    {
        "url":  "https://learn.saylor.org/course/arth101",
        "level":  "Beginner",
        "id":  "edu-saylor-arth101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Explore visual arts, artistic movements and cultural interpretation.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "Art Appreciation"
    },
    {
        "url":  "https://learn.saylor.org/course/psych101",
        "level":  "Beginner",
        "id":  "edu-saylor-psych101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "An introduction to human behavior, cognition and psychological research.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "Introduction to Psychology"
    },
    {
        "url":  "https://learn.saylor.org/course/soc101",
        "level":  "Beginner",
        "id":  "edu-saylor-soc101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Social structures, institutions, culture and social change.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "Introduction to Sociology"
    },
    {
        "url":  "https://learn.saylor.org/course/hist101",
        "level":  "Beginner",
        "id":  "edu-saylor-hist101",
        "hours":  0,
        "certificate":  "Free Saylor course completion certificate after passing the final exam",
        "cost":  "Free",
        "description":  "Explore major developments, societies and events in world history.",
        "provider":  "Saylor University",
        "ects":  0,
        "subject":  "Education",
        "verified":  true,
        "title":  "World History"
    },
{ id:"cisco-modern-ai", title:"Introduction to Modern AI", provider:"Cisco Networking Academy", subject:"AI & Technology", level:"Beginner", description:"Explore everyday AI applications, prompting, computer vision and machine translation.", url:"https://www.netacad.com/", cost:"Free", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:6, verified:true },
  { id:"ibm-ai-skillsbuild", title:"Artificial Intelligence Fundamentals", provider:"IBM SkillsBuild", subject:"AI & Technology", level:"Beginner", description:"Build foundational knowledge of artificial intelligence, its uses and its impact.", url:"https://skillsbuild.org/", cost:"Free learning access", certificate:"Digital credential availability depends on the learning path", ects:null, hours:null, verified:true },
  { id:"kaggle-ai-ethics", title:"Intro to AI Ethics", provider:"Kaggle", subject:"AI & Technology", level:"Beginner", description:"Explore ethical questions and responsible practices in artificial intelligence.", url:"https://www.kaggle.com/learn/", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-genai", title:"Generative AI Learning", provider:"Kaggle", subject:"AI & Technology", level:"Beginner", description:"Explore generative AI concepts and practical applications through Kaggle learning resources.", url:"https://www.kaggle.com/learn/", cost:"Free", certificate:"Certificate availability depends on the specific learning module", ects:null, hours:null, verified:true },
  { id:"ibm-cybersecurity", title:"Cybersecurity Fundamentals", provider:"IBM SkillsBuild", subject:"AI & Technology", level:"Beginner", description:"Learn core cybersecurity concepts, digital safety and common security practices.", url:"https://skillsbuild.org/", cost:"Free", certificate:"Digital credential availability depends on the learning path", ects:null, hours:null, verified:true },
  { id:"cisco-cyber-intro", title:"Introduction to Cybersecurity", provider:"Cisco Networking Academy", subject:"AI & Technology", level:"Beginner", description:"Understand cybersecurity threats, online safety and the foundations of digital protection.", url:"https://www.netacad.com/courses/introduction-to-cybersecurity", cost:"Free", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:6, verified:true },
  { id:"cisco-iot-intro", title:"Introduction to the Internet of Things", provider:"Cisco Networking Academy", subject:"AI & Technology", level:"Beginner", description:"Discover connected devices, smart systems and the technologies behind the Internet of Things.", url:"https://www.netacad.com/", cost:"Free learning access", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:null, verified:true },
  { id:"fcc-python", title:"Scientific Computing with Python", provider:"freeCodeCamp", subject:"AI Development", level:"Beginner", description:"Learn Python fundamentals and apply them to computational problem-solving.", url:"https://www.freecodecamp.org/learn/scientific-computing-with-python/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"fcc-data-python", title:"Data Analysis with Python", provider:"freeCodeCamp", subject:"AI Development", level:"Intermediate", description:"Use Python libraries to analyse, process and visualise datasets.", url:"https://www.freecodecamp.org/learn/data-analysis-with-python/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"kaggle-python", title:"Python", provider:"Kaggle", subject:"AI Development", level:"Beginner", description:"Learn Python syntax, functions, data structures and programming fundamentals.", url:"https://www.kaggle.com/learn/python", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-pandas", title:"Pandas", provider:"Kaggle", subject:"AI Development", level:"Beginner", description:"Use the Pandas library to explore, clean and manipulate structured data.", url:"https://www.kaggle.com/learn/pandas", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-ml", title:"Intro to Machine Learning", provider:"Kaggle", subject:"AI Development", level:"Beginner", description:"Build introductory machine-learning models and understand model validation.", url:"https://www.kaggle.com/learn/intro-to-machine-learning", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-deep-learning", title:"Intro to Deep Learning", provider:"Kaggle", subject:"AI Development", level:"Intermediate", description:"Understand neural networks and build introductory deep-learning models.", url:"https://www.kaggle.com/learn/intro-to-deep-learning", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-cv", title:"Computer Vision", provider:"Kaggle", subject:"AI Development", level:"Intermediate", description:"Explore image classification and computer-vision techniques using machine learning.", url:"https://www.kaggle.com/learn/computer-vision", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-nlp", title:"Natural Language Processing", provider:"Kaggle", subject:"AI Development", level:"Intermediate", description:"Learn introductory methods for processing and analysing human language with machine learning.", url:"https://www.kaggle.com/learn/natural-language-processing", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"hp-data-storytelling", title:"Data Storytelling Basics", provider:"HP LIFE", subject:"Business & Economics", level:"Beginner", description:"Turn raw data into clear narratives that support communication and decision-making.", url:"https://www.life-global.org/course/456-data-storytelling-basics", cost:"Free", certificate:"Free Certificate of Completion", ects:null, hours:1, verified:true },
  { id:"hp-business-email", title:"Business Email", provider:"HP LIFE", subject:"Business & Economics", level:"Beginner", description:"Develop clear, professional and effective business email communication skills.", url:"https://www.life-global.org/course/414-business-email", cost:"Free", certificate:"Free Certificate of Completion", ects:null, hours:1, verified:true },
  { id:"hp-presentations", title:"Effective Presentations", provider:"HP LIFE", subject:"Business & Economics", level:"Beginner", description:"Plan and deliver presentations that communicate ideas clearly to an audience.", url:"https://www.life-global.org/course/12-effective-presentations", cost:"Free", certificate:"Free Certificate of Completion", ects:null, hours:1, verified:true },
  { id:"hp-business-comms", title:"Business Communications", provider:"HP LIFE", subject:"Business & Economics", level:"Beginner", description:"Understand business communication and build a practical communication framework.", url:"https://www.life-global.org/course/9-business-communications-", cost:"Free", certificate:"Free Certificate of Completion", ects:null, hours:1, verified:true },
  { id:"openlearn-business-types", title:"Different Types of Business", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Compare businesses by size, sector, ownership and organisational structure.", url:"https://www.open.edu/openlearn/money-business/business-strategy-studies/different-types-business/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:3, verified:true },
  { id:"openlearn-entrepreneurship", title:"Entrepreneurship  From Ideas to Reality", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Explore business ideas, business models, funding options and the process of starting a venture.", url:"https://www.open.edu/openlearn/money-business/entrepreneurship-ideas-reality/", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-commercial", title:"Commercial Awareness", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Understand how organisations create value and how different roles contribute to business outcomes.", url:"https://www.open.edu/openlearn/money-business/leadership-management/commercial-awareness/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:2, verified:true },
  { id:"openlearn-sector", title:"Understanding Your Sector", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Explore an industry sector, its employers and the factors that influence its development.", url:"https://www.open.edu/openlearn/money-business/understanding-your-sector", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-money", title:"Managing My Money", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Learn about budgeting, borrowing, saving, investments, insurance and personal financial decisions.", url:"https://www.open.edu/openlearn/money-business/managing-my-money/content-section-overview", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:24, verified:true },
  { id:"openlearn-bookkeeping", title:"Introduction to Bookkeeping and Accounting", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Understand double-entry bookkeeping and the basics of financial statements.", url:"https://www.open.edu/openlearn/money-business/introduction-bookkeeping-and-accounting/content-section-0/", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:8, verified:true },
  { id:"openlearn-marketing", title:"Marketing in the 21st Century", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Explore marketing strategy and how organisations plan and deliver marketing activities.", url:"https://www.open.edu/openlearn/money-business/marketing-the-21st-century/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:6, verified:true },
  { id:"openlearn-customers", title:"Understanding Your Customers", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Learn key marketing concepts and compare consumer and business-to-business marketing.", url:"https://www.open.edu/openlearn/money-business/understanding-your-customers/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:8, verified:true },
  { id:"openlearn-operations", title:"Introduction to Operations Management", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Understand the role of operations management and its influence on organisational performance.", url:"https://www.open.edu/openlearn/money-business/business-strategy-studies/introduction-operations-management/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:6, verified:true },
  { id:"fcc-responsive", title:"Responsive Web Design", provider:"freeCodeCamp", subject:"Computer Science", level:"Beginner", description:"Learn HTML, CSS, accessibility and responsive layouts by building web projects.", url:"https://www.freecodecamp.org/learn/2022/responsive-web-design/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"fcc-javascript", title:"JavaScript Algorithms and Data Structures", provider:"freeCodeCamp", subject:"Computer Science", level:"Beginner", description:"Learn JavaScript fundamentals, algorithms, data structures and problem-solving.", url:"https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"fcc-frontend", title:"Front End Development Libraries", provider:"freeCodeCamp", subject:"Computer Science", level:"Intermediate", description:"Explore front-end development libraries and build interactive web applications.", url:"https://www.freecodecamp.org/learn/front-end-development-libraries/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"fcc-database", title:"Relational Database", provider:"freeCodeCamp", subject:"Computer Science", level:"Beginner", description:"Learn relational database concepts, SQL and database management through practical projects.", url:"https://www.freecodecamp.org/learn/relational-database/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"fcc-backend", title:"Back End Development and APIs", provider:"freeCodeCamp", subject:"Computer Science", level:"Intermediate", description:"Build server-side applications and work with APIs and databases.", url:"https://www.freecodecamp.org/learn/back-end-development-and-apis/", cost:"Free", certificate:"Free certification after completing the required projects", ects:null, hours:null, verified:true },
  { id:"kaggle-sql", title:"Intro to SQL", provider:"Kaggle", subject:"Computer Science", level:"Beginner", description:"Learn SQL basics for retrieving, filtering and analysing data in relational databases.", url:"https://www.kaggle.com/learn/intro-to-sql", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"kaggle-advanced-sql", title:"Advanced SQL", provider:"Kaggle", subject:"Computer Science", level:"Intermediate", description:"Practise more advanced SQL techniques for joining and analysing datasets.", url:"https://www.kaggle.com/learn/advanced-sql", cost:"Free", certificate:"Kaggle course completion certificate", ects:null, hours:null, verified:true },
  { id:"cisco-networking", title:"Networking Basics", provider:"Cisco Networking Academy", subject:"Computer Science", level:"Beginner", description:"Learn how computer networks operate and understand core networking concepts.", url:"https://www.netacad.com/", cost:"Free", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:22, verified:true },
  { id:"cisco-python", title:"Python Essentials 1", provider:"Cisco Networking Academy", subject:"Computer Science", level:"Beginner", description:"Learn Python programming fundamentals, syntax and basic problem-solving.", url:"https://www.netacad.com/", cost:"Free learning access", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:30, verified:true },
  { id:"cisco-hardware", title:"Computer Hardware Basics", provider:"Cisco Networking Academy", subject:"Computer Science", level:"Beginner", description:"Explore computer components, hardware functions and basic troubleshooting concepts.", url:"https://www.netacad.com/", cost:"Free learning access", certificate:"Course completion recognition; check the course page for current details", ects:null, hours:null, verified:true },
  { id:"openlearn-academic", title:"Developing Good Academic Practice", provider:"The Open University", subject:"Education", level:"Intermediate", description:"Build good academic habits for studying, completing assignments and producing assessments.", url:"https://www.open.edu/openlearn/education-development/education/developing-good-academic-practice/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:5, verified:true },
  { id:"openlearn-succeed-learning", title:"Succeed with Learning", provider:"The Open University", subject:"Education", level:"Beginner", description:"Explore learning strategies, goal-setting and ways to become a more effective independent learner.", url:"https://www.open.edu/openlearn/education-development/succeed-learning/content-section-overview", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-open-education", title:"Open Education", provider:"The Open University", subject:"Education", level:"Advanced", description:"Examine open education, online learning and the opportunities and challenges of open educational practice.", url:"https://www.open.edu/openlearn/education-development/open-education/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:40, verified:true },
  { id:"openlearn-teaching-online", title:"Take Your Teaching Online", provider:"The Open University", subject:"Education", level:"Intermediate", description:"Understand the skills and decisions involved in designing and delivering online teaching.", url:"https://www.open.edu/openlearn/education-development/education/take-your-teaching-online/", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:null, verified:true },
  { id:"openlearn-children-learning", title:"Supporting Children's Learning in Primary Education Today", provider:"The Open University", subject:"Education", level:"Beginner", description:"Explore learning and teaching in primary education, including inclusion and support for young learners.", url:"https://www.open.edu/openlearn/education-development/supporting-childrens-learning-primary-education-today", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:5, verified:true },
  { id:"openlearn-education-it", title:"IT in Everyday Life", provider:"The Open University", subject:"Education", level:"Beginner", description:"Understand how information and communication technologies shape everyday life and society.", url:"https://www.open.edu/openlearn/science-maths-technology/it-everyday-life/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:4, verified:true },
  { id:"openlearn-learning-skills", title:"Succeed with Maths: Part 1", provider:"The Open University", subject:"Education", level:"Beginner", description:"Strengthen number skills, fractions, percentages and practical mathematical problem-solving.", url:"https://www.open.edu/openlearn/science-maths-technology/succeed-maths-part-1/content-section-0", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-engineering", title:"Introducing Engineering", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Explore engineering design, manufacturing, materials and electricity generation.", url:"https://www.open.edu/openlearn/science-maths-technology/introducing-engineering/", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:15, verified:true },
  { id:"openlearn-electronics", title:"An Introduction to Electronics", provider:"The Open University", subject:"Science & Engineering", level:"Intermediate", description:"Explore electronic devices, circuits and the basic principles behind electronic systems.", url:"https://www.open.edu/openlearn/science-maths-technology/an-introduction-electronics", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:10, verified:true },
  { id:"openlearn-maths-science", title:"Mathematics for Science and Technology", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Build mathematical skills used in science, technology and engineering applications.", url:"https://www.open.edu/openlearn/science-maths-technology/mathematics-science-and-technology/content-section-overview", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-basic-science", title:"Basic Science: Understanding Numbers", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Use numbers, averages and percentages to describe and interpret the natural world.", url:"https://www.open.edu/openlearn/science-maths-technology/basic-science-understanding-numbers/content-section-overview", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:12, verified:true },
  { id:"openlearn-exoplanets", title:"An Introduction to Exoplanets", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Discover planets beyond our solar system and the scientific methods used to study them.", url:"https://www.open.edu/openlearn/science-maths-technology/an-introduction-exoplanets", cost:"Free", certificate:"Free Statement of Participation and digital badge", ects:null, hours:24, verified:true },
  { id:"openlearn-risk-engineering", title:"Assessing Risk in Engineering, Work and Life", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Understand risk assessment, accident prevention and decision-making in engineering and everyday contexts.", url:"https://www.open.edu/openlearn/science-maths-technology/engineering-technology/assessing-risk-engineering-work-and-life/content-section-0/", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:10, verified:true },
  { id:"openlearn-manufacturing", title:"Manufacturing", provider:"The Open University", subject:"Science & Engineering", level:"Beginner", description:"Learn how products are made and explore materials, processes and manufacturing systems.", url:"https://www.open.edu/openlearn/science-maths-technology/design-innovation/manufacturing/content-section-0", cost:"Free", certificate:"Free Statement of Participation", ects:null, hours:20, verified:true },
  { id:"oulu-entrepreneurship", title:"Innovative Entrepreneurship", provider:"University of Oulu", subject:"Business & Economics", level:"Beginner", description:"Learn the foundations of entrepreneurship through independent study, videos and quizzes.", url:"https://digicampus.fi/course/view.php?id=6941", cost:"Free", certificate:"2 ECTS academic credits after successful completion and registration", ects:2, hours:null, verified:true },
  { id:"lut-carbon-transport", title:"Climate Action Solutions for Carbon Neutral Transport", provider:"LUT University", subject:"Business & Economics", level:"Beginner", description:"Explore solutions for reducing emissions in transport systems.", url:"https://mooc.lut.fi/course/index.php?categoryid=2&lang=en", cost:"Free", certificate:"2 ECTS", ects:2, hours:null, verified:true },
  { id:"lut-power-to-x", title:"Climate Action Power-to-X", provider:"LUT University", subject:"Science & Engineering", level:"Beginner", description:"Explore Power-to-X technologies and their role in the energy transition.", url:"https://mooc.lut.fi/course/index.php?categoryid=2&lang=en", cost:"Free", certificate:"2 ECTS", ects:2, hours:null, verified:true },
  { id:"lut-sustainable-production", title:"Climate Action Sustainable Design and Production", provider:"LUT University", subject:"Business & Economics", level:"Beginner", description:"Learn about sustainable product design and production.", url:"https://mooc.lut.fi/course/index.php?categoryid=2&lang=en", cost:"Free", certificate:"2 ECTS", ects:2, hours:null, verified:true },
  { id:"openlearn-investments", title:"Managing My Investments", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Compare investment options, risk and returns, and examine evidence-based approaches to investment decisions.", url:"https://www.open.edu/openlearn/money-business/managing-my-investments", cost:"Free", certificate:"Free Statement of Participation; no academic credit", ects:null, hours:null, verified:true }, { id:"openlearn-business-models", title:"Business Models in Strategic Management", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Study business model concepts, common model types and how organisations design and adapt them.", url:"https://www.open.edu/openlearn/money-business/business-models-strategic-management/", cost:"Free", certificate:"Free Statement of Participation; no academic credit", ects:null, hours:10, verified:true }, { id:"openlearn-finance-stakeholders", title:"Stakeholders in Marketing and Finance", provider:"The Open University", subject:"Business & Economics", level:"Intermediate", description:"Understand the information needs of customers, clients and financial stakeholders.", url:"https://www.open.edu/openlearn/money-business/accounting-finance/stakeholders-marketing-and-finance/content-section-0", cost:"Free", certificate:"Free Statement of Participation; no academic credit", ects:null, hours:2, verified:true }, { id:"openlearn-companies-accounting", title:"Companies and Financial Accounting", provider:"The Open University", subject:"Business & Economics", level:"Beginner", description:"Explore company structures, share and loan finance, stakeholders and company financial statements.", url:"https://www.open.edu/openlearn/money-business/companies-and-financial-accounting/", cost:"Free", certificate:"Free Statement of Participation; no academic credit", ects:null, hours:6, verified:true },];

const emptyRecord: LearningRecord = {
  status: "planned",
  progress: 0,
  hours: 0
};

function App() {
  const [page, setPage] = useState<"discover" | "learning">("discover");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("mcp-theme") === "dark");`r`n  const [christmasMode, setChristmasMode] = useState(() => localStorage.getItem("mcp-christmas") === "true");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [saved, setSaved] = useState<string[]>([]);
  const [records, setRecords] = useState<Record<string, LearningRecord>>({});
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [toast, setToast] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("mcp-theme", darkMode ? "dark" : "light");
  }, [darkMode]);`r`n`r`n  useEffect(() => {`r`n    localStorage.setItem("mcp-christmas", String(christmasMode));`r`n  }, [christmasMode]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("mcp-learning-v1");
      if (stored) {
        const parsed = JSON.parse(stored);
        setSaved(parsed.saved ?? []);
        setRecords(parsed.records ?? {});
      }
    } catch {
      console.warn("Could not load saved learning data.");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("mcp-learning-v1", JSON.stringify({ saved, records }));
  }, [saved, records]);

  useEffect(() => onAuthStateChanged(auth, (nextUser) => {
    setUser(nextUser);
    setCloudReady(false);
  }), []);

  useEffect(() => {
    if (!user) {
      setCloudReady(false);
      return;
    }
    let active = true;
    const syncFromCloud = async () => {
      try {
        const userRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(userRef);
        let local: { saved?: string[]; records?: Record<string, LearningRecord> } = {};
        try {
          local = JSON.parse(localStorage.getItem("mcp-learning-v1") || "{}");
        } catch {
          local = {};
        }
        const cloud = snapshot.exists() ? snapshot.data() : {};
        const mergedSaved = [...new Set([
          ...(local.saved ?? []),
          ...saved,
          ...((cloud.saved as string[] | undefined) ?? []),
        ])];
        const mergedRecords = {
          ...(local.records ?? {}),
          ...records,
          ...((cloud.records as Record<string, LearningRecord> | undefined) ?? {}),
        };
        if (!active) return;
        setSaved(mergedSaved);
        setRecords(mergedRecords);
        await setDoc(userRef, {
          saved: mergedSaved,
          records: mergedRecords,
          updatedAt: Date.now()
        }, { merge: true });
        if (active) setCloudReady(true);
      } catch (error) {
        console.error("Cloud sync failed:", error);
        if (active) {
          setAuthError("Cloud sync failed. Check your Firestore rules and connection.");
          setCloudReady(true);
        }
      }
    };
    void syncFromCloud();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user || !cloudReady) return;
    void setDoc(doc(db, "users", user.uid), {
      saved,
      records,
      updatedAt: Date.now()
    }, { merge: true }).catch(error => {
      console.error("Could not save learning data to Firestore:", error);
      setAuthError("Your changes are saved on this device, but cloud sync failed.");
    });
  }, [user, cloudReady, saved, records]);

  const handleAuth = async () => {
    const email = authEmail.trim();
    if (!email || authPassword.length < 6) {
      setAuthError("Enter a valid email and a password with at least 6 characters.");
      return;
    }
    setAuthBusy(true);
    setAuthError("");
    try {
      if (authMode === "register") {
        await createUserWithEmailAndPassword(auth, email, authPassword);
      } else {
        await signInWithEmailAndPassword(auth, email, authPassword);
      }
      setAuthPassword("");
      setAuthOpen(false);
    } catch (error) {
      const code = (error as { code?: string }).code ?? "";
      const messages: Record<string, string> = {
        "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
        "auth/invalid-email": "That email address is not valid.",
        "auth/weak-password": "Choose a stronger password with at least 6 characters.",
        "auth/invalid-credential": "Email or password is incorrect.",
        "auth/user-not-found": "No account was found. Try creating one.",
        "auth/too-many-requests": "Too many attempts. Please wait a little and try again.",
        "auth/operation-not-allowed": "Email/password sign-in is not enabled in Firebase Authentication."
      };
      setAuthError(messages[code] ?? "Could not authenticate. Check your Firebase Authentication settings.");
    } finally {
      setAuthBusy(false);
    }
  };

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

  const removeFromWorkspace = (id: string) => {
    setSaved(previous => previous.filter(item => item !== id));
    setRecords(previous => ({
      ...previous,
      [id]: { ...(previous[id] ?? emptyRecord), status: "planned", progress: 0, hours: 0 }
    }));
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
      {christmasMode && <ChristmasTheme />}
      <header className="sticky top-0 z-40 border-b border-[#E7E5DE] bg-[#F7F6F2]/95 backdrop-blur">
        <nav className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 md:flex-nowrap md:px-12 md:py-4">
          <button onClick={() => setPage("discover")} className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center bg-[#244D83] text-white">
              <GraduationCap size={23}/>
            </span>
            <span>
              <span className="block text-[17px] font-bold tracking-tight">mega course path</span>
              <span className="block text-[9px] uppercase tracking-[.24em] text-[#77808C]">Learn without limits</span>
            </span>
          </button>

          <div className="flex flex-wrap items-center justify-end gap-1 sm:gap-2">
            <button onClick={() => setPage("discover")} className={`px-4 py-3 text-[12px] font-semibold transition ${page === "discover" ? "bg-[#E8EDF3] text-[#244D83]" : "text-[#77808C] hover:text-[#244D83]"}`}>
              <Library size={15} className="mr-2 inline"/> Discover
            </button>
            <button onClick={() => setPage("learning")} className={`px-4 py-3 text-[12px] font-semibold transition ${page === "learning" ? "bg-[#E8EDF3] text-[#244D83]" : "text-[#77808C] hover:text-[#244D83]"}`}>
              <ChartNoAxesCombined size={15} className="mr-2 inline"/> My Learning
              {learningCourses.length > 0 && <span className="ml-2 rounded-full bg-[#244D83] px-2 py-0.5 text-[9px] text-white">{learningCourses.length}</span>}
            </button>
<button onClick={() => setDarkMode(value => !value)} title={darkMode ? "Switch to light mode" : "Switch to dark mode"} aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"} className="px-3 py-3 text-[#77808C] hover:bg-[#E8EDF3]"><>{darkMode ? <Sun size={17}/> : <Moon size={17}/>}</></button>
              {user ? (
              <div className="flex items-center gap-2 border-l border-[#E1DFD7] pl-3">
                <span className="hidden max-w-[150px] truncate text-[10px] text-[#77808C] sm:block">{user.email}</span>
                <button onClick={() => void signOut(auth)} className="px-3 py-3 text-[11px] font-semibold text-[#244D83] hover:bg-[#E8EDF3]">Sign out</button>
              </div>
            ) : (
              <button onClick={() => { setAuthMode("login"); setAuthError(""); setAuthOpen(true); }} className="bg-[#244D83] px-4 py-3 text-[11px] font-semibold text-white hover:bg-[#18385F]">Sign in</button>
            )}
          </div>
        </nav>
      </header>
      {authOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#182438]/55 p-4" onMouseDown={e => { if (e.target === e.currentTarget) setAuthOpen(false); }}>
          <form onSubmit={e => { e.preventDefault(); void handleAuth(); }} className="w-full max-w-md border border-[#E2E0D8] bg-white p-7 shadow-2xl md:p-9">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#38699F]">Mega Course Path account</div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#182438]">{authMode === "register" ? "Create your account." : "Welcome back."}</h2>
            <p className="mt-2 text-xs leading-6 text-[#77808C]">Your saved courses and learning progress will sync across your devices.</p>
            <label className="mt-6 block text-[11px] font-semibold text-[#536174]">Email address</label>
            <input type="email" autoComplete="email" required value={authEmail} onChange={e => setAuthEmail(e.target.value)} className="mt-2 w-full border border-[#DCDAD3] bg-[#F7F6F2] px-4 py-3 text-sm outline-none focus:border-[#37699F]" placeholder="you@example.com"/>
            <label className="mt-4 block text-[11px] font-semibold text-[#536174]">Password</label>
            <input type="password" autoComplete={authMode === "register" ? "new-password" : "current-password"} minLength={6} required value={authPassword} onChange={e => setAuthPassword(e.target.value)} className="mt-2 w-full border border-[#DCDAD3] bg-[#F7F6F2] px-4 py-3 text-sm outline-none focus:border-[#37699F]" placeholder="At least 6 characters"/>
            {authError && <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">{authError}</p>}
            <button type="submit" disabled={authBusy} className="mt-6 w-full bg-[#244D83] px-5 py-3.5 text-xs font-semibold text-white transition hover:bg-[#18385F] disabled:opacity-60">{authBusy ? "Please wait..." : authMode === "register" ? "Create account" : "Sign in"}</button>
            <div className="mt-5 flex items-center justify-between gap-3 text-[11px]">
              <button type="button" onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(""); }} className="font-semibold text-[#244D83] hover:underline">{authMode === "login" ? "Create an account" : "Already have an account? Sign in"}</button>
              <button type="button" onClick={() => setAuthOpen(false)} className="text-[#9299A2] hover:text-[#182438]">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 md:px-12 md:py-16">
        {page === "discover" ? (
          <>
            <section className="mb-14 grid gap-10 border-b border-[#E4E2DA] pb-14 md:grid-cols-[1.3fr_.7fr] md:items-end">
              <div>
                <div className="mb-6 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.23em] text-[#38699F]">
                  <span className="h-px w-8 bg-[#38699F]"/> Your education, organised
                </div>
                <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-.06em] sm:text-5xl md:text-7xl">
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

              <div className="mb-5 ml-auto flex w-fit items-center justify-end gap-1 rounded-lg border border-[#DCDAD3] bg-white p-1"><button onClick={() => setViewMode("grid")} className={`px-4 py-2 text-xs ${viewMode === "grid" ? "bg-[#244D83] text-white" : "text-[#77808C]"}`}>Grid</button><button onClick={() => setViewMode("list")} className={`px-4 py-2 text-xs ${viewMode === "list" ? "bg-[#244D83] text-white" : "text-[#77808C]"}`}>List</button></div><div className="mb-4 flex justify-between text-[11px] text-[#818995]">
                <span>{filteredCourses.length} courses found</span>
                <span>Official-source listings</span>
              </div>

              {filteredCourses.length ? (
                <div className={viewMode === "grid" ? "grid gap-4 lg:grid-cols-2" : "flex flex-col gap-4"}>
                  {filteredCourses.map(course => {
                    const record = getRecord(course.id);
                    const isSaved = saved.includes(course.id);
                    return (
                      <article key={course.id} className="group flex flex-col border border-[#E2E0D8] border-l-2 border-l-[#D6DFE9] bg-white p-4 sm:p-6 transition-colors hover:border-l-[#244D83] hover:bg-[#FCFCFA] md:p-7">
                        <div className="flex items-start justify-between gap-4">
                          <span className="bg-[#E8EDF3] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#315D91]">{course.subject}</span>
                          <button onClick={() => toggleSaved(course.id)} aria-label="Save course" className={`p-2 ${isSaved ? "text-[#244D83]" : "text-[#A1A7AF] hover:text-[#244D83]"}`}>
                            <Bookmark size={19} fill={isSaved ? "currentColor" : "none"}/>
                          </button>
                        </div>
                        <div className="mt-6 text-[11px] font-semibold text-[#77808C]">{course.provider}</div>
                        <h3 className="mt-2 text-xl sm:text-[22px] font-semibold leading-tight tracking-[-.035em]">{course.title}</h3>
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
                        <div className="mt-auto flex flex-col items-stretch gap-3 pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                          <a href={course.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[11px] font-bold text-[#244D83] hover:underline">
                            Official course <ExternalLink size={13}/>
                          </a>
                          <button onClick={() => { setSelectedCourse(course); setToast("Course details opened"); }} className="border border-[#DCDAD3] px-4 py-3 text-[11px] font-semibold text-[#315D91]">Details <Info size={13} className="ml-1 inline"/></button>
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
              <h1 className="text-4xl font-semibold tracking-[-.06em] sm:text-5xl md:text-6xl">My Learning.</h1>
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
                return <div key={item.label} className="bg-white p-4 sm:p-6 md:p-8">
                  <Icon size={19} className="text-[#37699F]"/>
                  <div className="mt-5 text-3xl font-semibold tracking-tight">{item.value}</div>
                  <div className="mt-1 text-[11px] text-[#818995]">{item.label}</div>
                </div>;
              })}
            </section>

            <section className="mb-12 border border-[#E2E0D8] bg-white p-4 sm:p-6 md:p-8">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[.18em] text-[#38699F]">Overall progress</div>
                  <h2 className="mt-2 text-xl font-semibold">Your learning momentum</h2>
                </div>
                <Target size={25} className="text-[#37699F]"/>
              </div>
              <div className="mt-7 flex flex-col items-start gap-2 sm:flex-row sm:items-end sm:justify-between">
                <span className="text-4xl font-semibold tracking-tight">{averageProgress}%</span>
                <span className="text-[11px] text-[#818995]">{learningCourses.length} courses in your workspace</span>
              </div>
              <div className="mt-3 h-2 bg-[#E9E7E0]"><div className="h-2 bg-[#37699F] transition-all" style={{width: `${averageProgress}%`}}/></div>
            </section>

            <section>
              <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                    return <article key={course.id} className="border border-[#E2E0D8] bg-white p-4 sm:p-6 md:p-7">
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
                        }} className="w-full border border-[#DCDAD3] bg-[#F7F6F2] px-3 py-2 text-[11px] md:w-auto">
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
                          <button onClick={() => removeFromWorkspace(course.id)} className="text-[10px] text-[#9299A2] hover:text-red-600">Remove</button>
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

      <section id="faq" className="mx-auto mt-20 max-w-[1440px] border-t border-[#E7E5DE] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#315E9F]">
              Need some answers?
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#17243A] md:text-4xl">
              Frequently asked questions.
            </h2>
            <p className="mt-4 text-sm text-[#818995]">
              Everything you need to know about Mega Course Path.
            </p>
          </div>

          <div className="divide-y divide-[#E7E5DE] border-y border-[#E7E5DE]">
            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                What is Mega Course Path?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                Mega Course Path helps students discover online courses, university learning opportunities and educational resources from providers around the world.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Is Mega Course Path free?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                Yes. Browsing our catalogue is free. Individual course providers may charge for certificates, examinations or additional services.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Are courses certified?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                It depends on the provider. Some courses offer certificates, digital badges or statements of participation. Others provide learning materials without a certificate.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                What are ECTS credits?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                ECTS is the European Credit Transfer and Accumulation System. It measures higher education workload. One ECTS credit generally represents 25 to 30 hours of work.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Can I earn university credits?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                Some listed courses award ECTS credits. Always check the course provider's requirements and confirm credit recognition with your university.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                How are courses selected?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                We aim to list useful courses from universities, educational organisations and recognised learning platforms, considering accessibility, quality and academic opportunities.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Do I need an account?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                You can explore the course catalogue without creating an account. You can use the My Learning area to manage your learning activity.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Can I suggest a course?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                We welcome suggestions for useful courses, especially free courses and programmes that award recognised academic credits.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Is Mega Course Path affiliated with universities?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                Mega Course Path is an independent educational discovery project. Listing a course does not imply an official partnership or endorsement.
              </p>
            </details>

            <details className="group py-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#17243A]">
                Who can use Mega Course Path?
                <span className="text-xl text-[#315E9F] transition-transform group-open:rotate-180">⌄</span>
              </summary>
              <p className="mt-4 text-sm leading-7 text-[#818995]">
                Anyone interested in learning can explore the platform, including students, university applicants and lifelong learners.
              </p>
            </details>
          </div>
        </div>
      </section>
      {selectedCourse && (<div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 sm:items-center sm:p-6" onClick={() => setSelectedCourse(null)}><section className="max-h-[85dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-5 pb-8 text-[#17243A] shadow-2xl sm:rounded-2xl sm:p-6" onClick={event => event.stopPropagation()}><div className="mb-5 flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-widest text-[#315D91]">Course details</span><button onClick={() => setSelectedCourse(null)} className="p-2" aria-label="Close details"><X size={20}/></button></div><p className="text-xs text-[#77808C]">{selectedCourse.provider}</p><h2 className="mt-2 text-2xl font-semibold">{selectedCourse.title}</h2><p className="mt-4 text-sm leading-6 text-[#77808C]">{selectedCourse.description}</p><div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#EEECE6] py-4 text-sm"><div>Level: <strong>{selectedCourse.level}</strong></div><div>Cost: <strong>{selectedCourse.cost}</strong></div><div>Credits: <strong>{selectedCourse.ects ?? "Not listed"}{selectedCourse.ects !== null ? " ECTS" : ""}</strong></div><div>Hours: <strong>{selectedCourse.hours ?? "Not specified"}</strong></div></div><a href={selectedCourse.url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 bg-[#244D83] px-5 py-3 text-xs font-semibold text-white">Open official course <ExternalLink size={14}/></a></section></div>)}{toast && <div className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-lg bg-[#17243A] px-5 py-3 text-sm text-white shadow-xl"><span>{toast}</span><button onClick={() => setToast("")} className="ml-4 underline">Dismiss</button></div>}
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
