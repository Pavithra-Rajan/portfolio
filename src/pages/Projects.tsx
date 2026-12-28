import { Layout } from "@/components/Layout";

interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  outcome: string;
  link?: string;
}

// Append new projects to the end of this array with the next sequential id.
// The render reverses the list so the most recently added entry appears first.
const projects: Project[] = [
  {
    id: "1",
    title: "Expense Tracker App",
    description: "A web application to track personal expenses with features like adding, editing, deleting expenses, and visualizing spending patterns. Conducted stress testing with JMeter.",
    techStack: ["HTML", "CSS", "JavaScript", "JMeter"],
    outcome: "NITC Web Design and Programming Course Project, S8 2023",
    link: "https://github.com/Pavithra-Rajan/Expense-Tracker-App"
  },
  {
    id: "2",
    title: "Cache Performance Evaluation and Parallelism Analysis",
    description: "Analyzed cache performance by comparing hit time, miss rate, and AMAT while varying L1 and L2 cache sizes.",
    techStack: ["Python", "gem5 simulator", "C", "CUDA"],
    outcome: "NITC Computer Architecture Course Project, S8 2023",
    link: "https://github.com/Pavithra-Rajan/Computer-Architecture"
  },
  {
    id: "3",
    title: "Intelligent Photo Album Organizer",
    description: "A photo album organizer that categorizes and tags images using AWS Rekognition and stores it into S3 with metadata on OpenSearch",
    techStack: ["AWS OpenSearch", "Rekognition", "CloudFormation", "AWS Lex", "Lambda", "S3"],
    outcome: "NYU Cloud Computing Course Assignment 3, Fall 2025",
    link: "https://github.com/Pavithra-Rajan/CS-GY-9223-Cloud-Assg3-Album"
  },
  {
    id: "4",
    title: "Dining Concierge Chatbot",
    description: "A web-based interactive dining concierge chatbot using Amazon Lex powered with Yelp API integration",
    techStack: ["AWS Lex", "Lambda", "SQS", "SES", "DynamoDB", "API Gateway", "AWS OpenSearch"],
    outcome: "NYU Cloud Computing Course Assignment 1, Fall 2025",
    link: "https://github.com/Pavithra-Rajan/Dining-Concierge-Chatbot"
  },
  {
    id: "5",
    title: "Consumer Buying Behavior Prediction",
    description: "A web application that predicts consumer buying behavior using machine learning algorithms",
    techStack: ["Python", "EDA", "XGB", "FastAPI", "ReactJS"],
    outcome: "Developed for NITCkathon 2023, First Runner Up",
    link: "https://github.com/LearningRate-0"
  },
  {
    id: "6",
    title: "swimiNIT",
    description: "A mobile app to manage NITC\'s swimming pool users and employees following SDLC principles and Agile methodology",
    techStack: ["Flutter", "Firebase", "SDLC"],
    outcome: "NITC Software Engineering Laboratory Course Project, S7 2022",
    link: "https://github.com/Pavithra-Rajan/swimiNIT"
  },
  {
    id: "7",
    title: "AWS EKS Deployment Pipeline",
    description: "A persistent To-Do application deployed on AWS EKS with CI/CD pipeline and monitoring",
    techStack: ["EKS", "Docker", "Prometheus"],
    outcome: "NYU Cloud Computing Course Assignment 2, Fall 2025",
    link: "https://github.com/Pavithra-Rajan/EKS-Deployment"
  },
  {
    id: "8",
    title: "VSAT link encryption PoC",
    description: "A PoC to indicate the relevance of E2E and Digital signatures in VSAT links to ensure confidentiality and integrity of data",
    techStack: ["virsh", "networking", "FastAPI", "mitmproxy"],
    outcome: "NYU Information Security and Privacy Course Project, Fall 2025",
    link: "https://github.com/Pavithra-Rajan/CS-GY-G6813-VSAT-Link-Encryption"
  },
  {
    id: "9",
    title: "VulCAN: Vulnerability Code Analyser",
    description: "A scalable code vulnerability analyser for GitHub repositories hosted on AWS",
    techStack: ["JavaScript", "AWS Fargate", "SQS", "SES", "S3", "RDS", "Flask", "Semgrep"],
    outcome: "NYU Cloud Computing Course Project, Fall 2025",
    link: "https://github.com/NYU-Cloud/Vulnerability-Detector"
  },
  {
    id: "10",
    title: "Zone",
    description: "An Agentic event scheduler powered by Gemini and Google Cal API to plan your day effectively with time blockings",
    techStack: ["React", "FastAPI", "Gemini API", "Google Calendar API"],
    outcome: "Developed for ODSC 2025 Hackathon, NYC",
    link: "https://github.com/Pavithra-Rajan/zone"
  },
  {
    id: "11",
    title: "Weekwise",
    description: "An AI assistant powered by Claude API to derive insights from the syllabus and generate a weekwise plan for the semester with important deadlines and events highlighted.",
    techStack: ["React", "FastAPI", "Claude API", "Google Calendar API"],
    outcome: "Developed for EmpireHacks 2025, Cornell Tech, NYC",
    link: "https://github.com/Pavithra-Rajan/weekwise"
  },
  {
    id: "12",
    title: "Align",
    description: "An AI powered job search platform by leveraging high-performance vector search and reasoning with Claude to connect candidates with the most relevant roles based on their resumes.",
    techStack: ["React", "AWS Lambda", "AWS Bedrock", "Python", "AOSS"],
    outcome: "Developed for a take-home assessment",
    link: "https://github.com/Pavithra-Rajan/align"
  },
  {
    id: "13",
    title: "snickr",
    description: "A Slack-style team-collaboration app built end-to-end on PostgreSQL with workspaces, channels, access-controlled search, and live typing indicators.",
    techStack: ["PostgreSQL", "React", "FastAPI"],
    outcome: "Final project for CS-GY 6083 Principles of Database Systems, NYU, Spring 2026",
    link: "https://github.com/Pavithra-Rajan/snickr"
  },
  {
    id: "14",
    title: "svg-lm-scaling",
    description: "A study of scaling laws for decoder-only Transformer LMs trained on Scalable Vector Graphics, fitting curves under SP and mup across five GPT-style architectures from 853K to 85.3M parameters.",
    techStack: ["PyTorch", "Transformers", "BPE", "mup"],
    outcome: "Research project for CS-GY 6923 Machine Learning, NYU, Spring 2026",
    link: "https://github.com/Pavithra-Rajan/svg-lm-scaling"
  },
  {
    id: "15",
    title: "Tunnel Vision",
    description: "An NYC subway activity visualiser that aggregates live train status by borough and correlates it with historical weather and ridership. Per-borough Prophet models predict next-hour ridership on live weather.",
    techStack: ["FastAPI", "React", "Apache Spark", "Apache Kafka"],
    outcome: "NYU Big Data Course Project, Spring 2026",
    link: "https://github.com/CS-GY-6513-Project/Tunnel-Vision"
  },
  {
    id: "16",
    title: "brokenbox",
    description: "A command-line tool for practising Linux troubleshooting on your own machine. It boots a disposable VM, quietly breaks something inside it, and checks your fix once you've SSHed in and solved it.",
    techStack: ["Python", "Bash", "KVM", "libvirt", "cloud-init"],
    outcome: "Open-source side project, Fall 2026",
    link: "https://github.com/Pavithra-Rajan/brokenbox"
  },
  {
    id: "17",
    title: "Inverted Indexer",
    description: "A search engine built from scratch over the 8.8M passages of MS MARCO. It builds a block-compressed inverted index with an external merge, then serves BM25-ranked results with snippets from the command line or a browser.",
    techStack: ["C++", "Python", "BM25", "Varbyte compression"],
    outcome: "NYU Web Search Engines Course Project, Fall 2026",
    link: "https://github.com/Pavithra-Rajan/Inverted-Indexer"
  },
  {
    // Repo isn't public yet; add `link` once it is
    id: "18",
    title: "Index Tiering",
    description: "A small BM25 search engine that compares query processing over a full inverted index against a tiered one, on the MS MARCO passage ranking collections of up to 138M passages.",
    techStack: ["Python", "NumPy", "BM25", "MS MARCO"],
    outcome: "NYU Web Search Engines Course Project, Fall 2026",
  },
];

