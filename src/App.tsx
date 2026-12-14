import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, BookOpen, GraduationCap, Search, Globe2, Bookmark,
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
  }
];

const emptyRecord: LearningRecord = {
  status: "planned",
  progress: 0,
  hours: 0
};

function App() {
  const [page, setPage] = useState<"discover" | "learning">("discover");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const [saved, setSaved] = useState<string[]>([]);
  const [records, setRecords] = useState<Record<string, LearningRecord>>({});
  const [showSavedOnly, setShowSavedOnly] = useState(false);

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
                  {courses.length} initial listings · More being researched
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
                          <div className="text-[10px] font-semibold text-[#77808C]">{course.provider} · {course.subject}</div>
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
          <span>Independent educational discovery project · 2026</span>
        </div>
      </footer>
    </div>
  );
}

export default App;