import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import { constantsService } from "@/services/constants.service";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { userService } from "@/services/user.service";
import { useAuth } from "@/contexts/AuthContext";

const STEPS = [
  { id: 1, title: "Basic Info", description: "Tell us about yourself" },
  { id: 2, title: "Interests", description: "What excites you?" },
  { id: 3, title: "Challenges", description: "How can we help?" },
  { id: 4, title: "Preferences", description: "Communication style" },
];

const PERSONALITY_TYPES = ["Introvert", "Ambivert", "Extrovert"];
const TIME_SLOTS = ["Morning (8am-12pm)", "Afternoon (12pm-5pm)", "Evening (5pm-9pm)", "Night (9pm-12am)"];
const COMM_STYLES = ["Text Chat", "Voice Calls", "Video Calls"];

export default function Onboarding() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [faculties, setFaculties] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [challenges, setChallenges] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    fullName: "",
    studentId: "",
    email: "",
    faculty: "",
    year: "",
    interests: [] as string[],
    aboutYou: "",
    challenges: [] as string[],
    otherChallenge: "",
    personality: "",
    availableDays: [] as string[],
    timeSlots: [] as string[],
    commStyle: [] as string[],
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load constants and user profile in parallel
        const [fac, int, chal, profile] = await Promise.all([
          constantsService.getFaculties(),
          constantsService.getInterests(),
          constantsService.getChallenges(),
          userService.getProfile().catch(() => null),
        ]);
        setFaculties(fac);
        setInterests(int);
        setChallenges(chal);
        
        // Pre-fill form with existing profile data and email from auth
        if (profile) {
          const p = profile.profile || {};
          const userEmail = profile.email || user?.email || "";
          const userName = p.fullName || user?.profile?.fullName || "";
          
          setFormData(prev => ({
            ...prev,
            fullName: userName || prev.fullName,
            email: userEmail, // Email from registration
            studentId: p.studentId || prev.studentId,
            faculty: p.faculty || prev.faculty,
            year: p.year || prev.year,
            interests: p.interests?.length ? p.interests : prev.interests,
            aboutYou: p.aboutYou || prev.aboutYou,
            challenges: p.challenges?.length ? p.challenges : prev.challenges,
            otherChallenge: p.otherChallenge || prev.otherChallenge,
            personality: p.personality || prev.personality,
            availableDays: p.availableDays?.length ? p.availableDays : prev.availableDays,
            timeSlots: p.timeSlots?.length ? p.timeSlots : prev.timeSlots,
            commStyle: p.commStyle?.length ? p.commStyle : prev.commStyle,
          }));
          
          // If onboarding already completed, redirect to dashboard
          if (p.onboardingCompleted) {
            navigate('/dashboard');
            return;
          }
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    };
    loadData();
  }, [navigate, user]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleArrayToggle = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field as keyof typeof prev] as string[]).includes(value)
        ? (prev[field as keyof typeof prev] as string[]).filter((v) => v !== value)
        : [...(prev[field as keyof typeof prev] as string[]), value],
    }));
  };

  const handleNext = () => {
    // Validation for each step
    if (currentStep === 1) {
      if (!formData.faculty || !formData.year) {
        toast({
          title: "Incomplete Information",
          description: "Please select your faculty and year of study",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 2) {
      if (formData.interests.length === 0) {
        toast({
          title: "Incomplete Information",
          description: "Please select at least one interest",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep === 3) {
      if (formData.challenges.length === 0) {
        toast({
          title: "Incomplete Information",
          description: "Please select at least one challenge",
          variant: "destructive",
        });
        return;
      }
    }
    
    if (currentStep < 4) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    // Validate step 4
    if (!formData.personality || formData.availableDays.length === 0 || 
        formData.timeSlots.length === 0 || formData.commStyle.length === 0) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in all fields: personality, availability, and communication style",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Save onboarding data to backend
      await userService.updateProfile({
        fullName: formData.fullName,
        studentId: formData.studentId,
        faculty: formData.faculty,
        year: formData.year,
        interests: formData.interests,
        aboutYou: formData.aboutYou,
        challenges: formData.challenges,
        otherChallenge: formData.otherChallenge,
        personality: formData.personality,
        availableDays: formData.availableDays,
        timeSlots: formData.timeSlots,
        commStyle: formData.commStyle,
      });
      
      toast({
        title: "Profile Created!",
        description: "Finding your perfect mentor match...",
      });
      navigate("/matching");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderProgressBar = () => (
    <div className="mb-6">
      <div className="flex justify-between items-center">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "w-10 h-10 rounded-lg border-2 border-foreground flex items-center justify-center font-display font-bold text-sm transition-all",
                  currentStep > step.id
                    ? "bg-primary text-primary-foreground"
                    : currentStep === step.id
                    ? "bg-foreground text-background"
                    : "bg-background text-foreground"
                )}
              >
                {currentStep > step.id ? <Check size={16} /> : step.id}
              </div>
              <span className="hidden md:block mt-1.5 text-xs font-medium text-center">
                {step.title}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-8 md:w-16 lg:w-20 mx-1.5 rounded-full transition-all",
                  currentStep > step.id ? "bg-primary" : "bg-muted"
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-3 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-xs mb-1">Full Name</label>
        <input
          type="text"
          value={formData.fullName}
          onChange={(e) => handleInputChange("fullName", e.target.value)}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
          placeholder="Enter your full name"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="block font-display font-bold text-xs mb-1">Student ID</label>
          <input
            type="text"
            value={formData.studentId}
            onChange={(e) => handleInputChange("studentId", e.target.value)}
            className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="e.g., 123456"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-xs mb-1">Email</label>
          <input
            type="email"
            value={formData.email}
            readOnly
            disabled
            className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-muted text-muted-foreground cursor-not-allowed text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">Email from registration (cannot be changed)</p>
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-xs mb-1">Faculty</label>
        <select
          value={formData.faculty}
          onChange={(e) => handleInputChange("faculty", e.target.value)}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
        >
          <option value="">Select your faculty</option>
          {faculties.map((faculty) => (
            <option key={faculty} value={faculty}>
              {faculty}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block font-display font-bold text-xs mb-1">Year of Study</label>
        <div className="flex gap-2">
          {["1", "2", "3", "4"].map((year) => (
            <button
              key={year}
              onClick={() => handleInputChange("year", year)}
              className={cn(
                "flex-1 py-2 border-2 border-foreground rounded-lg font-display font-bold text-sm transition-all",
                formData.year === year
                  ? "bg-primary text-primary-foreground shadow-brutal-black"
                  : "bg-background hover:bg-muted"
              )}
            >
              Year {year}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-3 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-xs mb-2">What are you interested in?</label>
        <div className="grid grid-cols-2 gap-2">
          {interests.map((interest) => (
            <button
              key={interest}
              onClick={() => handleArrayToggle("interests", interest)}
              className={cn(
                "p-2 border-2 border-foreground rounded-lg text-xs text-left transition-all",
                formData.interests.includes(interest)
                  ? "bg-primary text-primary-foreground shadow-brutal-lime"
                  : "bg-background hover:bg-muted"
              )}
            >
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-4 h-4 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
                    formData.interests.includes(interest) && "bg-foreground"
                  )}
                >
                  {formData.interests.includes(interest) && (
                    <Check size={10} className="text-background" />
                  )}
                </span>
                <span className="leading-tight">{interest}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-xs mb-1">
          Tell us about yourself
          <span className="text-muted-foreground font-normal ml-2 text-xs">
            ({formData.aboutYou.length}/200)
          </span>
        </label>
        <textarea
          value={formData.aboutYou}
          onChange={(e) => handleInputChange("aboutYou", e.target.value.slice(0, 200))}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm min-h-[70px] resize-none"
          placeholder="Share a bit about your hobbies, goals, and what you're excited about at UPM..."
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-3 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-xs mb-2">
          What challenges are you facing?
        </label>
        <div className="grid grid-cols-2 gap-2">
          {challenges.map((challenge) => (
            <button
              key={challenge}
              onClick={() => handleArrayToggle("challenges", challenge)}
              className={cn(
                "p-2 border-2 border-foreground rounded-lg text-xs text-left transition-all",
                formData.challenges.includes(challenge)
                  ? "bg-hot-pink text-background shadow-brutal-pink"
                  : "bg-background hover:bg-muted"
              )}
            >
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-4 h-4 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
                    formData.challenges.includes(challenge) && "bg-foreground"
                  )}
                >
                  {formData.challenges.includes(challenge) && (
                    <Check size={10} className="text-background" />
                  )}
                </span>
                <span className="leading-tight">{challenge}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-xs mb-1">Other challenges?</label>
        <input
          type="text"
          value={formData.otherChallenge}
          onChange={(e) => handleInputChange("otherChallenge", e.target.value)}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
          placeholder="Tell us anything else you're struggling with..."
        />
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-3 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-xs mb-2">Your personality type</label>
        <div className="flex gap-2">
          {PERSONALITY_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => handleInputChange("personality", type)}
              className={cn(
                "flex-1 py-2 border-2 border-foreground rounded-lg font-display font-bold text-sm transition-all",
                formData.personality === type
                  ? "bg-electric-purple text-background shadow-brutal-purple"
                  : "bg-background hover:bg-muted"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block font-display font-bold text-xs mb-2">When are you available?</label>
        <div className="flex gap-2 mb-2">
          {["Weekdays", "Weekends"].map((day) => (
            <button
              key={day}
              onClick={() => handleArrayToggle("availableDays", day)}
              className={cn(
                "flex-1 py-2 border-2 border-foreground rounded-lg font-display font-bold text-sm transition-all",
                formData.availableDays.includes(day)
                  ? "bg-primary text-primary-foreground shadow-brutal-lime"
                  : "bg-background hover:bg-muted"
              )}
            >
              {day}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              onClick={() => handleArrayToggle("timeSlots", slot)}
              className={cn(
                "py-1.5 px-2 border-2 border-foreground rounded-lg transition-all text-xs",
                formData.timeSlots.includes(slot)
                  ? "bg-bright-yellow text-foreground shadow-brutal-yellow"
                  : "bg-background hover:bg-muted"
              )}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block font-display font-bold text-xs mb-2">
          Preferred communication style
        </label>
        <div className="flex gap-2">
          {COMM_STYLES.map((style) => (
            <button
              key={style}
              onClick={() => handleArrayToggle("commStyle", style)}
              className={cn(
                "flex-1 py-2 border-2 border-foreground rounded-lg text-sm transition-all",
                formData.commStyle.includes(style)
                  ? "bg-foreground text-background"
                  : "bg-background hover:bg-muted"
              )}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* No Navbar - user cannot navigate away during onboarding */}
      {/* Logo Header */}
      <header className="py-4 border-b-3 border-foreground bg-background">
        <div className="container flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary border-2 border-foreground rounded-lg flex items-center justify-center shadow-brutal-black">
              <span className="font-display font-bold text-lg text-primary-foreground">R</span>
            </div>
            <span className="font-display font-bold text-xl">Rekan</span>
          </div>
        </div>
      </header>
      
      <main className="container py-4 pb-6">
        <div className="max-w-xl mx-auto">
          {/* Header */}
          <div className="text-center mb-3">
            <div className="inline-flex items-center gap-1.5 bg-background border-2 border-foreground rounded-full px-3 py-1 shadow-brutal-lime mb-2">
              <Sparkles size={14} className="text-primary" />
              <span className="font-display font-semibold text-xs">
                Step {currentStep} of 4
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-display font-bold mb-1">
              {STEPS[currentStep - 1].title}
            </h1>
            <p className="text-xs text-muted-foreground">
              {STEPS[currentStep - 1].description}
            </p>
          </div>

          {/* Progress Bar */}
          {renderProgressBar()}

          {/* Form Card */}
          <div className="bg-background border-2 border-foreground rounded-xl p-4 shadow-brutal-lime mb-4">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between gap-3">
            <Button
              variant="outline"
              size="default"
              onClick={handleBack}
              disabled={currentStep === 1}
              className={cn("text-sm", currentStep === 1 && "opacity-50")}
            >
              <ArrowLeft size={16} />
              Back
            </Button>
            {currentStep < 4 ? (
              <Button variant="hero" size="default" onClick={handleNext} className="text-sm">
                Next
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button
                variant="hero"
                size="default"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Finding Mentors...
                  </>
                ) : (
                  <>
                    Submit & Find My Mentor
                    <Sparkles size={16} />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