export default function Projects() {
  return (
    <Layout>
      <div className="max-w-4xl">
        <header className="mb-12 opacity-0 animate-fade-in-up" style={{ animationFillMode: 'forwards' }}>
          <p className="text-sm text-muted-foreground font-mono tracking-wider uppercase mb-4">
            // Projects & Coursework
          </p>
          <h1 className="text-2xl md:text-3xl font-mono font-medium mb-4">
            Things I've built
          </h1>
          <p className="text-muted-foreground max-w-xl">
            A selection of projects that represent my approach to problem-solving: 
            thoughtful and well-engineered.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...projects].reverse().map((project, index) => (
            <article
              key={project.id}
              className="group p-6 border border-border bg-card hover:bg-accent/50 transition-colors opacity-0 animate-fade-in-up"
              style={{ animationFillMode: 'forwards', animationDelay: `${(index + 1) * 75}ms` }}
            >
              <h3 className="font-mono font-medium text-lg mb-3">
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  {project.title}
                </a>
              ) : (
                project.title
              )}
            </h3>
              
              <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                {project.description}
              </p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono px-2 py-1 bg-muted text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              
              <div className="pt-4 border-t border-border">
                <p className="text-xs font-mono text-muted-foreground">
                  <span className="text-foreground"></span> {project.outcome}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Layout>
  );
}
