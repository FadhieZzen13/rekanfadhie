// Mock data for the Rekan platform

export const UPM_FACULTIES = [
  "Faculty of Agriculture",
  "Faculty of Forestry and Environment", 
  "Faculty of Veterinary Medicine",
  "Faculty of Economics and Management",
  "Faculty of Engineering",
  "Faculty of Educational Studies",
  "Faculty of Science",
  "Faculty of Food Science and Technology",
  "Faculty of Human Ecology",
  "Faculty of Modern Languages and Communication",
  "Faculty of Design and Architecture",
  "Faculty of Medicine and Health Sciences",
  "Faculty of Computer Science and Information Technology",
  "Faculty of Biotechnology and Biomolecular Sciences",
  "Faculty of Environmental Studies",
  "Faculty of Agriculture and Food Sciences",
];

export const INTERESTS = [
  "Academic Excellence",
  "Social Life & Events",
  "Sports & Fitness",
  "Arts & Culture",
  "Career Planning",
  "Mental Wellness & Balance",
];

export const CHALLENGES = [
  "Homesickness",
  "Academic Pressure",
  "Language Barriers",
  "Time Management",
  "Making Friends",
  "Finding Campus Resources",
  "Financial Concerns",
];

export interface Mentor {
  id: string;
  name: string;
  photo: string;
  faculty: string;
  year: number;
  program: string;
  bio: string;
  expertise: string[];
  availability: {
    weekdays: boolean;
    weekends: boolean;
    timeSlots: string[];
  };
  stats: {
    menteesHelped: number;
    rating: number;
    activeSince: string;
  };
  reviews: {
    name: string;
    faculty: string;
    rating: number;
    text: string;
  }[];
  matchPercentage?: number;
  matchReasons?: string[];
  status: "available" | "busy" | "away";
}

