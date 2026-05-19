import { Characteristic, SubCharacteristic, Measure } from "../types";

// ISO 25010 Product Quality Characteristics
export const iso25010Characteristics: Characteristic[] = [
  {
    // Database fields
    characteristic_id: "iso25010-functional-suitability",
    parent_model_id: "iso25010", // Standard model ID
    name: "Functional Suitability",
    description: "Degree to which a product or system provides functions that meet stated and implied needs when used under specified conditions.",
    weight: 0.125,
    standard_char_id: "iso25010-functional-suitability",
    
    // UI alias
    id: "iso25010-functional-suitability",
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        // Database fields
        subcharacteristic_id: "iso25010-functional-completeness",
        parent_characteristic_id: "iso25010-functional-suitability",
        name: "Functional Completeness",
        description: "Degree to which the set of functions covers all the specified tasks and user objectives.",
        weight: 0.33,
        standard_char_id: "iso25010-functional-completeness",
        
        // UI alias
        id: "iso25010-functional-completeness",
        source: "iso25010",
        measures: [
          {
            id: "iso25010-fc-coverage",
            name: "Functional Coverage",
            description: "Percentage of required functions implemented",
            weight: 1.0,
            unit: "%",
            type: "quantitative",
            calculationMethod: "Count of implemented functions / Total required functions * 100"
          }
        ]
      },
      {
        id: "iso25010-functional-correctness",
        name: "Functional Correctness",
        description: "Degree to which a product or system provides the correct results with the needed degree of precision.",
        weight: 0.33,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-fc-defect-rate",
            name: "Functional Defect Rate",
            description: "Number of functional defects per unit",
            weight: 1.0,
            unit: "defects/KLOC",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-functional-appropriateness",
        name: "Functional Appropriateness",
        description: "Degree to which the functions facilitate the accomplishment of specified tasks and objectives.",
        weight: 0.34,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-fa-task-completion",
            name: "Task Completion Rate",
            description: "Percentage of tasks completed successfully using the system",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-performance-efficiency",
    name: "Performance Efficiency",
    description: "Performance relative to the amount of resources used under stated conditions.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-time-behaviour",
        name: "Time Behaviour",
        description: "Degree to which the response and processing times and throughput rates of a product or system meet requirements.",
        weight: 0.33,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-tb-response-time",
            name: "Response Time",
            description: "Average time to respond to user requests",
            weight: 0.5,
            unit: "ms",
            type: "quantitative"
          },
          {
            id: "iso25010-tb-throughput",
            name: "Throughput",
            description: "Number of transactions processed per unit time",
            weight: 0.5,
            unit: "transactions/sec",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-resource-utilization",
        name: "Resource Utilization",
        description: "Degree to which the amounts and types of resources used by a product or system meet requirements.",
        weight: 0.33,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-ru-cpu",
            name: "CPU Utilization",
            description: "Percentage of CPU resources used",
            weight: 0.33,
            unit: "%",
            type: "quantitative"
          },
          {
            id: "iso25010-ru-memory",
            name: "Memory Utilization",
            description: "Amount of memory resources used",
            weight: 0.33,
            unit: "MB",
            type: "quantitative"
          },
          {
            id: "iso25010-ru-storage",
            name: "Storage Utilization",
            description: "Amount of storage resources used",
            weight: 0.34,
            unit: "MB",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-capacity",
        name: "Capacity",
        description: "Degree to which the maximum limits of a product or system parameter meet requirements.",
        weight: 0.34,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-cap-concurrent-users",
            name: "Concurrent User Capacity",
            description: "Maximum number of concurrent users supported",
            weight: 1.0,
            unit: "users",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-compatibility",
    name: "Compatibility",
    description: "Degree to which a product, system or component can exchange information with other products, systems or components.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-co-existence",
        name: "Co-existence",
        description: "Degree to which a product can perform its required functions while sharing a common environment and resources.",
        weight: 0.5,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-coex-conflict-rate",
            name: "Resource Conflict Rate",
            description: "Frequency of resource conflicts with other systems",
            weight: 1.0,
            unit: "conflicts/hour",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-interoperability",
        name: "Interoperability",
        description: "Degree to which two or more systems can exchange information and use the information that has been exchanged.",
        weight: 0.5,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-interop-api-compliance",
            name: "API Standard Compliance",
            description: "Percentage of APIs compliant with industry standards",
            weight: 0.5,
            unit: "%",
            type: "quantitative"
          },
          {
            id: "iso25010-interop-data-exchange",
            name: "Data Exchange Completeness",
            description: "Completeness of data exchange between systems",
            weight: 0.5,
            unit: "%",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-usability",
    name: "Usability",
    description: "Degree to which a product or system can be used by specified users to achieve specified goals with effectiveness, efficiency and satisfaction.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-appropriateness-recognizability",
        name: "Appropriateness Recognizability",
        description: "Degree to which users can recognize whether a product or system is appropriate for their needs.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-ar-feature-discovery",
            name: "Feature Discovery Rate",
            description: "Time taken for users to discover key features",
            weight: 1.0,
            unit: "minutes",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-learnability",
        name: "Learnability",
        description: "Degree to which a product or system can be used by specified users to achieve specified goals of learning with effectiveness, efficiency and satisfaction.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-learn-time-to-competency",
            name: "Time to Competency",
            description: "Time required for new users to become proficient",
            weight: 1.0,
            unit: "hours",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-operability",
        name: "Operability",
        description: "Degree to which a product or system has attributes that make it easy to operate and control.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-oper-task-efficiency",
            name: "Task Efficiency",
            description: "Time to complete common tasks",
            weight: 1.0,
            unit: "seconds",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-user-error-protection",
        name: "User Error Protection",
        description: "Degree to which a system protects users against making errors.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-uep-error-rate",
            name: "User Error Rate",
            description: "Frequency of user errors during operation",
            weight: 1.0,
            unit: "errors/session",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-user-interface-aesthetics",
        name: "User Interface Aesthetics",
        description: "Degree to which a user interface enables pleasing and satisfying interaction for the user.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-uia-aesthetic-score",
            name: "Aesthetic Satisfaction Score",
            description: "User satisfaction rating for UI aesthetics",
            weight: 1.0,
            unit: "score",
            type: "qualitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-reliability",
    name: "Reliability",
    description: "Degree to which a system, product or component performs specified functions under specified conditions for a specified period of time.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-maturity",
        name: "Maturity",
        description: "Degree to which a system meets needs for reliability under normal operation.",
        weight: 0.25,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-mat-mtbf",
            name: "Mean Time Between Failures",
            description: "Average time between system failures",
            weight: 1.0,
            unit: "hours",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-availability",
        name: "Availability",
        description: "Degree to which a system, product or component is operational and accessible when required for use.",
        weight: 0.25,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-avail-uptime",
            name: "System Uptime",
            description: "Percentage of time system is operational",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-fault-tolerance",
        name: "Fault Tolerance",
        description: "Degree to which a system operates as intended despite the presence of hardware or software faults.",
        weight: 0.25,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-ft-recovery-rate",
            name: "Fault Recovery Rate",
            description: "Percentage of faults recovered without failure",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-recoverability",
        name: "Recoverability",
        description: "Degree to which a product or system can recover the data directly affected and re-establish the desired state in case of interruption or failure.",
        weight: 0.25,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-recov-mttr",
            name: "Mean Time to Recovery",
            description: "Average time to recover from failures",
            weight: 1.0,
            unit: "minutes",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-security",
    name: "Security",
    description: "Degree to which a product or system protects information and data so that persons or other products or systems have the degree of data access appropriate to their types and levels of authorization.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-confidentiality",
        name: "Confidentiality",
        description: "Degree to which a product or system ensures that data are accessible only to those authorized to have access.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-conf-encryption-coverage",
            name: "Encryption Coverage",
            description: "Percentage of sensitive data encrypted",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-integrity",
        name: "Integrity",
        description: "Degree to which a system prevents unauthorized access to, or modification of, computer programs or data.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-integ-validation",
            name: "Data Validation Coverage",
            description: "Percentage of data inputs validated",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-non-repudiation",
        name: "Non-repudiation",
        description: "Degree to which actions or events can be proven to have taken place.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-nonrep-audit-coverage",
            name: "Audit Trail Coverage",
            description: "Percentage of critical actions logged",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-accountability",
        name: "Accountability",
        description: "Degree to which the actions of an entity can be traced uniquely to the entity.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-account-traceability",
            name: "User Action Traceability",
            description: "Percentage of user actions traceable to individuals",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-authenticity",
        name: "Authenticity",
        description: "Degree to which the identity of a subject or resource can be proved to be the one claimed.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-auth-mfa-coverage",
            name: "Multi-factor Authentication Coverage",
            description: "Percentage of accounts using multi-factor authentication",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-maintainability",
    name: "Maintainability",
    description: "Degree of effectiveness and efficiency with which a product or system can be modified to improve it, correct it or adapt it to changes in environment and requirements.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-modularity",
        name: "Modularity",
        description: "Degree to which a system is composed of discrete components such that a change to one component has minimal impact on other components.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-mod-coupling",
            name: "Module Coupling",
            description: "Average coupling between modules",
            weight: 1.0,
            unit: "score",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-reusability",
        name: "Reusability",
        description: "Degree to which an asset can be used in more than one system, or in building other assets.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-reuse-component-reuse",
            name: "Component Reuse Rate",
            description: "Percentage of reusable components",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-analysability",
        name: "Analysability",
        description: "Degree of effectiveness and efficiency with which it is possible to assess the impact on a product or system of an intended change.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-anal-code-complexity",
            name: "Code Complexity",
            description: "Average cyclomatic complexity",
            weight: 1.0,
            unit: "score",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-modifiability",
        name: "Modifiability",
        description: "Degree to which a product or system can be effectively and efficiently modified without introducing defects or degrading existing product quality.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-modif-change-impact",
            name: "Average Change Impact",
            description: "Average number of files affected per change",
            weight: 1.0,
            unit: "files",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-testability",
        name: "Testability",
        description: "Degree of effectiveness and efficiency with which test criteria can be established for a system and tests can be performed.",
        weight: 0.2,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-test-coverage",
            name: "Test Coverage",
            description: "Percentage of code covered by tests",
            weight: 1.0,
            unit: "%",
            type: "quantitative"
          }
        ]
      }
    ]
  },
  {
    id: "iso25010-portability",
    name: "Portability",
    description: "Degree of effectiveness and efficiency with which a system can be transferred from one hardware, software or other operational or usage environment to another.",
    weight: 0.125,
    source: "iso25010",
    measures: [],
    subCharacteristics: [
      {
        id: "iso25010-adaptability",
        name: "Adaptability",
        description: "Degree to which a product or system can effectively and efficiently be adapted for different or evolving hardware, software or other environments.",
        weight: 0.33,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-adapt-platform-support",
            name: "Platform Support",
            description: "Number of platforms/environments supported",
            weight: 1.0,
            unit: "count",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-installability",
        name: "Installability",
        description: "Degree of effectiveness and efficiency with which a product or system can be successfully installed and/or uninstalled in a specified environment.",
        weight: 0.33,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-install-time",
            name: "Installation Time",
            description: "Average time to install the system",
            weight: 1.0,
            unit: "minutes",
            type: "quantitative"
          }
        ]
      },
      {
        id: "iso25010-replaceability",
        name: "Replaceability",
        description: "Degree to which a product can replace another specified software product for the same purpose in the same environment.",
        weight: 0.34,
        source: "iso25010",
        measures: [
          {
            id: "iso25010-replace-migration-effort",
            name: "Migration Effort",
            description: "Effort required to migrate from another system",
            weight: 1.0,
            unit: "hours",
            type: "quantitative"
          }
        ]
      }
    ]
  }
];

// Helper function to get characteristic by ID
export function getISO25010CharacteristicById(id: string): Characteristic | undefined {
  return iso25010Characteristics.find(char => char.id === id);
}

// Helper function to get all characteristic names for selection
export function getISO25010CharacteristicNames(): Array<{ id: string; name: string; description: string }> {
  return iso25010Characteristics.map(char => ({
    id: char.id,
    name: char.name,
    description: char.description
  }));
}