import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db';
import { User } from './models/User';
import { Internship } from './models/Internship';
import { Application } from './models/Application';

const seed = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Internship.deleteMany({});
  await Application.deleteMany({});

  console.log('🗑️  Cleared existing data');

  // Create Admin
  const admin = await User.create({
    email: 'admin@portal.com',
    password: 'admin123',
    role: 'admin',
    isActive: true,
  });
  console.log('👑 Admin created: admin@portal.com / admin123');

  // Create Students
  const students = await User.create([
    {
      email: 'alice@student.com',
      password: 'student123',
      role: 'student',
      studentProfile: {
        firstName: 'Alice',
        lastName: 'Johnson',
        university: 'MIT',
        degree: 'Computer Science',
        graduationYear: 2026,
        skills: ['React', 'TypeScript', 'Node.js', 'Python', 'MongoDB', 'Docker'],
        bio: 'Full-stack developer passionate about building scalable web apps.',
        resumeText: 'Education: MIT, Computer Science. Skills: React, TypeScript, Node.js, Python. Experience: Built 3 full-stack projects. Developed a task management app using React and Node.js. Improved database query performance by 40%.',
        projects: [
          { title: 'TaskFlow', description: 'A project management tool', techStack: ['React', 'Node.js', 'MongoDB'], link: 'https://github.com/alice/taskflow' },
          { title: 'DataViz', description: 'Data visualization dashboard', techStack: ['Python', 'D3.js', 'Flask'], link: 'https://github.com/alice/dataviz' },
        ],
        socialLinks: { linkedin: 'linkedin.com/in/alice', github: 'github.com/alice', portfolio: 'alice.dev' },
      },
    },
    {
      email: 'bob@student.com',
      password: 'student123',
      role: 'student',
      studentProfile: {
        firstName: 'Bob',
        lastName: 'Smith',
        university: 'Stanford',
        degree: 'Data Science',
        graduationYear: 2026,
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'R', 'Pandas'],
        bio: 'Data science enthusiast with experience in ML pipelines.',
        resumeText: 'Education: Stanford, Data Science. Skills: Python, Machine Learning, TensorFlow, SQL. Experience: Research assistant in NLP lab. Published paper on sentiment analysis. Built recommendation system for e-commerce platform.',
        projects: [
          { title: 'SentimentAI', description: 'NLP sentiment analysis tool', techStack: ['Python', 'TensorFlow', 'FastAPI'], link: 'https://github.com/bob/sentimentai' },
        ],
        socialLinks: { linkedin: 'linkedin.com/in/bob', github: 'github.com/bob', portfolio: '' },
      },
    },
    {
      email: 'carol@student.com',
      password: 'student123',
      role: 'student',
      studentProfile: {
        firstName: 'Carol',
        lastName: 'Williams',
        university: 'UC Berkeley',
        degree: 'Software Engineering',
        graduationYear: 2027,
        skills: ['Java', 'Spring Boot', 'AWS', 'Kubernetes', 'PostgreSQL', 'React'],
        bio: 'Backend engineer interested in cloud-native development.',
        resumeText: 'Education: UC Berkeley, Software Engineering. Skills: Java, Spring Boot, AWS, Kubernetes. Experience: Intern at a fintech startup. Deployed microservices architecture. Reduced deployment time by 60% with CI/CD pipeline.',
        projects: [
          { title: 'CloudDeploy', description: 'Kubernetes deployment manager', techStack: ['Go', 'Kubernetes', 'Docker'], link: 'https://github.com/carol/clouddeploy' },
        ],
        socialLinks: { linkedin: 'linkedin.com/in/carol', github: 'github.com/carol', portfolio: 'carol.dev' },
      },
    },
  ]);
  console.log(`👩‍🎓 ${students.length} students created`);

  // Create Companies
  const companies = await User.create([
    {
      email: 'hr@techcorp.com',
      password: 'company123',
      role: 'company',
      companyProfile: {
        companyName: 'TechCorp Solutions',
        industry: 'Technology',
        size: '201-500',
        description: 'Leading software development company specializing in AI and cloud solutions.',
        location: 'San Francisco, CA',
        website: 'https://techcorp.com',
        foundedYear: 2015,
      },
    },
    {
      email: 'hr@datawave.com',
      password: 'company123',
      role: 'company',
      companyProfile: {
        companyName: 'DataWave Analytics',
        industry: 'Data Analytics',
        size: '51-200',
        description: 'Data-driven insights company helping businesses make smarter decisions.',
        location: 'New York, NY',
        website: 'https://datawave.com',
        foundedYear: 2018,
      },
    },
    {
      email: 'hr@cloudnine.com',
      password: 'company123',
      role: 'company',
      companyProfile: {
        companyName: 'CloudNine Systems',
        industry: 'Cloud Computing',
        size: '51-200',
        description: 'Cloud infrastructure and DevOps consulting firm.',
        location: 'Seattle, WA',
        website: 'https://cloudnine.com',
        foundedYear: 2019,
      },
    },
  ]);
  console.log(`🏢 ${companies.length} companies created`);

  // Create Internships
  const internships = await Internship.create([
    {
      company: companies[0]._id,
      title: 'Full Stack Developer Intern',
      description: 'Join our team to build modern web applications using React and Node.js. You will work on real products used by thousands of users.',
      requirements: ['Currently pursuing a CS degree', 'Experience with React', 'Knowledge of REST APIs', 'Git proficiency'],
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'Git'],
      type: 'hybrid',
      duration: '3 months',
      stipend: { min: 2000, max: 3000, currency: 'USD' },
      location: 'San Francisco, CA',
      openings: 3,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[0]._id,
      title: 'AI/ML Research Intern',
      description: 'Work on cutting-edge AI projects including NLP and computer vision. Collaborate with PhD researchers.',
      requirements: ['Strong Python skills', 'ML framework experience', 'Research aptitude'],
      skills: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'NLP'],
      type: 'full-time',
      duration: '6 months',
      stipend: { min: 3000, max: 4500, currency: 'USD' },
      location: 'San Francisco, CA',
      openings: 2,
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[1]._id,
      title: 'Data Engineering Intern',
      description: 'Build and optimize data pipelines. Work with large-scale datasets and modern data stack.',
      requirements: ['SQL proficiency', 'Python experience', 'Understanding of ETL'],
      skills: ['Python', 'SQL', 'Apache Spark', 'AWS', 'Pandas'],
      type: 'remote',
      duration: '4 months',
      stipend: { min: 2500, max: 3500, currency: 'USD' },
      location: 'Remote',
      openings: 2,
      deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[1]._id,
      title: 'Frontend Developer Intern',
      description: 'Create beautiful, responsive user interfaces for our analytics platform.',
      requirements: ['HTML/CSS/JS expertise', 'React experience', 'Eye for design'],
      skills: ['React', 'TypeScript', 'CSS', 'Figma', 'Next.js'],
      type: 'hybrid',
      duration: '3 months',
      stipend: { min: 2000, max: 2800, currency: 'USD' },
      location: 'New York, NY',
      openings: 2,
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[2]._id,
      title: 'DevOps Engineer Intern',
      description: 'Help build and maintain CI/CD pipelines, containerized environments, and cloud infrastructure.',
      requirements: ['Linux fundamentals', 'Docker knowledge', 'Scripting skills'],
      skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Linux'],
      type: 'full-time',
      duration: '6 months',
      stipend: { min: 2800, max: 4000, currency: 'USD' },
      location: 'Seattle, WA',
      openings: 1,
      deadline: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[2]._id,
      title: 'Backend Java Developer Intern',
      description: 'Develop microservices with Spring Boot for our cloud management platform.',
      requirements: ['Java proficiency', 'Spring Boot basics', 'Database knowledge'],
      skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'REST API'],
      type: 'hybrid',
      duration: '4 months',
      stipend: { min: 2200, max: 3200, currency: 'USD' },
      location: 'Seattle, WA',
      openings: 2,
      deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      status: 'approved',
    },
    {
      company: companies[0]._id,
      title: 'Mobile App Developer Intern',
      description: 'Build cross-platform mobile applications using React Native.',
      requirements: ['React/React Native experience', 'Mobile development basics'],
      skills: ['React Native', 'TypeScript', 'Firebase', 'REST API'],
      type: 'remote',
      duration: '3 months',
      stipend: { min: 1800, max: 2500, currency: 'USD' },
      location: 'Remote',
      openings: 2,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      status: 'pending',
    },
  ]);
  console.log(`💼 ${internships.length} internships created`);

  // Create some applications
  const applications = await Application.create([
    {
      student: students[0]._id,
      internship: internships[0]._id,
      coverLetter: 'I am excited to apply for the Full Stack Developer Intern position. With my experience in React and Node.js, I believe I can contribute effectively to your team.',
      matchScore: 85,
      resumeScore: 78,
      status: 'shortlisted',
    },
    {
      student: students[1]._id,
      internship: internships[1]._id,
      coverLetter: 'As a Data Science student with strong ML skills, I am eager to work on AI research projects at TechCorp.',
      matchScore: 92,
      resumeScore: 82,
      status: 'reviewed',
    },
    {
      student: students[2]._id,
      internship: internships[4]._id,
      coverLetter: 'My experience with AWS and Kubernetes makes me a great fit for this DevOps role.',
      matchScore: 75,
      resumeScore: 70,
      status: 'pending',
    },
    {
      student: students[0]._id,
      internship: internships[3]._id,
      coverLetter: 'I love building beautiful UIs and would love to contribute to DataWave\'s analytics platform.',
      matchScore: 70,
      resumeScore: 78,
      status: 'pending',
    },
  ]);

  // Update application counts
  for (const app of applications) {
    await Internship.findByIdAndUpdate(app.internship, { $inc: { applicationsCount: 1 } });
  }

  console.log(`📝 ${applications.length} applications created`);
  console.log('\n✅ Seed complete!\n');
  console.log('Test Accounts:');
  console.log('  Admin:   admin@portal.com / admin123');
  console.log('  Student: alice@student.com / student123');
  console.log('  Student: bob@student.com / student123');
  console.log('  Student: carol@student.com / student123');
  console.log('  Company: hr@techcorp.com / company123');
  console.log('  Company: hr@datawave.com / company123');
  console.log('  Company: hr@cloudnine.com / company123');

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
