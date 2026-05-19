import { AssessmentResult, OSSProject } from "../types";

export const mockProjects: OSSProject[] = [
  {
    id: "react",
    name: "React",
    repository: "https://github.com/facebook/react",
    description: "A declarative, efficient, and flexible JavaScript library for building user interfaces",
    language: "JavaScript",
    stars: 220000,
    forks: 45000
  },
  {
    id: "vue",
    name: "Vue.js",
    repository: "https://github.com/vuejs/vue",
    description: "Progressive JavaScript Framework",
    language: "JavaScript",
    stars: 207000,
    forks: 33000
  },
  {
    id: "angular",
    name: "Angular",
    repository: "https://github.com/angular/angular",
    description: "One framework. Mobile & desktop.",
    language: "TypeScript",
    stars: 95000,
    forks: 25000
  }
];

export const mockResults: AssessmentResult[] = [
  // React - OpenBRR
  {
    projectId: "react",
    modelId: "openbrr",
    overallScore: 87.5,
    timestamp: new Date("2025-10-20"),
    categoryScores: [
      {
        categoryId: "functionality",
        categoryName: "Functionality",
        score: 92,
        weightedScore: 23
      },
      {
        categoryId: "usability",
        categoryName: "Usability",
        score: 88,
        weightedScore: 17.6
      },
      {
        categoryId: "community",
        categoryName: "Community",
        score: 95,
        weightedScore: 19
      },
      {
        categoryId: "security",
        categoryName: "Security",
        score: 82,
        weightedScore: 28.7
      }
    ],
    metricValues: [
      { metricId: "feature_completeness", metricName: "Feature Completeness", categoryId: "functionality", value: 95, normalizedValue: 0.95, weight: 0.4 },
      { metricId: "standards_compliance", metricName: "Standards Compliance", categoryId: "functionality", value: 90, normalizedValue: 0.90, weight: 0.3 },
      { metricId: "integration_capability", metricName: "Integration Capability", categoryId: "functionality", value: 91, normalizedValue: 0.91, weight: 0.3 },
      { metricId: "documentation_quality", metricName: "Documentation Quality", categoryId: "usability", value: 92, normalizedValue: 0.92, weight: 0.4 },
      { metricId: "learning_curve", metricName: "Learning Curve", categoryId: "usability", value: 85, normalizedValue: 0.85, weight: 0.3 },
      { metricId: "ui_quality", metricName: "UI Quality", categoryId: "usability", value: 86, normalizedValue: 0.86, weight: 0.3 },
      { metricId: "community_size", metricName: "Community Size", categoryId: "community", value: 98, normalizedValue: 0.98, weight: 0.35 },
      { metricId: "activity_level", metricName: "Activity Level", categoryId: "community", value: 96, normalizedValue: 0.96, weight: 0.35 },
      { metricId: "response_time", metricName: "Response Time", categoryId: "community", value: 90, normalizedValue: 0.90, weight: 0.3 },
      { metricId: "vulnerability_count", metricName: "Known Vulnerabilities", categoryId: "security", value: 85, normalizedValue: 0.85, weight: 0.4 },
      { metricId: "security_updates", metricName: "Security Updates", categoryId: "security", value: 88, normalizedValue: 0.88, weight: 0.3 },
      { metricId: "code_analysis", metricName: "Static Code Analysis", categoryId: "security", value: 75, normalizedValue: 0.75, weight: 0.3 }
    ]
  },
  // Vue - OpenBRR
  {
    projectId: "vue",
    modelId: "openbrr",
    overallScore: 85.2,
    timestamp: new Date("2025-10-20"),
    categoryScores: [
      {
        categoryId: "functionality",
        categoryName: "Functionality",
        score: 88,
        weightedScore: 22
      },
      {
        categoryId: "usability",
        categoryName: "Usability",
        score: 93,
        weightedScore: 18.6
      },
      {
        categoryId: "community",
        categoryName: "Community",
        score: 87,
        weightedScore: 17.4
      },
      {
        categoryId: "security",
        categoryName: "Security",
        score: 79,
        weightedScore: 27.65
      }
    ],
    metricValues: [
      { metricId: "feature_completeness", metricName: "Feature Completeness", categoryId: "functionality", value: 90, normalizedValue: 0.90, weight: 0.4 },
      { metricId: "standards_compliance", metricName: "Standards Compliance", categoryId: "functionality", value: 87, normalizedValue: 0.87, weight: 0.3 },
      { metricId: "integration_capability", metricName: "Integration Capability", categoryId: "functionality", value: 87, normalizedValue: 0.87, weight: 0.3 },
      { metricId: "documentation_quality", metricName: "Documentation Quality", categoryId: "usability", value: 96, normalizedValue: 0.96, weight: 0.4 },
      { metricId: "learning_curve", metricName: "Learning Curve", categoryId: "usability", value: 92, normalizedValue: 0.92, weight: 0.3 },
      { metricId: "ui_quality", metricName: "UI Quality", categoryId: "usability", value: 90, normalizedValue: 0.90, weight: 0.3 },
      { metricId: "community_size", metricName: "Community Size", categoryId: "community", value: 92, normalizedValue: 0.92, weight: 0.35 },
      { metricId: "activity_level", metricName: "Activity Level", categoryId: "community", value: 88, normalizedValue: 0.88, weight: 0.35 },
      { metricId: "response_time", metricName: "Response Time", categoryId: "community", value: 82, normalizedValue: 0.82, weight: 0.3 },
      { metricId: "vulnerability_count", metricName: "Known Vulnerabilities", categoryId: "security", value: 82, normalizedValue: 0.82, weight: 0.4 },
      { metricId: "security_updates", metricName: "Security Updates", categoryId: "security", value: 85, normalizedValue: 0.85, weight: 0.3 },
      { metricId: "code_analysis", metricName: "Static Code Analysis", categoryId: "security", value: 72, normalizedValue: 0.72, weight: 0.3 }
    ]
  },
  // Angular - OpenBRR
  {
    projectId: "angular",
    modelId: "openbrr",
    overallScore: 83.8,
    timestamp: new Date("2025-10-20"),
    categoryScores: [
      {
        categoryId: "functionality",
        categoryName: "Functionality",
        score: 90,
        weightedScore: 22.5
      },
      {
        categoryId: "usability",
        categoryName: "Usability",
        score: 82,
        weightedScore: 16.4
      },
      {
        categoryId: "community",
        categoryName: "Community",
        score: 85,
        weightedScore: 17
      },
      {
        categoryId: "security",
        categoryName: "Security",
        score: 81,
        weightedScore: 28.35
      }
    ],
    metricValues: [
      { metricId: "feature_completeness", metricName: "Feature Completeness", categoryId: "functionality", value: 93, normalizedValue: 0.93, weight: 0.4 },
      { metricId: "standards_compliance", metricName: "Standards Compliance", categoryId: "functionality", value: 88, normalizedValue: 0.88, weight: 0.3 },
      { metricId: "integration_capability", metricName: "Integration Capability", categoryId: "functionality", value: 89, normalizedValue: 0.89, weight: 0.3 },
      { metricId: "documentation_quality", metricName: "Documentation Quality", categoryId: "usability", value: 90, normalizedValue: 0.90, weight: 0.4 },
      { metricId: "learning_curve", metricName: "Learning Curve", categoryId: "usability", value: 72, normalizedValue: 0.72, weight: 0.3 },
      { metricId: "ui_quality", metricName: "UI Quality", categoryId: "usability", value: 80, normalizedValue: 0.80, weight: 0.3 },
      { metricId: "community_size", metricName: "Community Size", categoryId: "community", value: 88, normalizedValue: 0.88, weight: 0.35 },
      { metricId: "activity_level", metricName: "Activity Level", categoryId: "community", value: 90, normalizedValue: 0.90, weight: 0.35 },
      { metricId: "response_time", metricName: "Response Time", categoryId: "community", value: 78, normalizedValue: 0.78, weight: 0.3 },
      { metricId: "vulnerability_count", metricName: "Known Vulnerabilities", categoryId: "security", value: 84, normalizedValue: 0.84, weight: 0.4 },
      { metricId: "security_updates", metricName: "Security Updates", categoryId: "security", value: 86, normalizedValue: 0.86, weight: 0.3 },
      { metricId: "code_analysis", metricName: "Static Code Analysis", categoryId: "security", value: 74, normalizedValue: 0.74, weight: 0.3 }
    ]
  }
];
