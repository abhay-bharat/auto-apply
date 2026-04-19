// ============================================
// AutoApply — Mock Job Postings
// Used by the simulated job engine
// ============================================

export interface MockJobTemplate {
  roleTitlePattern: string;
  descriptions: string[];
  summaries: string[][];
  locations: string[];
  salaryRanges: string[];
  jobTypes: ('remote' | 'hybrid' | 'onsite')[];
}

export const JOB_TEMPLATES: MockJobTemplate[] = [
  {
    roleTitlePattern: 'Software Engineer',
    descriptions: [
      'We are looking for a talented Software Engineer to join our team and help us build scalable, high-performance systems. You will work on designing, implementing, and maintaining software that powers our core products. The ideal candidate has strong fundamentals in data structures, algorithms, and system design.',
      'Join our engineering team to work on cutting-edge products used by millions. You will contribute to full-stack development, collaborate with cross-functional teams, and drive technical decisions that impact our product roadmap.',
      'As a Software Engineer, you will design and build the infrastructure and applications that form the backbone of our platform. You\'ll tackle challenging problems in distributed systems, real-time processing, and data management at scale.',
    ],
    summaries: [
      ['Build scalable backend services handling millions of requests', 'Collaborate with product and design teams', 'Strong DSA and system design skills required', 'Experience with cloud platforms (AWS/GCP/Azure)'],
      ['Full-stack development with React and Node.js', 'Microservices architecture experience preferred', 'CI/CD pipeline management', 'Agile development methodology'],
      ['Distributed systems and real-time data processing', 'API design and optimization', 'Performance tuning and monitoring', 'Mentoring junior engineers'],
    ],
    locations: ['Bangalore, India', 'San Francisco, CA', 'Seattle, WA', 'New York, NY', 'London, UK', 'Hyderabad, India', 'Remote'],
    salaryRanges: ['₹18L - ₹35L', '₹25L - ₹50L', '$120K - $180K', '$150K - $220K'],
    jobTypes: ['remote', 'hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'ML Engineer',
    descriptions: [
      'We are seeking an ML Engineer to develop and deploy machine learning models that power intelligent features across our products. You will work closely with research scientists and product engineers to take models from prototype to production.',
      'Join our AI team to build and optimize ML pipelines. You will work on everything from data preprocessing and feature engineering to model training, evaluation, and deployment at scale.',
    ],
    summaries: [
      ['Design and deploy production ML pipelines', 'Experience with PyTorch/TensorFlow required', 'MLOps and model monitoring experience', 'Strong Python and SQL skills'],
      ['Build NLP/CV models for product features', 'Feature engineering and data pipeline optimization', 'A/B testing and experimentation framework', 'GPU cluster management and optimization'],
    ],
    locations: ['Bangalore, India', 'San Francisco, CA', 'Remote', 'London, UK'],
    salaryRanges: ['₹25L - ₹55L', '₹35L - ₹70L', '$140K - $200K', '$170K - $250K'],
    jobTypes: ['remote', 'hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'Data Scientist',
    descriptions: [
      'We are looking for a Data Scientist to help us extract actionable insights from our vast data. You will build predictive models, design experiments, and communicate findings to stakeholders to drive data-informed decisions.',
    ],
    summaries: [
      ['Statistical modeling and predictive analytics', 'A/B testing and experiment design', 'SQL, Python, and visualization tools', 'Communicate insights to business stakeholders'],
    ],
    locations: ['Bangalore, India', 'Mumbai, India', 'San Francisco, CA', 'Remote'],
    salaryRanges: ['₹20L - ₹40L', '₹30L - ₹60L', '$130K - $190K'],
    jobTypes: ['remote', 'hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'Product Manager',
    descriptions: [
      'We are hiring a Product Manager to own the end-to-end product lifecycle. You will define product vision, prioritize features, and work with engineering and design to ship impactful products that delight our users.',
    ],
    summaries: [
      ['Define product roadmap and strategy', 'Stakeholder management and cross-functional collaboration', 'Data-driven decision making and metrics ownership', 'User research and competitive analysis'],
    ],
    locations: ['Bangalore, India', 'San Francisco, CA', 'New York, NY', 'Remote'],
    salaryRanges: ['₹22L - ₹45L', '₹35L - ₹65L', '$140K - $200K'],
    jobTypes: ['hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'Backend Engineer',
    descriptions: [
      'We are looking for a Backend Engineer to design and implement robust server-side architectures. You will own critical services, optimize performance, and ensure reliability of our platform.',
    ],
    summaries: [
      ['Design RESTful/GraphQL APIs', 'Microservices with Go/Java/Python', 'Database optimization (PostgreSQL, Redis, MongoDB)', 'High availability and fault tolerance'],
    ],
    locations: ['Bangalore, India', 'Hyderabad, India', 'Seattle, WA', 'Remote'],
    salaryRanges: ['₹20L - ₹40L', '₹30L - ₹55L', '$130K - $190K'],
    jobTypes: ['remote', 'hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'Frontend Engineer',
    descriptions: [
      'Join our frontend team to build beautiful, performant user interfaces. You will work with modern frameworks, implement responsive designs, and ensure a delightful user experience across all devices.',
    ],
    summaries: [
      ['React/Next.js/Vue expertise required', 'Responsive design and accessibility', 'Performance optimization and bundle management', 'Component library and design system development'],
    ],
    locations: ['Bangalore, India', 'San Francisco, CA', 'Remote', 'London, UK'],
    salaryRanges: ['₹18L - ₹35L', '₹25L - ₹48L', '$120K - $175K'],
    jobTypes: ['remote', 'hybrid'],
  },
  {
    roleTitlePattern: 'Research Engineer',
    descriptions: [
      'We are looking for a Research Engineer to bridge the gap between cutting-edge AI research and production systems. You will implement research papers, run experiments, and scale novel algorithms for real-world impact.',
    ],
    summaries: [
      ['Implement and reproduce research papers', 'Large-scale experimentation and evaluation', 'Strong math and ML fundamentals (transformers, diffusion, RL)', 'Publication track record is a plus'],
    ],
    locations: ['San Francisco, CA', 'London, UK', 'Paris, France', 'Remote'],
    salaryRanges: ['₹30L - ₹60L', '$150K - $250K', '$180K - $300K'],
    jobTypes: ['hybrid', 'onsite'],
  },
  {
    roleTitlePattern: 'DevOps Engineer',
    descriptions: [
      'We need a DevOps Engineer to design, build, and maintain our CI/CD pipelines, cloud infrastructure, and monitoring systems. You will ensure our services are reliable, scalable, and secure.',
    ],
    summaries: [
      ['CI/CD pipeline design (GitHub Actions, Jenkins)', 'Infrastructure as Code (Terraform, Pulumi)', 'Kubernetes and container orchestration', 'Monitoring, alerting, and incident response'],
    ],
    locations: ['Bangalore, India', 'Remote', 'Seattle, WA'],
    salaryRanges: ['₹18L - ₹35L', '₹25L - ₹50L', '$120K - $180K'],
    jobTypes: ['remote', 'hybrid'],
  },
];

// Helper to generate a random job from templates
export function generateRandomJob(companyId: string, companyName: string, companyInitial: string, targetRole: string) {
  const matchingTemplate = JOB_TEMPLATES.find(t =>
    targetRole.toLowerCase().includes(t.roleTitlePattern.toLowerCase()) ||
    t.roleTitlePattern.toLowerCase().includes(targetRole.toLowerCase())
  ) || JOB_TEMPLATES[0];

  const descIdx = Math.floor(Math.random() * matchingTemplate.descriptions.length);
  const summaryIdx = Math.floor(Math.random() * matchingTemplate.summaries.length);
  const locIdx = Math.floor(Math.random() * matchingTemplate.locations.length);
  const salaryIdx = Math.floor(Math.random() * matchingTemplate.salaryRanges.length);
  const typeIdx = Math.floor(Math.random() * matchingTemplate.jobTypes.length);

  return {
    companyId,
    companyName,
    companyInitial,
    roleTitle: targetRole,
    location: matchingTemplate.locations[locIdx],
    jobUrl: `https://careers.${companyName.toLowerCase().replace(/\s+/g, '')}.com/jobs/${Date.now()}`,
    jobDescription: matchingTemplate.descriptions[descIdx],
    jobSummary: matchingTemplate.summaries[summaryIdx],
    matchScore: Math.floor(Math.random() * 30) + 70, // 70-99
    salaryRange: matchingTemplate.salaryRanges[salaryIdx],
    jobType: matchingTemplate.jobTypes[typeIdx],
  };
}
