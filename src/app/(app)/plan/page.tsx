
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Circle } from "lucide-react";

const phases = [
    {
      title: "Phase 1: Foundation & Landing Page",
      status: "Completed",
      description: "Establish the project structure, core styling, and a public-facing landing page to create an online presence.",
      tasks: [
        { title: "Project Setup", completed: true, details: "Initialize Next.js project with TypeScript, Tailwind CSS, and ShadCN UI components." },
        { title: "Branding & Styling", completed: true, details: "Define the application's color palette, typography, and overall visual theme in globals.css." },
        { title: "Landing Page Development", completed: true, details: "Design and build a responsive landing page to introduce IMS and capture user interest." },
        { title: "Core Navigation Structure", completed: true, details: "Implement the main sidebar navigation for accessing different application modules." },
      ],
    },
    {
      title: "Phase 2: Core Application Features",
      status: "In Progress",
      description: "Build the primary features of the Inventory Management System, including the dashboard, inventory, and POS modules.",
      tasks: [
          { title: "Dashboard Implementation", completed: true, details: "Develop a central dashboard with Key Performance Indicators (KPIs) for revenue, sales, and user activity." },
          { title: "Inventory Management UI", completed: true, details: "Create interfaces for viewing, adding, editing, and deleting products from the inventory." },
          { title: "Point of Sale (POS) Interface", completed: true, details: "Build a functional POS screen to handle customer transactions and manage the cart." },
          { title: "Stock Alert System", completed: true, details: "Create a page to monitor items with low stock and view inventory adjustment history." },
          { title: "Initial Data Modeling", completed: true, details: "Define and use mock data structures for Products, Sales, and Customers." },
      ]
    },
    {
      title: "Phase 3: AI-Powered Intelligence",
      status: "In Progress",
      description: "Integrate Genkit to introduce smart features that provide actionable insights and automate complex tasks.",
      tasks: [
          { title: "AI Smart Reordering", completed: true, details: "Implement AI-driven suggestions for inventory reordering based on historical sales data and stock levels." },
          { title: "AI Business Summary", completed: false, details: "Create a flow to generate AI-powered daily or weekly summaries of business performance." },
          { title: "Sales Forecasting Model", completed: false, details: "Develop a Genkit flow to analyze past data and predict future sales trends." },
      ]
    },
    {
      title: "Phase 4: Backend & Data Persistence",
      status: "Not Started",
      description: "Secure the application and persist data using Firebase services, transitioning from mock data to a live database.",
      tasks: [
          { title: "Firebase Integration", completed: false, details: "Set up Firebase SDK and initialize Authentication and Firestore services in the application." },
          { title: "User Authentication", completed: false, details: "Implement user sign-up, login, and logout functionality using Firebase Authentication." },
          { title: "Firestore Database", completed: false, details: "Migrate mock data to Firestore. All app data (Products, Sales, Users) will be stored and retrieved from the database." },
          { title: "Security Rules", completed: false, details: "Write and deploy Firestore security rules to ensure data is only accessible by authorized users." },
      ]
    },
    {
      title: "Phase 5: Refinement & Deployment",
      status: "Not Started",
      description: "Polish the application, perform final testing, and deploy it to a production environment.",
      tasks: [
          { title: "End-to-End Testing", completed: false, details: "Conduct thorough testing of all user flows, from authentication to making a sale and generating AI insights." },
          { title: "Performance Optimization", completed: false, details: "Optimize application performance, focusing on image loading, bundle size, and database query efficiency." },
          { title: "Deployment to App Hosting", completed: false, details: "Configure and deploy the final application to Firebase App Hosting for public access." },
          { title: "Continuous Feedback Loop", completed: false, details: "Establish a process for gathering user feedback to plan for future updates and feature enhancements." },
      ]
    },
  ];
  
  const getStatusBadge = (status: string) => {
    switch (status) {
        case 'Completed':
            return <Badge variant="default">Completed</Badge>;
        case 'In Progress':
            return <Badge variant="secondary">In Progress</Badge>;
        default:
            return <Badge variant="outline">Not Started</Badge>;
    }
  };

export default function PlanPage() {
    return (
        <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
            <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Project Development Plan</h2>
                <p className="text-muted-foreground max-w-3xl">
                    This is a high-level roadmap for developing the Inventory Management System (IMS) from scratch to a finished product. The plan is divided into distinct phases, each with specific goals and tasks.
                </p>
            </div>
            <div className="space-y-6 pt-6">
                {phases.map((phase, index) => (
                    <Card key={index}>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>{phase.title}</CardTitle>
                                {getStatusBadge(phase.status)}
                            </div>
                            <CardDescription>{phase.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                <AccordionItem value={`item-${index}`}>
                                    <AccordionTrigger>View Tasks ({phase.tasks.length})</AccordionTrigger>
                                    <AccordionContent>
                                        <ul className="space-y-4 pt-2">
                                            {phase.tasks.map((task, taskIndex) => (
                                                <li key={taskIndex} className="flex items-start gap-4">
                                                    <div>
                                                        {task.completed ? (
                                                            <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
                                                        ) : (
                                                            <Circle className="h-5 w-5 text-muted-foreground mt-0.5" />
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-medium">{task.title}</p>
                                                        <p className="text-sm text-muted-foreground">{task.details}</p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
