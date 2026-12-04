import data from './site.json';
export const site = data;
export const projects = data.projects;
export type Project = typeof projects[number];
export const categories = ['All', ...new Set(projects.map(project => project.category))];
export const experience = [
  { id: 'multiicon', current: true, company: 'Multiicon', position: 'Software Developer (.NET)', period: 'June 2026 to present', scope: 'Enterprise administration and back-office applications', points: ['Build ASP.NET Core APIs and Angular back-office workflows with EF Core and SQL Server.', 'Work on audit logging, server administration, and operational controls. Validate changes in UAT before handing them off.', 'Support Jenkins and IIS release workflows and troubleshoot issues across application layers.'] },
  { id: 'niotechone', company: 'Niotechone Software Solution Pvt. Ltd.', position: '.NET Developer', period: 'July 2025 to May 2026', scope: 'Web APIs and data access', points: ['Developed and maintained ASP.NET Core APIs, service logic, and SQL Server integrations.', 'Worked on reusable business logic and reviewed query behavior without assuming a measured performance gain.'] },
  { id: 'infibrain', company: 'Infibrain Technologies LLP', position: '.NET Developer', period: 'April 2024 to July 2025', scope: 'Client applications and integrations', points: ['Delivered features in ASP.NET Core MVC applications backed by SQL Server.', 'Integrated payment and notification services with application workflows.'] },
  { id: 'ashok-infotech', company: 'Ashok Infotech', position: 'Junior .NET Developer', period: 'February 2023 to April 2024', scope: 'Early full-stack delivery', points: ['Built and maintained .NET application features and gained hands-on experience connecting UI, application logic, and data.'] },
];
export const skillGroups = [
  {title:'Backend', tags:['C#','ASP.NET Core','REST APIs','Entity Framework Core'], example:'Design API contracts and keep business logic testable outside framework and database concerns.', path:'/projects/clean-architecture-web-api'},
  {title:'Frontend', tags:['Angular','TypeScript','SCSS','HTML'], example:'Build responsive back-office flows with forms, state, validation, and accessible interaction.', path:'/projects/enterprise-trading-administration'},
  {title:'Database', tags:['SQL Server','LINQ','Stored procedures','EF Core'], example:'Shape queries and application data access around real use cases such as filtered listings and audit records.', path:'/experience'},
  {title:'DevOps & tools', tags:['Git','GitHub','Jenkins','IIS','AI-assisted development'], example:'Verify changes in UAT, investigate release issues, and review AI-generated work against tests and expected behavior.', path:'/experience'},
];

export const caseNotes: Record<string, {topic:string; note:string}[]> = {
  'enterprise-trading-administration': [
    {topic:'Confirmation is not execution',note:'The first check is what an operator sees before they confirm a command. The second is the downstream response. A correctly rendered confirmation dialog doesn’t tell you whether the service received the intended request.'},
    {topic:'Close the audit and test loop',note:'An audit record gives a separate place to check the completed workflow. I grouped UI, service and audit checks together in UAT, and put temporary test settings back after verification.'},
  ],
  'ai-chatbot-platform': [
    {topic:'Treat the model as a dependency',note:'A model can be slow or return an empty, invalid, or unexpected response. The route that powers a chat experience should explain what failed without handing the browser provider internals.'},
    {topic:'Test the boundary separately',note:'For reviewing this kind of integration, I would use a controlled response and an intentional provider timeout. That separates backend behavior from whether the model happened to produce useful text on one run.'},
  ],
  'payments-notifications-hub': [
    {topic:'Tie notifications to application state',note:'A return URL is useful for letting a user continue in the browser. It does not replace a server-side check of a payment’s state. The notification follows the state the application can confirm.'},
    {topic:'Review delayed and repeated events',note:'When reviewing an integration like this, I would test delayed callbacks, duplicate callbacks, and a notification failure after a confirmed payment. These are proposed checks, not claims about a live payment system.'},
  ],
  'clean-architecture-web-api': [
    {topic:'Keep delivery replaceable',note:'An endpoint translates HTTP input into an application operation, then maps the outcome back to HTTP. A business decision shouldn’t need a web request object or direct dependency on a database implementation.'},
    {topic:'Use layers only where they help',note:'A useful boundary lets me test behavior with controlled inputs and swap infrastructure without rewriting the rule. I would avoid adding an extra layer whose only job is to forward a call.'},
  ],
  'resume-analytics-saas': [
    {topic:'What counts as an open?',note:'The tracking endpoint records visits to a shared slug. That is an engagement signal, not proof a person read the resume. The dashboard separates totals, unique visits, and the recent period so they are not interpreted as the same measure.'},
    {topic:'What I’d harden before opening it up',note:'The owner and admin flows are separate. Before public use I would finish account recovery and verification, review upload handling, and measure the effect of traffic on the visit table.'},
  ],
  'ai-stock-strategy-prototype': [
    {topic:'Mock data is part of the design',note:'A repeatable test input makes it possible to see whether the .NET handler and provider integration work without mistaking live market movement for application behavior.'},
    {topic:'Generation is different from evaluation',note:'The next technical question would be how to validate an output against explicit rules and a repeatable simulation. No live executions or investment performance are measured by this prototype.'},
  ],
};
