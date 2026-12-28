/** How the papers are drawn: a "pile" on the table, or the accordion file "fan" */
export const paperDisplay: "pile" | "fan" = "pile";

export interface Paper {
  title: string;
  /** Short handwritten note for the sticky on the page, e.g. the class it was read for */
  note: string;
}

export interface PaperSection {
  id: string;
  label: string;
  tab: string;
  course: string;
  /** Tailwind bg class for the divider cardstock */
  color: string;
  papers: Paper[];
}

export const paperSections: PaperSection[] = [
  {
    id: "resp-ai",
    label: "Responsible AI and Law",
    tab: "AI & Law",
    course: "NYU: Fall 2026",
    color: "bg-spine-5",
    papers: [
      { title: "Toward Operationalizing Pipeline-aware ML Fairness", note: "Sep 8, 2026" },
      { title: "On the Opportunities and Risks of Foundation Models", note: "Sep 15, 2026" },
      { title: "Taxonomy of Risks posed by Language Models", note: "Sep 15, 2026" },
      { title: "Distinguishing Task-Specific and General-Purpose AI in Regulation", note: "Sep 15, 2026" },
      { title: "Algorithmic Arbitrariness in Content Moderation", note: "Sep 22, 2026" },
      { title: "Manipulating Large Language Models to Increase Product Visibility", note: "Sep 22, 2026" },
      { title: "Quantifying Social Biases Using Templates is Unreliable", note: "Sep 22, 2026" },
      { title: "Direct Preference Optimization: Your Language Model is Secretly a Reward Model", note: "Oct 6, 2026" },
      { title: "Generative Monoculture in Large Language Models", note: "Oct 6, 2026" },
      { title: "Position: A Roadmap to Pluralistic Alignment", note: "Oct 6, 2026" },
      { title: "Whose Opinions Do Language Models Reflect?", note: "Oct 6, 2026" },
      { title: "Fairness in Machine Learning: A Survey", note: "Oct 13, 2026" },
      { title: "Race-Aware Algorithms: Fairness, Nondiscrimination and Affirmative Action", note: "Oct 13, 2026" },
      { title: "Algorithmic Discrimination under the AI Act and the GDPR", note: "Oct 27, 2026" },
      { title: "Algorithmic UDAP", note: "Oct 27, 2026" },
      { title: "Unfair Artificial Intelligence: How FTC Intervention Can Overcome the Limitations of Discrimination Law", note: "Oct 27, 2026" },
      { title: "Improving Fairness in Machine Learning Systems: What Do Industry Practitioners Need?", note: "Nov 3, 2026" },
      { title: "Using First Name Information to Improve Race and Ethnicity Classification", note: "Nov 3, 2026" },
      { title: "Estimating Racial Disparities When Race is Not Observed", note: "Nov 3, 2026" },
      { title: "Operationalizing the Search for Less Discriminatory Alternatives in Fair Lending", note: "Nov 3, 2026" },
      { title: "The Privacy-Bias Tradeoff: Data Minimization and Racial Disparity Assessments in U.S. Government", note: "Nov 3, 2026" },
      { title: "A User Study on AI Labels as a Safeguard Against Image-Based Misinformation", note: "Dec 1, 2026" },
      { title: "Extracting Memorized Pieces of (Copyrighted) Books from Open-Weight Language Models", note: "Dec 1, 2026" },
      { title: "Reducing Risks Posed by Synthetic Content", note: "Dec 1, 2026" },
    ],
  },
  {
    id: "cloud",
    label: "Distributed Systems",
    tab: "Dist Sys",
    course: "NYU: Fall 2025",
    color: "bg-spine-4",
    papers: [
      { title: "The Google File System", note: "Sep 11, 2025" },
      { title: "MapReduce: Simplified Data Processing on Large Clusters", note: "Nov 20, 2025" },
      { title: "Dynamo: Amazon's Highly Available Key-value Store", note: "Oct 11, 2025" },
      { title: "Kafka: A Distributed Messaging System for Log Processing", note: "Nov 14, 2025" },
      { title: "Resilient Distributed Datasets: A Fault-Tolerant Abstraction for In-Memory Cluster Computing", note: "Dec 5, 2025" },
      { title: "Dremel: Interactive Analysis of Web-Scale Datasets", note: "Sep 19, 2025" },
      { title: "An Inside Look at Google BigQuery", note: "Sep 25, 2025" },
      { title: "Large-scale Cluster Management at Google with Borg", note: "Oct 2, 2025" },
      { title: "Spanner: Google's Globally-Distributed Database", note: "Nov 8, 2025" },
    ],
  },
];
