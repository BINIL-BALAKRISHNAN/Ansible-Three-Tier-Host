import React, { useState, useRef, useEffect } from "react";
import "./Chatbot.css";
import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  BookOpen,
  GraduationCap,
  HelpCircle,
  ChevronRight,
  Minimize2,
  Sparkles,
  Key,
  BarChart3,
  Award,
  Trophy,
  Compass,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Settings,
  RefreshCw,
  Clock,
  ShieldCheck,
  Zap
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// ─── Pre-built Structured Learning Plans ──────────────────────────────────────
const LEARNING_PLANS = {
  devops: {
    title: "🐳 DevOps & CI/CD Automation (8-Week Roadmap)",
    description: "From Linux & Git to Docker, Jenkins, and Kubernetes production pipelines.",
    weeks: [
      { week: "Week 1-2", topic: "Linux & Git Fundamentals", details: "File systems, SSH keys, bash scripting, Git branching strategies & PR workflows." },
      { week: "Week 3-4", topic: "Docker Containerization", details: "Multi-stage Dockerfiles, image optimization, bridge networks, volumes & Docker Compose." },
      { week: "Week 5-6", topic: "CI/CD with Jenkins & GitHub Actions", details: "Automated pipelines, webhook triggers, artifact storage & testing stages." },
      { week: "Week 7-8", topic: "Kubernetes & Production Orchestration", details: "Pods, Deployments, Services, Ingress controllers, Helm charts & zero-downtime rollouts." }
    ]
  },
  aws: {
    title: "☁️ AWS Cloud Practitioner to Solutions Architect (6-Week Plan)",
    description: "Core cloud architecture, security, networking, and serverless computing.",
    weeks: [
      { week: "Week 1", topic: "Cloud Concepts & AWS IAM", details: "Root security, IAM policies, MFA, roles & least-privilege zero-trust access." },
      { week: "Week 2", topic: "VPC & Networking", details: "Subnets (public/private), Route Tables, Internet Gateways, NAT Gateways & Security Groups." },
      { week: "Week 3", topic: "Compute & Auto Scaling", details: "EC2 instance types, EBS volumes, Application Load Balancers & Auto Scaling Groups." },
      { week: "Week 4", topic: "Storage & Databases", details: "S3 bucket lifecycle policies, RDS Multi-AZ deployments & DynamoDB NoSQL tables." },
      { week: "Week 5", topic: "Monitoring & Serverless", details: "CloudWatch alarms, CloudTrail audit logs, AWS Lambda triggers & API Gateway." },
      { week: "Week 6", topic: "Exam Prep & Architecture Labs", details: "High-availability multi-tier design, disaster recovery & StudentHub 20-Question Exam." }
    ]
  },
  python: {
    title: "🐍 Python Full-Stack & Web Automation (5-Week Plan)",
    description: "From Python syntax to REST APIs, databases, and automated testing.",
    weeks: [
      { week: "Week 1", topic: "Core Python & OOP", details: "Data structures (lists, dicts, sets), list comprehensions, classes & error handling." },
      { week: "Week 2", topic: "Web Scraping & Automation", details: "Requests, BeautifulSoup, handling JSON APIs, OS operations & file automation." },
      { week: "Week 3", topic: "Backend APIs with FastAPI / Flask", details: "Route handlers, Pydantic data validation, JWT authentication & CORS." },
      { week: "Week 4", topic: "Database Integration", details: "SQLAlchemy ORM, MySQL/PostgreSQL relationships, migrations & queries." },
      { week: "Week 5", topic: "Full-Stack Project & Deployment", details: "Connecting React frontend, Dockerizing backend & deploying to cloud servers." }
    ]
  },
  docker: {
    title: "📦 Docker & Kubernetes Mastery (4-Week Intensive)",
    description: "Master modern containerization and scalable cloud cluster management.",
    weeks: [
      { week: "Week 1", topic: "Container Fundamentals", details: "Docker architecture, building lean Alpine images, port mapping & bind mounts." },
      { week: "Week 2", topic: "Multi-Container Services", details: "Docker Compose stacks, isolated networking, environment files & health checks." },
      { week: "Week 3", topic: "Kubernetes Core Components", details: "Minikube/k8s setup, Pod lifecycle, ReplicaSets, Deployments & ClusterIP/NodePort Services." },
      { week: "Week 4", topic: "Production Operations", details: "ConfigMaps, Secrets encryption, Persistent Volume Claims (PVC) & Rolling Updates." }
    ]
  }
};