export const MENTORS: Mentor[] = [
  {
    id: "1",
    name: "Sarah Ahmad",
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
    faculty: "Faculty of Computer Science and Information Technology",
    year: 3,
    program: "Bachelor of Computer Science (Software Engineering)",
    bio: "Hi! I'm Sarah, and I remember exactly how overwhelming my first year at UPM felt. From getting lost on the way to lectures to missing assignment deadlines because I didn't understand the system - I've been there.\n\nNow in my third year, I've learned not just how to survive but thrive here. I'm passionate about helping juniors navigate both the academic challenges and the social aspects of university life. Whether you're struggling with programming assignments, trying to find the best study spots, or just need someone to vent to about exam stress, I'm here for you.\n\nOutside of academics, I'm active in the UPM Coding Club and love organizing hackathons. Let's connect and make your UPM journey amazing!",
    expertise: ["Academic Support", "Study Strategies", "Career Guidance", "Social Integration"],
    availability: {
      weekdays: true,
      weekends: true,
      timeSlots: ["9am-12pm", "2pm-5pm", "7pm-9pm"],
    },
    stats: {
      menteesHelped: 15,
      rating: 4.9,
      activeSince: "Sept 2024",
    },
    reviews: [
      {
        name: "Ahmad Rizwan",
        faculty: "Faculty of Computer Science",
        rating: 5,
        text: "Sarah is amazing! She helped me understand data structures when I was completely lost. Very patient and encouraging.",
      },
      {
        name: "Mei Ling",
        faculty: "Faculty of Engineering",
        rating: 5,
        text: "Best mentor ever! She connected me with study groups and now I have a solid friend circle.",
      },
      {
        name: "Farah",
        faculty: "Faculty of Computer Science",
        rating: 5,
        text: "Sarah goes above and beyond. She even helped me prepare for my internship interviews!",
      },
    ],
    matchPercentage: 95,
    matchReasons: ["Same faculty", "Shared interest in coding", "Available when you are"],
    status: "available",
  },
  {
    id: "2",
    name: "Muhammad Hafiz",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
    faculty: "Faculty of Engineering",
    year: 4,
    program: "Bachelor of Mechanical Engineering",
    bio: "Assalamualaikum! I'm Hafiz, a final year Mechanical Engineering student. Engineering can be tough, but with the right guidance and mindset, you'll excel.\n\nI've been through the rigorous coursework, the all-nighters before design submissions, and the stress of finding internships. Now I want to share everything I've learned to make your journey smoother.\n\nI'm particularly good at helping with technical subjects, time management for engineering students, and career preparation. I also lead the UPM Engineering Society, so I can connect you with industry professionals and other resources.\n\nLet's work together to build your success story!",
    expertise: ["Academic Support", "Career Guidance", "Campus Navigation", "Study Strategies"],
    availability: {
      weekdays: true,
      weekends: false,
      timeSlots: ["10am-12pm", "3pm-6pm"],
    },
    stats: {
      menteesHelped: 22,
      rating: 4.8,
      activeSince: "Jan 2024",
    },
    reviews: [
      {
        name: "Ali",
        faculty: "Faculty of Engineering",
        rating: 5,
        text: "Hafiz helped me navigate my first semester. His tips on managing the heavy workload were invaluable.",
      },
      {
        name: "Siti",
        faculty: "Faculty of Engineering",
        rating: 4,
        text: "Great mentor! He introduced me to the Engineering Society and now I'm part of an amazing community.",
      },
    ],
    matchPercentage: 88,
    matchReasons: ["Engineering background", "Strong career guidance", "Industry connections"],
    status: "available",
  },
  {
    id: "3",
    name: "Aisha Tan",
    photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
    faculty: "Faculty of Medicine and Health Sciences",
    year: 4,
    program: "Bachelor of Medicine and Bachelor of Surgery (MBBS)",
    bio: "Hello! I'm Aisha, and I understand the unique pressures that come with being a university student, especially in demanding programs.\n\nAs a medical student, I've developed strong study techniques and stress management strategies that I'd love to share. I'm also passionate about mental wellness and have volunteered with the campus counseling center.\n\nWhether you're dealing with academic pressure, feeling overwhelmed by university life, or just need someone who truly understands the struggles, I'm here to listen and help. Your mental health matters just as much as your grades!\n\nI believe in a holistic approach to student success. Let's chat!",
    expertise: ["Mental Health Peer Support", "Study Strategies", "Academic Support", "Social Integration"],
    availability: {
      weekdays: true,
      weekends: true,
      timeSlots: ["8am-10am", "8pm-10pm"],
    },
    stats: {
      menteesHelped: 18,
      rating: 5.0,
      activeSince: "Aug 2023",
    },
    reviews: [
      {
        name: "Priya",
        faculty: "Faculty of Science",
        rating: 5,
        text: "Aisha is so understanding and supportive. She helped me through a really tough time and I'm so grateful.",
      },
      {
        name: "David",
        faculty: "Faculty of Economics",
        rating: 5,
        text: "Amazing mentor! Her study tips transformed how I approach my exams. Highly recommend!",
      },
      {
        name: "Nurul",
        faculty: "Faculty of Medicine",
        rating: 5,
        text: "Aisha made me feel less alone in my struggles. She's more than a mentor - she's a friend.",
      },
    ],
    matchPercentage: 82,
    matchReasons: ["Mental wellness focus", "Excellent study strategies", "Highly rated"],
    status: "busy",
  },
  {
    id: "4",
    name: "Raj Kumar",
    photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
    faculty: "Faculty of Economics and Management",
    year: 3,
    program: "Bachelor of Business Administration",
    bio: "Hey there! I'm Raj, and I'm all about helping you make the most of your university experience - both academically and socially!\n\nI was an international student in my first year and I know how challenging it can be to adapt to a new environment. Now I run the International Students Association and love helping newcomers feel at home at UPM.\n\nIf you're looking to build your network, join clubs, find events, or just want tips on navigating campus life, I'm your guy! I also have experience with internships and can help with career planning.\n\nLet's make your UPM experience unforgettable!",
    expertise: ["Social Integration", "Campus Navigation", "Career Guidance", "Academic Support"],
    availability: {
      weekdays: true,
      weekends: true,
      timeSlots: ["11am-1pm", "4pm-7pm"],
    },
    stats: {
      menteesHelped: 30,
      rating: 4.7,
      activeSince: "May 2023",
    },
    reviews: [
      {
        name: "Chen Wei",
        faculty: "Faculty of Economics",
        rating: 5,
        text: "Raj helped me find my community as an international student. Now I have friends from all over the world!",
      },
      {
        name: "Emma",
        faculty: "Faculty of Design",
        rating: 4,
        text: "Great for anyone looking to get involved on campus. Raj knows everyone and everything!",
      },
    ],
    matchPercentage: 79,
    matchReasons: ["Social focus", "International experience", "Strong network"],
    status: "available",
  },
  {
    id: "5",
    name: "Nurhaliza Ismail",
    photo: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=200&h=200&fit=crop",
    faculty: "Faculty of Educational Studies",
    year: 4,
    program: "Bachelor of Education (TESL)",
    bio: "Salam! I'm Nurhaliza, but everyone calls me Lisa. As a future teacher, I love helping others learn and grow!\n\nI specialize in helping students improve their communication skills, especially for those who might feel shy or struggle with language barriers. I've tutored many juniors and have developed patient, effective teaching methods.\n\nBeyond academics, I'm involved in debate club and public speaking societies. If you want to boost your confidence, improve your English, or just have someone to practice conversations with, I'm here!\n\nEducation is about more than grades - it's about becoming the best version of yourself. Let's grow together!",
    expertise: ["Academic Support", "Social Integration", "Study Strategies", "Campus Navigation"],
    availability: {
      weekdays: true,
      weekends: false,
      timeSlots: ["9am-11am", "2pm-4pm", "6pm-8pm"],
    },
    stats: {
      menteesHelped: 25,
      rating: 4.9,
      activeSince: "Feb 2023",
    },
    reviews: [
      {
        name: "Tan Jun",
        faculty: "Faculty of Science",
        rating: 5,
        text: "Lisa helped me overcome my fear of speaking in class. Now I actively participate in discussions!",
      },
      {
        name: "Amirah",
        faculty: "Faculty of Educational Studies",
        rating: 5,
        text: "Such a patient and encouraging mentor. She really cares about your progress.",
      },
    ],
    matchPercentage: 85,
    matchReasons: ["Communication focus", "Very patient", "Language support"],
    status: "available",
  },
];

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export const SUGGESTED_PROMPTS = [
  "Where is the library?",
  "How do I register for courses?",
  "I'm feeling stressed about exams",
  "What events are happening this week?",
  "Tell me about student organizations",
  "Campus food recommendations",
];

export const QUICK_LINKS = [
  { name: "UPM Portal", url: "#", icon: "Globe" },
  { name: "Student Email", url: "#", icon: "Mail" },
  { name: "Course Registration", url: "#", icon: "BookOpen" },
  { name: "Library Catalog", url: "#", icon: "Book" },
];

export const EMERGENCY_CONTACTS = [
  { name: "Campus Security", number: "03-8946 6666" },
  { name: "Health Center", number: "03-8946 7777" },
  { name: "Counseling Services", number: "03-8946 8888" },
  { name: "Emergency Hotline", number: "999" },
];
