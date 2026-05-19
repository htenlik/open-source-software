import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion";
import {
  BookOpen,
  Code2,
  FileCode2,
  Lightbulb,
  PlayCircle,
  Users,
  Sparkles,
  HelpCircle,
  FileText,
  Video
} from "lucide-react";

export function DocumentationView() {
  const [activeSection, setActiveSection] = useState<string>("getting-started");

  const sections = [
    { id: "getting-started", label: "Getting Started", icon: PlayCircle },
    { id: "create-models", label: "Creating Models", icon: Code2 },
    { id: "dsl-reference", label: "DSL Reference", icon: FileCode2 },
    { id: "evaluate", label: "Evaluation Guide", icon: FileText },
    { id: "examples", label: "Examples", icon: Lightbulb },
    { id: "faq", label: "FAQ", icon: HelpCircle },
  ];

  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      {/* Sidebar Navigation */}
      <div className="col-span-3">
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="size-5 text-[#556b2f]" />
              Documentation
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-12rem)]">
              <div className="space-y-1 p-4">
                {sections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all flex items-center gap-2 ${
                        activeSection === section.id
                          ? "bg-[#556b2f] text-white"
                          : "hover:bg-[#e6e2d3]"
                      }`}
                    >
                      <Icon className="size-4" />
                      <span className="text-sm">{section.label}</span>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Content Area */}
      <div className="col-span-9">
        <ScrollArea className="h-[calc(100vh-8rem)]">
          <div className="space-y-6 pr-4">
            {activeSection === "getting-started" && <GettingStarted />}
            {activeSection === "create-models" && <CreateModels />}
            {activeSection === "dsl-reference" && <DSLReference />}
            {activeSection === "evaluate" && <EvaluationGuide />}
            {activeSection === "examples" && <Examples />}
            {activeSection === "faq" && <FAQ />}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

function GettingStarted() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Getting Started</h2>
        <p className="text-muted-foreground">
          Welcome to the OSS Quality Assessment Tool. This guide will help you get started.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What is this tool?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            The OSS Quality Assessment Tool helps you evaluate and compare open source software projects
            using established quality evaluation models like OpenBRR, SQO-OSS, and QSOS.
          </p>
          <p className="text-sm">
            You can use predefined models or create your own custom quality models tailored to your
            specific evaluation needs.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Start Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="size-8 rounded-full bg-[#556b2f] text-white flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h4 className="font-medium mb-1">Select a Model</h4>
                <p className="text-sm text-muted-foreground">
                  Choose from featured models or browse the complete library
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="size-8 rounded-full bg-[#556b2f] text-white flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h4 className="font-medium mb-1">Add Projects</h4>
                <p className="text-sm text-muted-foreground">
                  Add at least 2 OSS projects to compare using GitHub links
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="size-8 rounded-full bg-[#556b2f] text-white flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h4 className="font-medium mb-1">Analyze & Compare</h4>
                <p className="text-sm text-muted-foreground">
                  View comprehensive results with charts, metrics, and comparisons
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[#e6e2d3] border-[#c3bfa3]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-[#556b2f]" />
            User Roles
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Badge className="mb-2">Non-Expert User</Badge>
            <p className="text-sm text-muted-foreground">
              Use visual editor to create models and evaluate projects
            </p>
          </div>
          <div>
            <Badge className="mb-2">Expert User</Badge>
            <p className="text-sm text-muted-foreground">
              Access both visual and DSL editors for advanced model creation
            </p>
          </div>
          <div>
            <Badge className="mb-2">Administrator</Badge>
            <p className="text-sm text-muted-foreground">
              Full access to all features including system management
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function CreateModels() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Creating Quality Models</h2>
        <p className="text-muted-foreground">
          Learn how to create custom quality models using the visual editor or DSL
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Visual Editor</CardTitle>
          <CardDescription>For all users - no coding required</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>The visual editor provides an intuitive form-based interface:</p>
          <ul className="list-disc list-inside space-y-2 ml-2">
            <li>Define model name, version, and description</li>
            <li>Add quality categories with weights</li>
            <li>Add metrics to each category with their own weights</li>
            <li>Specify units for each metric (%, score, count, etc.)</li>
            <li>Preview and save your model</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>DSL Editor</CardTitle>
          <CardDescription>For expert users - code-based approach</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>The Domain-Specific Language (DSL) allows you to define models using code:</p>
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
            <pre>{`model OpenBRR {
  version: "1.0"
  description: "Business Readiness Rating"
  
  category Functionality (weight: 0.25) {
    description: "Functional completeness"
    
    metric FeatureCompleteness (weight: 0.4, unit: "%") {
      description: "Features implemented"
    }
  }
}`}</pre>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-[#e6e2d3] border-[#c3bfa3]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="size-5 text-[#556b2f]" />
            Best Practices
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>• Keep category weights balanced (should sum to 1.0)</p>
          <p>• Use clear, descriptive names for metrics</p>
          <p>• Provide detailed descriptions for each element</p>
          <p>• Start with 3-5 categories for manageable models</p>
          <p>• Test your model with sample projects before finalizing</p>
        </CardContent>
      </Card>
    </div>
  );
}

function DSLReference() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">DSL Reference</h2>
        <p className="text-muted-foreground">
          Complete reference for the Domain-Specific Language
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Syntax Structure</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Model Declaration</h4>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs">
              model ModelName &#123; ... &#125;
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Model Properties</h4>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs space-y-1">
              <div>version: "1.0"</div>
              <div>description: "Model description"</div>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Category Declaration</h4>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs">
              category CategoryName (weight: 0.25) &#123; ... &#125;
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Metric Declaration</h4>
            <div className="bg-gray-900 text-gray-100 p-3 rounded font-mono text-xs">
              metric MetricName (weight: 0.4, unit: "%") &#123; ... &#125;
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Complete Example</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
            <pre>{`model CustomQualityModel {
  version: "1.0"
  description: "Custom quality evaluation model"
  
  category Security (weight: 0.35) {
    description: "Security aspects"
    
    metric VulnerabilityCount (weight: 0.5, unit: "count") {
      description: "Known vulnerabilities"
    }
    
    metric SecurityAudit (weight: 0.5, unit: "score") {
      description: "Security audit score"
    }
  }
  
  category Performance (weight: 0.30) {
    description: "Performance metrics"
    
    metric LoadTime (weight: 0.6, unit: "ms") {
      description: "Average load time"
    }
    
    metric Throughput (weight: 0.4, unit: "req/s") {
      description: "Requests per second"
    }
  }
  
  category Maintainability (weight: 0.35) {
    description: "Code maintainability"
    
    metric CodeCoverage (weight: 0.5, unit: "%") {
      description: "Test coverage percentage"
    }
    
    metric Documentation (weight: 0.5, unit: "score") {
      description: "Documentation quality"
    }
  }
}`}</pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function EvaluationGuide() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Evaluation Guide</h2>
        <p className="text-muted-foreground">
          How to evaluate OSS projects using quality models
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Adding Projects</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>Projects can be added using GitHub repository URLs:</p>
          <div className="bg-[#e6e2d3] p-3 rounded">
            <code className="text-xs">https://github.com/owner/repository</code>
          </div>
          <p>The tool will automatically fetch repository data including:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Stars, forks, and watchers</li>
            <li>Commit activity and contributors</li>
            <li>Issue and pull request metrics</li>
            <li>Code quality indicators</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Understanding Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <h4 className="font-medium mb-2">Overall Scores</h4>
            <p className="text-muted-foreground">
              Weighted aggregation of all category scores (0-100 scale)
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Category Breakdown</h4>
            <p className="text-muted-foreground">
              Individual scores for each quality category
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-2">Metric Details</h4>
            <p className="text-muted-foreground">
              Granular data for each metric with units and values
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Examples() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Examples</h2>
        <p className="text-muted-foreground">
          Real-world examples and use cases
        </p>
      </div>

      <Accordion type="single" collapsible className="space-y-2">
        <AccordionItem value="example-1" className="border rounded-lg px-4">
          <AccordionTrigger>Example 1: Basic Security Model</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              A simple model focusing on security aspects
            </p>
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
              <pre>{`model SecurityModel {
  version: "1.0"
  description: "Focus on security metrics"
  
  category Vulnerabilities (weight: 0.5) {
    metric KnownVulnerabilities (weight: 1.0, unit: "count") {
      description: "Number of known CVEs"
    }
  }
  
  category SecurityPractices (weight: 0.5) {
    metric DependencyScanning (weight: 0.5, unit: "score") {
      description: "Automated dependency checks"
    }
    metric CodeAudits (weight: 0.5, unit: "score") {
      description: "Security audit frequency"
    }
  }
}`}</pre>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="example-2" className="border rounded-lg px-4">
          <AccordionTrigger>Example 2: Community Health Model</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Evaluating open source community health
            </p>
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
              <pre>{`model CommunityHealth {
  version: "1.0"
  description: "Community engagement metrics"
  
  category Activity (weight: 0.4) {
    metric CommitFrequency (weight: 0.5, unit: "per month") {
      description: "Commits per month"
    }
    metric Contributors (weight: 0.5, unit: "count") {
      description: "Active contributors"
    }
  }
  
  category Responsiveness (weight: 0.3) {
    metric IssueResponseTime (weight: 0.5, unit: "hours") {
      description: "Average response time"
    }
    metric PRReviewTime (weight: 0.5, unit: "hours") {
      description: "Pull request review time"
    }
  }
  
  category Documentation (weight: 0.3) {
    metric DocsQuality (weight: 1.0, unit: "score") {
      description: "Documentation completeness"
    }
  }
}`}</pre>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="example-3" className="border rounded-lg px-4">
          <AccordionTrigger>Example 3: Enterprise Readiness</AccordionTrigger>
          <AccordionContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Assessing readiness for enterprise adoption
            </p>
            <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
              <pre>{`model EnterpriseReadiness {
  version: "1.0"
  description: "Enterprise adoption criteria"
  
  category Maturity (weight: 0.25) {
    metric ProjectAge (weight: 0.5, unit: "years") {
      description: "Years since inception"
    }
    metric ReleaseFrequency (weight: 0.5, unit: "per year") {
      description: "Release cadence"
    }
  }
  
  category Support (weight: 0.25) {
    metric CommercialSupport (weight: 0.5, unit: "score") {
      description: "Paid support availability"
    }
    metric CommunitySize (weight: 0.5, unit: "count") {
      description: "Community members"
    }
  }
  
  category Compliance (weight: 0.25) {
    metric LicenseClarity (weight: 0.5, unit: "score") {
      description: "License compliance"
    }
    metric SecurityCompliance (weight: 0.5, unit: "score") {
      description: "Security standards"
    }
  }
  
  category Scalability (weight: 0.25) {
    metric Performance (weight: 0.5, unit: "score") {
      description: "Performance at scale"
    }
    metric Architecture (weight: 0.5, unit: "score") {
      description: "Scalable architecture"
    }
  }
}`}</pre>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

function FAQ() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl mb-2">Frequently Asked Questions</h2>
        <p className="text-muted-foreground">
          Common questions and answers
        </p>
      </div>

      <Accordion type="single" collapsible className="space-y-2">
        <AccordionItem value="faq-1" className="border rounded-lg px-4">
          <AccordionTrigger>What quality models are available?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              The tool includes established models like OpenBRR, SQO-OSS, and QSOS. You can also create
              custom models tailored to your specific needs using the visual editor or DSL.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faq-2" className="border rounded-lg px-4">
          <AccordionTrigger>How do I create a custom model?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              Navigate to "Create Model" from the sidebar. Choose between the visual editor (form-based)
              or DSL editor (code-based). Define categories, metrics, and weights, then save your model.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faq-3" className="border rounded-lg px-4">
          <AccordionTrigger>Can I import models from other tools?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              Yes! Use the "Import/Export" section to import models from JSON files, URLs, or by pasting
              JSON directly. You can import models from research papers, other tools, or shared repositories.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faq-4" className="border rounded-lg px-4">
          <AccordionTrigger>How are projects evaluated?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              Projects are evaluated based on the selected model's categories and metrics. Data is fetched
              from GitHub and other sources, then scored according to the model's weights and criteria.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faq-5" className="border rounded-lg px-4">
          <AccordionTrigger>Can I share my custom models?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              Absolutely! Export your models as JSON or DSL files from the "Import/Export" section. You can
              also generate share URLs for collaboration or publish them to repositories.
            </p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="faq-6" className="border rounded-lg px-4">
          <AccordionTrigger>What's the difference between Expert and Non-Expert users?</AccordionTrigger>
          <AccordionContent>
            <p className="text-sm">
              Expert users have access to the DSL editor for code-based model creation, while Non-Expert
              users use the visual form editor. Both can create models, evaluate projects, and access all
              other features.
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
