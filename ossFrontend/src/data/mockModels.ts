import { QualityModel } from "../types";

export const mockModels: QualityModel[] = [
  {
    // Database schema fields
    quality_model_id: "openbrr",
    model_name: "OpenBRR",
    description: "Business Readiness Rating for Open Source. A framework for assessing open source software based on business requirements.",
    version: "1.0",
    author_id: 1,
    creation_date: new Date("2024-01-15"),
    last_modified_date: new Date("2024-01-15"),
    is_public: true,
    status: "published",
    
    // UI alias fields
    id: "openbrr",
    name: "OpenBRR",
    totalMeasures: 12,
    featured: true,
    characteristics: [
      {
        // Database fields
        characteristic_id: "functionality",
        parent_model_id: "openbrr",
        name: "Functionality",
        description: "Measures the functional completeness and correctness of the software",
        weight: 0.25,
        
        // UI alias
        id: "functionality",
        measures: [
          {
            id: "feature_completeness",
            name: "Feature Completeness",
            description: "Degree to which required features are implemented",
            weight: 0.4,
            unit: "%"
          },
          {
            id: "standards_compliance",
            name: "Standards Compliance",
            description: "Adherence to industry standards",
            weight: 0.3,
            unit: "%"
          },
          {
            id: "integration_capability",
            name: "Integration Capability",
            description: "Ease of integration with other systems",
            weight: 0.3,
            unit: "score"
          }
        ]
      },
      {
        id: "usability",
        name: "Usability",
        description: "Measures how easy the software is to use and learn",
        weight: 0.2,
        measures: [
          {
            id: "documentation_quality",
            name: "Documentation Quality",
            description: "Quality and completeness of documentation",
            weight: 0.4,
            unit: "score"
          },
          {
            id: "learning_curve",
            name: "Learning Curve",
            description: "Time and effort required to learn the software",
            weight: 0.3,
            unit: "score"
          },
          {
            id: "ui_quality",
            name: "UI Quality",
            description: "Quality of user interface if applicable",
            weight: 0.3,
            unit: "score"
          }
        ]
      },
      {
        id: "community",
        name: "Community",
        description: "Measures the strength and activity of the community",
        weight: 0.2,
        measures: [
          {
            id: "community_size",
            name: "Community Size",
            description: "Number of active contributors and users",
            weight: 0.35,
            unit: "count"
          },
          {
            id: "activity_level",
            name: "Activity Level",
            description: "Frequency of commits and releases",
            weight: 0.35,
            unit: "score"
          },
          {
            id: "response_time",
            name: "Response Time",
            description: "Average time to respond to issues",
            weight: 0.3,
            unit: "hours"
          }
        ]
      },
      {
        id: "security",
        name: "Security",
        description: "Measures security aspects of the software",
        weight: 0.35,
        measures: [
          {
            id: "vulnerability_count",
            name: "Known Vulnerabilities",
            description: "Number of known security vulnerabilities",
            weight: 0.4,
            unit: "count"
          },
          {
            id: "security_updates",
            name: "Security Updates",
            description: "Frequency of security patches",
            weight: 0.3,
            unit: "score"
          },
          {
            id: "code_analysis",
            name: "Static Code Analysis",
            description: "Results from security code analysis",
            weight: 0.3,
            unit: "score"
          }
        ]
      }
    ]
  },
  {
    // Database schema fields
    quality_model_id: "sqo-oss",
    model_name: "SQO-OSS",
    description: "Software Quality Observatory for Open Source Software. Evaluates quality through automated analysis.",
    version: "2.1",
    author_id: 1,
    creation_date: new Date("2024-01-10"),
    last_modified_date: new Date("2024-01-10"),
    is_public: true,
    status: "published",
    
    // UI alias fields
    id: "sqo-oss",
    name: "SQO-OSS",
    totalMeasures: 15,
    featured: true,
    characteristics: [
      {
        // Database fields
        characteristic_id: "code_quality",
        parent_model_id: "sqo-oss",
        name: "Code Quality",
        description: "Analyzes the quality of the source code",
        weight: 0.3,
        
        // UI alias
        id: "code_quality",
        measures: [
          {
            id: "code_complexity",
            name: "Code Complexity",
            description: "Cyclomatic complexity of the codebase",
            weight: 0.25,
            unit: "score"
          },
          {
            id: "code_duplication",
            name: "Code Duplication",
            description: "Percentage of duplicated code",
            weight: 0.25,
            unit: "%"
          },
          {
            id: "coding_standards",
            name: "Coding Standards",
            description: "Adherence to coding standards",
            weight: 0.25,
            unit: "score"
          },
          {
            id: "test_coverage",
            name: "Test Coverage",
            description: "Percentage of code covered by tests",
            weight: 0.25,
            unit: "%"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "maintainability",
        parent_model_id: "sqo-oss",
        name: "Maintainability",
        description: "Measures how easy it is to maintain the software",
        weight: 0.25,
        
        // UI alias
        id: "maintainability",
        measures: [
          {
            id: "modularity",
            name: "Modularity",
            description: "Degree of modular design",
            weight: 0.3,
            unit: "score"
          },
          {
            id: "documentation_coverage",
            name: "Documentation Coverage",
            description: "Percentage of code with documentation",
            weight: 0.35,
            unit: "%"
          },
          {
            id: "dependency_management",
            name: "Dependency Management",
            description: "Quality of dependency management",
            weight: 0.35,
            unit: "score"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "activity",
        parent_model_id: "sqo-oss",
        name: "Activity",
        description: "Measures project activity and evolution",
        weight: 0.2,
        
        // UI alias
        id: "activity",
        measures: [
          {
            id: "commit_frequency",
            name: "Commit Frequency",
            description: "Number of commits per month",
            weight: 0.35,
            unit: "count"
          },
          {
            id: "contributor_count",
            name: "Active Contributors",
            description: "Number of active contributors",
            weight: 0.35,
            unit: "count"
          },
          {
            id: "release_frequency",
            name: "Release Frequency",
            description: "Number of releases per year",
            weight: 0.3,
            unit: "count"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "reliability",
        parent_model_id: "sqo-oss",
        name: "Reliability",
        description: "Measures software reliability and stability",
        weight: 0.25,
        
        // UI alias
        id: "reliability",
        measures: [
          {
            id: "bug_density",
            name: "Bug Density",
            description: "Number of bugs per 1000 lines of code",
            weight: 0.3,
            unit: "count"
          },
          {
            id: "issue_resolution",
            name: "Issue Resolution Time",
            description: "Average time to resolve issues",
            weight: 0.35,
            unit: "days"
          },
          {
            id: "build_success",
            name: "Build Success Rate",
            description: "Percentage of successful builds",
            weight: 0.35,
            unit: "%"
          }
        ]
      }
    ]
  },
  {
    // Database schema fields
    quality_model_id: "qsos",
    model_name: "QSOS",
    description: "Qualification and Selection of Open Source Software. A method to qualify and select open source software.",
    version: "2.0",
    author_id: 1,
    creation_date: new Date("2024-01-05"),
    last_modified_date: new Date("2024-01-05"),
    is_public: true,
    status: "published",
    
    // UI alias fields
    id: "qsos",
    name: "QSOS",
    totalMeasures: 10,
    featured: true,
    characteristics: [
      {
        // Database fields
        characteristic_id: "maturity",
        parent_model_id: "qsos",
        name: "Maturity",
        description: "Evaluates the maturity of the project",
        weight: 0.3,
        
        // UI alias
        id: "maturity",
        measures: [
          {
            id: "project_age",
            name: "Project Age",
            description: "Years since project inception",
            weight: 0.3,
            unit: "years"
          },
          {
            id: "version_stability",
            name: "Version Stability",
            description: "Stability of version releases",
            weight: 0.35,
            unit: "score"
          },
          {
            id: "production_usage",
            name: "Production Usage",
            description: "Number of known production deployments",
            weight: 0.35,
            unit: "count"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "adoption",
        parent_model_id: "qsos",
        name: "Adoption",
        description: "Measures how widely the software is adopted",
        weight: 0.25,
        
        // UI alias
        id: "adoption",
        measures: [
          {
            id: "market_share",
            name: "Market Share",
            description: "Estimated market share in category",
            weight: 0.4,
            unit: "%"
          },
          {
            id: "user_base",
            name: "User Base",
            description: "Estimated number of users",
            weight: 0.3,
            unit: "count"
          },
          {
            id: "ecosystem",
            name: "Ecosystem",
            description: "Size of tools and plugins ecosystem",
            weight: 0.3,
            unit: "score"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "governance",
        parent_model_id: "qsos",
        name: "Governance",
        description: "Evaluates project governance and organization",
        weight: 0.2,
        
        // UI alias
        id: "governance",
        measures: [
          {
            id: "license_clarity",
            name: "License Clarity",
            description: "Clarity and appropriateness of license",
            weight: 0.4,
            unit: "score"
          },
          {
            id: "governance_model",
            name: "Governance Model",
            description: "Quality of governance structure",
            weight: 0.3,
            unit: "score"
          },
          {
            id: "roadmap_clarity",
            name: "Roadmap Clarity",
            description: "Clarity of project roadmap",
            weight: 0.3,
            unit: "score"
          }
        ]
      },
      {
        // Database fields
        characteristic_id: "support",
        parent_model_id: "qsos",
        name: "Support",
        description: "Availability and quality of support",
        weight: 0.25,
        
        // UI alias
        id: "support",
        measures: [
          {
            id: "commercial_support",
            name: "Commercial Support",
            description: "Availability of commercial support",
            weight: 0.5,
            unit: "score"
          }
        ]
      }
    ]
  }
];