// ─── Smart Knowledge Base (Fallback & Quick Guidance) ─────────────────────────
const KB = [
  {
    patterns: ["hello", "hi", "hey", "hii", "helo", "greetings"],
    response: "👋 Hey there! I'm **StudyBot**, your AI mentor on StudentHub!\n\nHere is what I can do for you today:\n• 🗺️ **Suggest Learning Plans** (DevOps, AWS, Python, Docker)\n• 📊 **Track Your Course Progress** in real-time\n• 🏆 **Report Exam Results** (Answered & Correct scores)\n• 💡 **Solve Technical Doubts** powered by Google Gemini AI\n\nClick any quick reply below or ask your doubt directly! 🚀"
  },
  {
    patterns: ["course", "courses", "available courses", "what courses", "catalog"],
    response: "📚 **Popular Free Courses on StudentHub:**\n\n☁️ **AWS Cloud Computing Essentials** (VPC, EC2, IAM, S3, Serverless)\n🐳 **Docker & Kubernetes Containerization** (Microservices, Helm, Clusters)\n🚀 **DevOps & CI/CD Pipeline Masterclass** (Git, Jenkins, Automation)\n🐍 **Python for Beginners & Automation** (OOP, APIs, Web Scraping)\n\nAll courses include video lessons, downloadable PDF notes, and an **Official Certificate of Completion**! 🎉"
  },
  {
    patterns: ["enroll", "enrollment", "join course", "how to enroll"],
    response: "🎓 **How to Enroll (100% Free):**\n\n1. Sign in to your Student account\n2. Go to **Courses** in the navigation bar\n3. Click **'View & Study Free'** on any course\n4. Your enrollment and progress will begin tracking automatically!\n\nNo credit card or payment is ever required! 💚"
  },
  {
    patterns: ["certificate", "cert", "distinction", "download cert"],
    response: "🏆 **Official StudentHub Certificate Rules:**\n\n1. Complete **100% of all course lessons** to unlock the exam.\n2. Take the **20-Question Certification Exam** (10 seconds per question).\n3. Score **strictly above 15 (> 15)** out of 20 (minimum 16 correct) to pass.\n4. Once passed, your official printable certificate unlocks with a unique Credential Verification ID! 🏅"
  },
  {
    patterns: ["cheat", "screenshot", "timer", "10s", "exam rules"],
    response: "🛡️ **Exam Security System:**\n\n• **10 Seconds per Question**: Auto-advances if time runs out.\n• **Anti-Screenshot Shield**: PrintScreen, Snipping tool shortcuts (`Win+Shift+S`, `Cmd+Shift+4`), and right-click are strictly blocked.\n• **Screen Blur Protection**: Switching browser tabs or windows blurs the exam screen immediately.\n• **Passing Mark**: Minimum score of 16 / 20 required."
  }
];

