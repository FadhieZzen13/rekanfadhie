import { logger } from '../utils/logger';

export class ConstantsService {
  getFaculties() {
    return [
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
  }

  getInterests() {
    return [
      "Academic Excellence",
      "Social Life & Events",
      "Sports & Fitness",
      "Arts & Culture",
      "Career Planning",
      "Mental Wellness & Balance",
    ];
  }

  getChallenges() {
    return [
      "Homesickness",
      "Academic Pressure",
      "Language Barriers",
      "Time Management",
      "Making Friends",
      "Finding Campus Resources",
      "Financial Concerns",
    ];
  }

  getSuggestedPrompts() {
    return [
      "Where is the library?",
      "How do I register for courses?",
      "I'm feeling stressed about exams",
      "What events are happening this week?",
      "Tell me about student organizations",
      "Campus food recommendations",
    ];
  }

  getEmergencyContacts() {
    return [
      { name: "Campus Security", number: "03-8946 6666" },
      { name: "Health Center", number: "03-8946 7777" },
      { name: "Counseling Services", number: "03-8946 8888" },
      { name: "Emergency Hotline", number: "999" },
    ];
  }

  getQuickLinks() {
    return [
      { name: "UPM Portal", url: "https://portal.upm.edu.my", icon: "Globe" },
      { name: "Student Email", url: "https://mail.google.com", icon: "Mail" },
      { name: "Course Registration", url: "https://portal.upm.edu.my/emas", icon: "BookOpen" },
      { name: "Library Catalog", url: "https://lib.upm.edu.my", icon: "Book" },
    ];
  }

  getAllConstants() {
    logger.info('Fetching all application constants');
    
    return {
      faculties: this.getFaculties(),
      interests: this.getInterests(),
      challenges: this.getChallenges(),
      suggestedPrompts: this.getSuggestedPrompts(),
      emergencyContacts: this.getEmergencyContacts(),
      quickLinks: this.getQuickLinks(),
    };
  }
}

export const constantsService = new ConstantsService();