// Helper: Call Gemini API directly with student doubt
async function callGeminiAI(doubt, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const systemInstruction = `You are StudyBot AI, an expert, enthusiastic technical tutor on StudentHub (a free learning platform for AWS, DevOps, Python, Docker, Kubernetes, and Web Development). 
Answer the student's doubt directly, clearly, and concisely. 
Use markdown code blocks (\`\`\`) for code snippets.
Structure explanations with short bullet points.
Highlight best practices and practical tips. Keep answers focused and under 250 words when possible.`;

  const payload = {
    contents: [
      {
        parts: [
          { text: `${systemInstruction}\n\nStudent Doubt / Question: ${doubt}` }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 600
    }
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Gemini API returned status ${response.status}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No response generated by Gemini.");
  }
  return text;
}

// Built-in comprehensive technical doubt solver (offline fallback)
function solveOfflineDoubt(text) {
  const lower = text.toLowerCase();

  // Docker Port Mapping
  if (lower.includes("docker") && (lower.includes("port") || lower.includes("expose") || lower.includes("-p"))) {
    return "🐳 **Docker Port Mapping Explained:**\n\nWhen running a container:\n```bash\ndocker run -p 8080:80 nginx\n```\n• **8080** = Host Port (what you open in browser: `http://localhost:8080`)\n• **80** = Container Port (where Nginx listens inside container)\n\nSyntax: `-p <Host_Port>:<Container_Port>`!";
  }

  // Docker Volumes & Bind Mounts
  if (lower.includes("docker") && (lower.includes("volume") || lower.includes("mount") || lower.includes("persist"))) {
    return "🐳 **Docker Volumes vs Bind Mounts:**\n\n• **Named Volume**: Managed completely by Docker (`/var/lib/docker/volumes/`). Ideal for databases:\n```bash\ndocker run -v my_db_data:/var/lib/mysql mysql\n```\n• **Bind Mount**: Directly maps a directory on your host PC to the container. Ideal for live source code reloading:\n```bash\ndocker run -v $(pwd):/app -p 3000:3000 node:18\n```";
  }

  // Docker Compose
  if (lower.includes("docker") && (lower.includes("compose") || lower.includes("docker-compose"))) {
    return "🐳 **Docker Compose Key Concepts:**\n\nDocker Compose defines and runs multi-container Docker applications via a `docker-compose.yml` file.\n\n```yaml\nversion: '3.8'\nservices:\n  web:\n    build: .\n    ports:\n      - '5173:5173'\n  db:\n    image: mysql:8\n    environment:\n      MYSQL_ROOT_PASSWORD: secret\n```\n• Run with: `docker compose up -d`\n• Stop with: `docker compose down`";
  }

  // Kubernetes Pod vs Deployment
  if (lower.includes("kubernetes") && (lower.includes("pod") || lower.includes("deployment"))) {
    return "☸️ **Kubernetes: Pod vs Deployment:**\n\n• **Pod**: The smallest unit in Kubernetes. Wraps 1 or more containers sharing network & storage.\n• **Deployment**: Higher-level controller that manages Pod replicas with auto-healing, rolling updates, and self-recovery.\n\n👉 *Always create Deployments in production so failed Pods are automatically recreated!*";
  }

  // Kubernetes CrashLoopBackOff
  if (lower.includes("crashloopbackoff") || (lower.includes("k8s") && lower.includes("crash"))) {
    return "☸️ **Debugging Kubernetes `CrashLoopBackOff`:**\n\nThis means a container starts, fails, and keeps crashing in a loop.\n\n**3 Steps to Diagnose:**\n1. Inspect container logs:\n```bash\nkubectl logs <pod-name> --previous\n```\n2. Inspect Pod lifecycle events:\n```bash\nkubectl describe pod <pod-name>\n```\n3. Common causes: missing environment variables, wrong container command, or port binding collisions.";
  }

  // AWS IAM Role vs Policy
  if (lower.includes("aws") && (lower.includes("iam") || lower.includes("role") || lower.includes("policy"))) {
    return "☁️ **AWS IAM: Role vs Policy:**\n\n• **IAM Policy**: A JSON document defining access (`Allow` or `Deny` on AWS actions & ARNs).\n• **IAM Role**: An identity assumed by AWS services (like an EC2 instance or Lambda) for temporary, secure credentials.\n\n👉 *Never hardcode AWS Access Keys in source code — attach IAM Roles to instances instead!*";
  }

  // AWS S3
  if (lower.includes("s3") || (lower.includes("aws") && lower.includes("bucket"))) {
    return "☁️ **AWS S3 Core Concepts:**\n\n• **Object Storage**: High durability (99.999999999% 11 9's).\n• **Bucket Names**: Must be globally unique across all AWS accounts worldwide.\n• **Storage Classes**: Standard (frequent), Infrequent Access (Standard-IA), and Glacier (cheap long-term archive).\n• **Lifecycle Rules**: Automatically transition old files from Standard to Glacier to save up to 90% in costs!";
  }

  // Python __init__ & self
  if (lower.includes("python") && (lower.includes("init") || lower.includes("self") || lower.includes("class"))) {
    return "🐍 **Python `__init__` & `self` Explained:**\n\n```python\nclass Student:\n    def __init__(self, name, track):\n        self.name = name    # Instance attribute\n        self.track = track\n\n    def study(self):\n        return f\"{self.name} is studying {self.track}!\"\n```\n• `__init__`: Constructor method called automatically when creating an object (`s = Student('Alex', 'DevOps')`).\n• `self`: Explicit reference to the current instance of the class.";
  }

  // Python List vs Tuple
  if (lower.includes("python") && (lower.includes("tuple") || lower.includes("list vs tuple"))) {
    return "🐍 **Python: List vs Tuple:**\n\n• **List (`[]`)**: Mutable (can append, remove, or modify items). Slower, larger memory footprint.\n```python\nmy_list = [1, 2, 3]\nmy_list.append(4)  # Allowed!\n```\n• **Tuple (`()`)**: Immutable (read-only after creation). Faster, hashable (can be used as dictionary keys).\n```python\nmy_tuple = (1, 2, 3)\n# my_tuple[0] = 99  --> Raises TypeError!\n```";
  }

  // React useEffect infinite loop
  if (lower.includes("useeffect") || (lower.includes("react") && lower.includes("infinite"))) {
    return "⚛️ **Preventing React `useEffect` Infinite Loops:**\n\n```javascript\n// ❌ Wrong: Modifying state without dependency array creates an infinite loop!\nuseEffect(() => {\n  setCount(count + 1);\n});\n\n// ✅ Correct: Specify exact dependencies\nuseEffect(() => {\n  fetchData();\n}, []); // Empty array = runs once on component mount\n```\nAlways verify every state or prop used inside `useEffect` is properly listed in the dependency array!";
  }

  // Git Merge vs Rebase
  if (lower.includes("git") && (lower.includes("merge") || lower.includes("rebase"))) {
    return "🌿 **Git Merge vs Git Rebase:**\n\n• **`git merge`**: Combines branches with an explicit merge commit. Preserves true historical timeline.\n• **`git rebase`**: Replays your branch commits on top of another branch. Creates a clean, linear git log.\n\n👉 *Golden Rule: Never rebase commits that have already been pushed to a public/shared branch!*";
  }

  // SQL JOIN types
  if (lower.includes("join") || (lower.includes("sql") && lower.includes("inner"))) {
    return "🗄️ **SQL JOIN Types Quick Reference:**\n\n• **INNER JOIN**: Returns only rows where there is a match in BOTH tables.\n• **LEFT JOIN**: Returns ALL rows from the left table, plus matched rows from the right table (NULL if no match).\n• **RIGHT JOIN**: Returns ALL rows from right table, plus matched from left.\n• **FULL OUTER JOIN**: Returns all records when there is a match in either table.";
  }

  return null;
}

// ─── Formatted Message Component ─────────────────────────────────────────────
function FormattedMessage({ text }) {
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="chatbot-formatted-msg">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const lines = part.slice(3, -3).trim().split("\n");
          let lang = "";
          let code = part.slice(3, -3);
          if (lines.length > 0 && lines[0].match(/^[a-z0-9_-]+$/i)) {
            lang = lines[0];
            code = lines.slice(1).join("\n");
          }
          return (
            <div key={index} className="chatbot-code-block">
              {lang && <div className="chatbot-code-header">{lang}</div>}
              <pre className="chatbot-code-body">
                <code>{code.trim()}</code>
              </pre>
            </div>
          );
        }

        return (
          <span key={index}>
            {part.split("\n").map((line, i) => {
              if (!line.trim()) return <br key={i} />;
              const boldTokens = line.split(/\*\*(.*?)\*\*/g);
              return (
                <div key={i} className="chatbot-line">
                  {boldTokens.map((token, j) =>
                    j % 2 === 1 ? <strong key={j}>{token}</strong> : token
                  )}
                </div>
              );
            })}
          </span>
        );
      })}
    </div>
  );
}

// ─── Main Chatbot Component ──────────────────────────────────────────────────
export default function Chatbot() {
  const { user, isAdmin } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: "bot",
      text: "👋 Welcome to **StudentHub StudyBot**!\n\nI can **suggest personalized learning plans**, **track your real-time course progress**, **display your 20-question exam results**, and **solve coding doubts using Google Gemini AI**!\n\nHow can I help you today? 🚀",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [unread, setUnread] = useState(0);

  // Gemini API Key management
  const [geminiKey, setGeminiKey] = useState(() => {
    return localStorage.getItem("gemini_api_key") || import.meta.env.VITE_GEMINI_API_KEY || "";
  });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [testingKey, setTestingKey] = useState(false);
  const [testResult, setTestResult] = useState(null); // { success: bool, message: string }

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setUnread(0);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [messages, isOpen]);

  // ─── Core Response Handlers ────────────────────────────────────────────────

  // 1. Suggest Learning Plans
  const handleLearningPlans = (domain) => {
    if (domain && LEARNING_PLANS[domain]) {
      const plan = LEARNING_PLANS[domain];
      let msg = `🗺️ **${plan.title}**\n*${plan.description}*\n\n`;
      plan.weeks.forEach(w => {
        msg += `📌 **${w.week}: ${w.topic}**\n   ↳ ${w.details}\n\n`;
      });
      msg += `💡 *Tip: Enroll in our matching free course and complete 100% lessons to take the certification exam!*`;
      return msg;
    }

    return `🗺️ **StudentHub Structured Learning Roadmaps:**\n\n` +
      `🐳 **1. DevOps & CI/CD Pipeline (8-Week Plan)**\n   Linux → Docker → Jenkins → Kubernetes CI/CD\n\n` +
      `☁️ **2. AWS Cloud Architect (6-Week Plan)**\n   IAM → VPC → EC2/ALB → S3 → Serverless Architecture\n\n` +
      `🐍 **3. Python Full-Stack & Automation (5-Week Plan)**\n   OOP → APIs → FastAPI → Databases & Cloud Deploy\n\n` +
      `📦 **4. Docker & Kubernetes Mastery (4-Week Intensive)**\n   Images → Compose → Pods → Cluster Deployments\n\n` +
      `*Type **"DevOps Plan"**, **"AWS Plan"**, or **"Python Plan"** to view any week-by-week roadmap!* 🚀`;
  };

  // 2. Track Student Course Progress
  const handleTrackProgress = async () => {
    if (!user) {
      return "🔒 **You are currently browsing as a guest!**\n\nPlease sign in to your student account at **/login** so I can retrieve your real-time course progress and completed lessons.";
    }

    try {
      const res = await api.get("/enrollments/");
      const enrollments = res.data || [];

      if (enrollments.length === 0) {
        return `📊 **Learning Progress for ${user.name}:**\n\nYou haven't enrolled in any courses yet!\n\n👉 Head over to **Courses** in the top navigation, pick any free course (AWS, DevOps, Python, Docker), and start learning!`;
      }

      let summary = `📊 **Live Course Progress for ${user.name}:**\n\n`;
      let totalCompleted = 0;

      enrollments.forEach((enr, i) => {
        const title = enr.course?.name || enr.course_name || `Course #${enr.course_id}`;
        const pct = enr.progress_percentage || 0;
        const progressBar = "█".repeat(Math.floor(pct / 10)) + "░".repeat(10 - Math.floor(pct / 10));

        if (pct >= 100) totalCompleted++;

        summary += `**${i + 1}. ${title}**\n`;
        summary += `   • Status: ${pct >= 100 ? "🎉 **100% Completed!**" : `⏳ **${pct}% in progress**`}\n`;
        summary += `   • Progress: \`[${progressBar}] ${pct}%\`\n`;

        if (pct >= 100) {
          summary += `   • 🏆 **Exam Ready**: 20-Question Certification Exam is UNLOCKED!\n\n`;
        } else {
          summary += `   • 🎯 Complete remaining lessons to unlock your official exam!\n\n`;
        }
      });

      summary += `📈 **Overall:** ${totalCompleted} of ${enrollments.length} courses completed 100%!\n`;
      if (isAdmin) {
        summary += `\n🛡️ *Admin Notice: You also have full platform oversight from your Admin Control Center.*`;
      }

      return summary;
    } catch (err) {
      console.error("Progress fetch error:", err);
      return "⚠️ Could not connect to the backend server to fetch your progress. Please ensure the backend is running on port 5000.";
    }
  };

  // 3. Give Exam Results (Answered & Correct scores)
  const handleExamResults = () => {
    const examResults = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("quiz_score_")) {
        const courseId = key.replace("quiz_score_", "");
        const score = parseInt(localStorage.getItem(key), 10);
        const passed = localStorage.getItem(`quiz_passed_${courseId}`) === "true";
        const date = localStorage.getItem(`quiz_date_${courseId}`) || "Recent";
        const courseName = localStorage.getItem(`quiz_course_name_${courseId}`) || `Course #${courseId}`;
        const answered = parseInt(localStorage.getItem(`quiz_answered_${courseId}`), 10) || 20;
        const total = parseInt(localStorage.getItem(`quiz_total_${courseId}`), 10) || 20;

        examResults.push({ courseId, courseName, score, answered, total, passed, date });
      }
    }

    if (examResults.length === 0) {
      return "📋 **No Exam Results Found Yet:**\n\nYou haven't taken any 20-Question Certification Exams yet!\n\n**How to take an exam:**\n1. Finish all lessons in a course (reach **100% progress**).\n2. The **20-Question Exam** will unlock on the course page.\n3. Answer 20 questions (10 seconds per question).\n4. Score strictly **above 15 (> 15)** out of 20 to earn your Official Certificate! 🏆";
    }

    let report = `🏆 **Official Certification Exam Performance Record:**\n\n`;

    examResults.forEach((res, idx) => {
      const accuracy = Math.round((res.score / res.total) * 100);
      const incorrect = res.total - res.score;
      const passBadge = res.passed ? "🟢 **PASSED (DISTINCTION)**" : "🔴 **NOT QUALIFIED**";

      report += `**${idx + 1}. ${res.courseName}**\n`;
      report += `   • Result: ${passBadge}\n`;
      report += `   • Questions Answered: **${res.answered}** / ${res.total}\n`;
      report += `   • ✅ Correct Answers: **${res.score}** / ${res.total} (${accuracy}% accuracy)\n`;
      report += `   • ❌ Incorrect / Timed-out: **${incorrect}** / ${res.total}\n`;
      report += `   • Required Passing Mark: **> 15 correct** (at least 16/20)\n`;
      report += `   • Date Taken: *${res.date}*\n`;

      if (res.passed) {
        report += `   • 🏅 **Certificate Status:** UNLOCKED! Available to print anytime!\n\n`;
      } else {
        report += `   • 🔄 **Retake:** You can review the lessons and retake the exam anytime!\n\n`;
      }
    });

    return report;
  };

  // 4. Send Message Controller (Routes query appropriately)
  const sendMessage = async (text) => {
    const msgText = (text || input).trim();
    if (!msgText) return;

    const userMsg = { id: Date.now(), from: "user", text: msgText, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const lower = msgText.toLowerCase();

    try {
      // ─── Query Type 1: Exam Results Check
      if (
        lower.includes("exam") ||
        lower.includes("quiz") ||
        lower.includes("test score") ||
        lower.includes("my score") ||
        lower.includes("how much question") ||
        lower.includes("correct") ||
        lower.includes("result")
      ) {
        await new Promise(r => setTimeout(r, 600));
        const reply = handleExamResults();
        setMessages(prev => [...prev, { id: Date.now() + 1, from: "bot", text: reply, time: new Date() }]);
        setIsTyping(false);
        return;
      }

      // ─── Query Type 2: Student Progress Check
      if (
        lower.includes("progress") ||
        lower.includes("completion") ||
        lower.includes("how much completed") ||
        lower.includes("my course") ||
        lower.includes("track") ||
        lower.includes("stats")
      ) {
        const reply = await handleTrackProgress();
        setMessages(prev => [...prev, { id: Date.now() + 1, from: "bot", text: reply, time: new Date() }]);
        setIsTyping(false);
        return;
      }

      // ─── Query Type 3: Learning Plans / Roadmaps
      if (
        lower.includes("plan") ||
        lower.includes("roadmap") ||
        lower.includes("study plan") ||
        lower.includes("how to start") ||
        lower.includes("suggest")
      ) {
        await new Promise(r => setTimeout(r, 600));
        let domain = null;
        if (lower.includes("devops")) domain = "devops";
        else if (lower.includes("aws") || lower.includes("cloud")) domain = "aws";
        else if (lower.includes("python")) domain = "python";
        else if (lower.includes("docker") || lower.includes("k8s") || lower.includes("kubernetes")) domain = "docker";

        const reply = handleLearningPlans(domain);
        setMessages(prev => [...prev, { id: Date.now() + 1, from: "bot", text: reply, time: new Date() }]);
        setIsTyping(false);
        return;
      }

      // ─── Query Type 4: Google Gemini AI for Technical Doubts (Direct Client Call)
      if (geminiKey.trim()) {
        try {
          const aiResponse = await callGeminiAI(msgText, geminiKey.trim());
          setMessages(prev => [
            ...prev,
            {
              id: Date.now() + 1,
              from: "bot",
              text: `✨ **StudyBot (Gemini AI Mentor):**\n\n${aiResponse}`,
              time: new Date()
            }
          ]);
          setIsTyping(false);
          return;
        } catch (geminiErr) {
          console.warn("Direct Gemini call failed, trying backend proxy:", geminiErr);
        }
      }

      // ─── Query Type 4b: Fallback to Backend Gemini API Route (/api/ai/doubt)
      try {
        const backendAiRes = await api.post("/ai/doubt", { doubt: msgText });
        if (backendAiRes?.data?.response) {
          setMessages(prev => [
            ...prev,
            {
              id: Date.now() + 1,
              from: "bot",
              text: `✨ **StudyBot (Gemini AI Mentor):**\n\n${backendAiRes.data.response}`,
              time: new Date()
            }
          ]);
          setIsTyping(false);
          return;
        }
      } catch (backendErr) {
        // Backend key not configured or failed, proceed to built-in solver
      }

      // ─── Query Type 5: Offline Technical Knowledge Base & Heuristic Solver
      const offlineDoubt = solveOfflineDoubt(msgText);
      if (offlineDoubt) {
        await new Promise(r => setTimeout(r, 600));
        const hint = geminiKey.trim()
          ? ""
          : `\n\n💡 *Tip: To ask custom coding doubts, connect your free Gemini API key via the ✨ AI Settings button above!*`;
        setMessages(prev => [
          ...prev,
          { id: Date.now() + 1, from: "bot", text: offlineDoubt + hint, time: new Date() }
        ]);
        setIsTyping(false);
        return;
      }

      // ─── Query Type 6: General Platform KB Match
      for (const item of KB) {
        if (item.patterns.some(p => lower.includes(p))) {
          await new Promise(r => setTimeout(r, 500));
          setMessages(prev => [
            ...prev,
            { id: Date.now() + 1, from: "bot", text: item.response, time: new Date() }
          ]);
          setIsTyping(false);
          return;
        }
      }

      // ─── Default Fallback with Quick Suggestions
      await new Promise(r => setTimeout(r, 500));
      const fallbackMsg =
        `🤔 I'm here to help you succeed! You can ask me:\n\n` +
        `• 🗺️ **"Suggest a plan for learning DevOps/AWS/Python"**\n` +
        `• 📊 **"Track my course progress"**\n` +
        `• 🏆 **"Show my exam results"**\n` +
        `• 💡 **Any technical doubt** (e.g. *Docker port mapping*, *Kubernetes pods*, *Python OOP*)\n\n` +
        (geminiKey.trim()
          ? `✨ *Google Gemini AI is connected and ready to explain complex questions!*`
          : `⚡ *Want live AI tutoring? Click the **✨ Gemini AI** button in the header to activate free Gemini Live!*`);

      setMessages(prev => [
        ...prev,
        { id: Date.now() + 1, from: "bot", text: fallbackMsg, time: new Date() }
      ]);
      setIsTyping(false);
    } catch (e) {
      console.error("Chat error:", e);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          from: "bot",
          text: "⚠️ Sorry, I encountered an issue processing that. Please try again!",
          time: new Date()
        }
      ]);
      setIsTyping(false);
    }

    if (!isOpen) setUnread(u => u + 1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Test and activate Gemini Key
  const handleTestAndSaveKey = async (e) => {
    e.preventDefault();
    const cleanKey = keyInput.trim();
    if (!cleanKey) {
      localStorage.removeItem("gemini_api_key");
      setGeminiKey("");
      setTestResult(null);
      setShowKeyModal(false);
      return;
    }

    setTestingKey(true);
    setTestResult(null);

    try {
      // Test key with a fast single-word ping
      await callGeminiAI("Say 'Ready' in one word", cleanKey);
      localStorage.setItem("gemini_api_key", cleanKey);
      setGeminiKey(cleanKey);
      setTestResult({ success: true, message: "✅ Connected! Gemini 1.5 Flash is verified and active!" });

      setTimeout(() => {
        setShowKeyModal(false);
        setTestResult(null);
      }, 1200);
    } catch (err) {
      console.error("Key verification failed:", err);
      // Even if ping fails due to network, let user save if they wish or show error
      setTestResult({
        success: false,
        message: err.message || "Failed to connect to Gemini API. Check your key."
      });
    } finally {
      setTestingKey(false);
    }
  };

  const formatTime = (d) =>
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const QUICK_REPLIES = [
    { label: "🗺️ Learning Plans", text: "Suggest plans for learning" },
    { label: "📊 My Progress", text: "Track my course progress" },
    { label: "🏆 Exam Results", text: "Give my exam result with correct and answered questions" },
    { label: "💡 Docker Doubt", text: "Explain docker port mapping with an example" }
  ];

  return (
    <>
      {/* Floating Chat Bubble */}
      <button
        className={`chatbot-bubble ${isOpen ? "chatbot-bubble-active" : ""}`}
        onClick={() => { setIsOpen(!isOpen); setIsMinimized(false); }}
        aria-label="Open StudyBot chat"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
        {!isOpen && unread > 0 && (
          <span className="chatbot-unread-badge">{unread}</span>
        )}
        {!isOpen && (
          <span className="chatbot-bubble-label">StudyBot AI</span>
        )}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className={`chatbot-panel ${isMinimized ? "chatbot-minimized" : ""}`}>
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar-wrap">
                <Bot size={18} color="#fff" />
                <span className="chatbot-online-dot"></span>
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span className="chatbot-header-name">StudyBot AI</span>
                  {geminiKey ? (
                    <span className="chatbot-ai-badge active" title="Gemini AI Connected">
                      ✨ Gemini Active
                    </span>
                  ) : (
                    <span className="chatbot-ai-badge" title="Built-in AI Tutor Active">
                      ⚡ AI Active
                    </span>
                  )}
                </div>
                <div className="chatbot-header-status">
                  {isTyping ? "Thinking & Generating..." : "Online · Ready to help"}
                </div>
              </div>
            </div>

            <div className="chatbot-header-actions">
              {/* Gemini Settings Button */}
              <button
                className={`chatbot-icon-btn ${geminiKey ? "ai-active" : ""}`}
                onClick={() => {
                  setKeyInput(geminiKey);
                  setTestResult(null);
                  setShowKeyModal(true);
                }}
                title="Gemini AI Key settings & status"
                aria-label="AI Settings"
              >
                <Sparkles size={16} />
              </button>

              <button
                className="chatbot-icon-btn"
                onClick={() => setIsMinimized(!isMinimized)}
                aria-label="Minimize"
              >
                <Minimize2 size={15} />
              </button>

              <button
                className="chatbot-icon-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Area */}
              <div className="chatbot-messages">
                {messages.map(msg => (
                  <div key={msg.id} className={`chatbot-msg-row ${msg.from === "user" ? "user-row" : "bot-row"}`}>
                    {msg.from === "bot" && (
                      <div className="chatbot-msg-avatar bot-avatar">
                        <Bot size={14} color="#fff" />
                      </div>
                    )}
                    <div className={`chatbot-bubble-msg ${msg.from === "user" ? "user-bubble" : "bot-bubble"}`}>
                      <FormattedMessage text={msg.text} />
                      <div className="chatbot-msg-time">{formatTime(msg.time)}</div>
                    </div>
                    {msg.from === "user" && (
                      <div className="chatbot-msg-avatar user-avatar">
                        <User size={14} color="#fff" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Typing Indicator */}
                {isTyping && (
                  <div className="chatbot-msg-row bot-row">
                    <div className="chatbot-msg-avatar bot-avatar">
                      <Bot size={14} color="#fff" />
                    </div>
                    <div className="bot-bubble chatbot-bubble-msg chatbot-typing-indicator">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Reply Chips */}
              <div className="chatbot-quick-replies">
                {QUICK_REPLIES.map((qr, i) => (
                  <button
                    key={i}
                    className="chatbot-quick-chip"
                    onClick={() => sendMessage(qr.text)}
                  >
                    {qr.label}
                  </button>
                ))}
              </div>

              {/* Input Bar */}
              <div className="chatbot-input-bar">
                <input
                  ref={inputRef}
                  type="text"
                  className="chatbot-input"
                  placeholder="Ask doubts, request plans, check progress..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={400}
                />
                <button
                  className={`chatbot-send-btn ${input.trim() ? "active" : ""}`}
                  onClick={() => sendMessage()}
                  disabled={!input.trim()}
                  aria-label="Send"
                >
                  <Send size={16} />
                </button>
              </div>

              {/* Footer */}
              <div className="chatbot-footer">
                <GraduationCap size={12} /> StudentHub AI Mentor · Plans · Progress · Exam Scores
              </div>
            </>
          )}

          {/* Gemini AI Key Modal */}
          {showKeyModal && (
            <div className="chatbot-modal-overlay" onClick={() => setShowKeyModal(false)}>
              <div className="chatbot-modal-card" onClick={e => e.stopPropagation()}>
                <div className="chatbot-modal-header">
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Sparkles size={18} color="#7c6ef7" />
                    <h4 style={{ color: "#fff", margin: 0, fontSize: "15px", fontWeight: "800" }}>
                      Gemini AI Integration
                    </h4>
                  </div>
                  <button
                    onClick={() => setShowKeyModal(false)}
                    style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer" }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <p style={{ color: "#94a3b8", fontSize: "12.5px", lineHeight: "1.5", margin: "10px 0 12px" }}>
                  Google Gemini powers instant code debugging, conceptual doubt solving, and personalized learning roadmaps.
                </p>

                {/* 3 Step Instruction Guide */}
                <div style={{
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: "10px",
                  padding: "10px 12px",
                  marginBottom: "14px",
                  fontSize: "11.5px",
                  color: "#cbd5e1"
                }}>
                  <div style={{ fontWeight: "700", color: "#a5b4fc", marginBottom: "4px" }}>Quick Setup (30 Seconds, 100% Free):</div>
                  <div>1. Click <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: "#38bdf8", textDecoration: "underline" }}>Google AI Studio</a> (Free, no credit card)</div>
                  <div>2. Click <strong>"Create API key"</strong> &amp; copy it</div>
                  <div>3. Paste into the field below and click <strong>"Save &amp; Activate"</strong>!</div>
                </div>

                <form onSubmit={handleTestAndSaveKey}>
                  <div style={{ marginBottom: "12px" }}>
                    <label style={{ display: "block", color: "#cbd5e1", fontSize: "11.5px", fontWeight: "700", marginBottom: "6px" }}>
                      GOOGLE GEMINI API KEY
                    </label>
                    <input
                      type="password"
                      placeholder="Paste key here: AIzaSy..."
                      value={keyInput}
                      onChange={e => {
                        setKeyInput(e.target.value);
                        setTestResult(null);
                      }}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        background: "rgba(255, 255, 255, 0.06)",
                        border: testResult?.success ? "1px solid #22c55e" : testResult?.success === false ? "1px solid #ef4444" : "1px solid rgba(255, 255, 255, 0.15)",
                        borderRadius: "8px",
                        color: "#fff",
                        fontSize: "13px",
                        outline: "none"
                      }}
                    />
                  </div>

                  {testResult && (
                    <div style={{
                      padding: "8px 10px",
                      borderRadius: "6px",
                      fontSize: "11.5px",
                      marginBottom: "12px",
                      background: testResult.success ? "rgba(34, 197, 94, 0.15)" : "rgba(239, 68, 68, 0.15)",
                      color: testResult.success ? "#4ade80" : "#fca5a5",
                      border: testResult.success ? "1px solid rgba(34, 197, 94, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)"
                    }}>
                      {testResult.message}
                    </div>
                  )}

                  <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
                    <button
                      type="submit"
                      disabled={testingKey}
                      className="primary-btn"
                      style={{ flex: 1, padding: "10px 14px", fontSize: "12.5px", justifyContent: "center" }}
                    >
                      {testingKey ? "Verifying..." : "Save & Activate"}
                    </button>
                    {geminiKey && (
                      <button
                        type="button"
                        onClick={() => {
                          localStorage.removeItem("gemini_api_key");
                          setGeminiKey("");
                          setKeyInput("");
                          setTestResult(null);
                          setShowKeyModal(false);
                        }}
                        className="secondary-btn"
                        style={{ padding: "10px 12px", fontSize: "12.5px", color: "#f87171" }}
                      >
                        Disconnect
                      </button>
                    )}
                  </div>

                  {/* 1-Click Built-in AI fallback button */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowKeyModal(false);
                    }}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      background: "transparent",
                      border: "1px dashed rgba(255, 255, 255, 0.15)",
                      borderRadius: "8px",
                      color: "#94a3b8",
                      fontSize: "11.5px",
                      cursor: "pointer"
                    }}
                  >
                    ⚡ Continue with Built-in AI Tutor (No Key Needed)
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
