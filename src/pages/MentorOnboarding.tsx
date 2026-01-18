import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Check, Loader2, Upload, GraduationCap } from "lucide-react";
import { constantsService } from "@/services/constants.service";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { userService } from "@/services/user.service";
import { useAuth } from "@/contexts/AuthContext";

const STEPS = [
  { id: 1, title: "Basic Info", description: "Tell us about yourself" },
  { id: 2, title: "Expertise", description: "What can you teach?" },
  { id: 3, title: "Availability", description: "When can you mentor?" },
  { id: 4, title: "Your Story", description: "Share your journey" },
  { id: 5, title: "Agreement", description: "Confirm your commitment" },
];

const EXPERTISE_AREAS = [
  "Academic Support",
  "Campus Navigation",
  "Mental Health & Wellness",
  "Career Planning & Internships",
  "Study Strategies",
  "Social Integration",
  "Cultural Adjustment",
  "Financial Management",
  "Time Management",
  "Student Organizations",
];

const MEETING_LOCATIONS = ["Virtual (Zoom/Google Meet)", "Campus (Library, Café, Study Rooms)", "Flexible"];
const COMMITMENT_LEVELS = ["Casual (1-2 hours/week)", "Moderate (3-4 hours/week)", "Dedicated (5+ hours/week)"];
const MENTEE_CAPACITY = ["1-2 mentees", "3-4 mentees", "5+ mentees"];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMES = ["Morning", "Afternoon", "Evening"];

export default function MentorOnboarding() {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [faculties, setFaculties] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    fullName: "",
    studentId: "",
    email: "",
    faculty: "",
    year: "",
    program: "",
    phone: "",
    expertise: [] as string[],
    mentoringApproach: "",
    profilePhoto: null as File | null,
    availability: {} as Record<string, string[]>,
    meetingLocations: [] as string[],
    commitment: "",
    menteeCapacity: "",
    whyMentor: "",
    challengeOvercome: "",
    goodMentor: "",
    motto: "",
    guidelinesRead: false,
    codeOfConduct: false,
    backgroundCheck: false,
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const loadFaculties = async () => {
      try {
        const fac = await constantsService.getFaculties();
        setFaculties(fac);
      } catch (error) {
        console.error('Failed to load faculties:', error);
      }
    };
    loadFaculties();
  }, []);

  const handleInputChange = (field: string, value: string | boolean | File | null) => {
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

  const handleAvailabilityToggle = (day: string, time: string) => {
    setFormData((prev) => {
      const current = prev.availability[day] || [];
      const updated = current.includes(time)
        ? current.filter((t) => t !== time)
        : [...current, time];
      return { ...prev, availability: { ...prev.availability, [day]: updated } };
    });
  };

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    // Validate final step
    if (!formData.guidelinesRead || !formData.codeOfConduct) {
      toast({
        title: "Agreement Required",
        description: "Please read and agree to the guidelines and code of conduct.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Save mentor onboarding data to backend
      await userService.updateProfile({
        fullName: formData.fullName,
        studentId: formData.studentId,
        faculty: formData.faculty,
        year: formData.year,
        program: formData.program,
        phoneNumber: formData.phone,
        expertise: formData.expertise,
        mentoringApproach: formData.mentoringApproach,
        availability: formData.availability,
        meetingLocations: formData.meetingLocations,
        commitment: formData.commitment,
        menteeCapacity: formData.menteeCapacity,
        whyMentor: formData.whyMentor,
        challengeOvercome: formData.challengeOvercome,
        goodMentor: formData.goodMentor,
        motto: formData.motto,
      });

      toast({
        title: "Profile Created!",
        description: "Finding mentees who need your guidance...",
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
                  "w-9 h-9 rounded-lg border-2 border-foreground flex items-center justify-center font-display font-bold text-sm transition-all",
                  currentStep > step.id
                    ? "bg-primary text-primary-foreground"
                    : currentStep === step.id
                    ? "bg-foreground text-background"
                    : "bg-background text-foreground"
                )}
              >
                {currentStep > step.id ? <Check size={14} /> : step.id}
              </div>
              <span className="hidden lg:block mt-1 text-[10px] font-medium text-center max-w-[60px]">
                {step.title}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-6 md:w-10 lg:w-14 mx-1 rounded-full transition-all",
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
    <div className="space-y-4 animate-fade-in">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Full Name</label>
          <input
            type="text"
            value={formData.fullName}
            onChange={(e) => handleInputChange("fullName", e.target.value)}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="Enter your full name"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Student ID</label>
          <input
            type="text"
            value={formData.studentId}
            onChange={(e) => handleInputChange("studentId", e.target.value)}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="e.g., 123456"
          />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="your.email@student.upm.edu.my"
          />
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Phone (Optional)</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleInputChange("phone", e.target.value)}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="+60 12-345 6789"
          />
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">Faculty</label>
        <select
          value={formData.faculty}
          onChange={(e) => handleInputChange("faculty", e.target.value)}
          className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
        >
          <option value="">Select your faculty</option>
          {faculties.map((faculty) => (
            <option key={faculty} value={faculty}>{faculty}</option>
          ))}
        </select>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Year of Study</label>
          <div className="flex gap-2">
            {["2", "3", "4", "Postgrad"].map((year) => (
              <button
                key={year}
                onClick={() => handleInputChange("year", year)}
                className={cn(
                  "flex-1 py-2 border-2 border-foreground rounded-lg font-display font-bold text-xs transition-all",
                  formData.year === year
                    ? "bg-primary text-primary-foreground shadow-brutal-black"
                    : "bg-background hover:bg-muted"
                )}
              >
                {year === "Postgrad" ? "Post" : `Y${year}`}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-1.5">Program/Major</label>
          <input
            type="text"
            value={formData.program}
            onChange={(e) => handleInputChange("program", e.target.value)}
            className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
            placeholder="e.g., Bachelor of Computer Science"
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-sm mb-2">Areas of Expertise</label>
        <div className="grid grid-cols-2 gap-2">
          {EXPERTISE_AREAS.map((area) => (
            <button
              key={area}
              onClick={() => handleArrayToggle("expertise", area)}
              className={cn(
                "p-2 border-2 border-foreground rounded-lg text-xs text-left transition-all",
                formData.expertise.includes(area)
                  ? "bg-primary text-primary-foreground shadow-brutal-lime"
                  : "bg-background hover:bg-muted"
              )}
            >
              <span className="flex items-center gap-2">
                <span className={cn(
                  "w-4 h-4 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
                  formData.expertise.includes(area) && "bg-foreground"
                )}>
                  {formData.expertise.includes(area) && <Check size={10} className="text-background" />}
                </span>
                <span className="leading-tight">{area}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">
          Describe your mentoring approach
          <span className="text-muted-foreground font-normal ml-2 text-xs">({formData.mentoringApproach.length}/200)</span>
        </label>
        <textarea
          value={formData.mentoringApproach}
          onChange={(e) => handleInputChange("mentoringApproach", e.target.value.slice(0, 200))}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm min-h-[70px] resize-none"
          placeholder="How do you approach mentoring? What's your style?"
        />
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">Profile Photo</label>
        <div className="border-2 border-dashed border-foreground rounded-lg p-4 text-center bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
          <Upload size={24} className="mx-auto mb-2 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">Click to upload or drag & drop</p>
          <p className="text-[10px] text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-sm mb-2">Weekly Availability</label>
        <div className="border-2 border-foreground rounded-lg overflow-hidden">
          <div className="grid grid-cols-8 text-xs">
            <div className="p-2 bg-muted font-bold"></div>
            {DAYS.map((day) => (
              <div key={day} className="p-2 bg-muted font-bold text-center border-l border-foreground">{day}</div>
            ))}
          </div>
          {TIMES.map((time) => (
            <div key={time} className="grid grid-cols-8 border-t border-foreground">
              <div className="p-2 text-xs font-medium bg-muted/50">{time}</div>
              {DAYS.map((day) => (
                <button
                  key={`${day}-${time}`}
                  onClick={() => handleAvailabilityToggle(day, time)}
                  className={cn(
                    "p-2 border-l border-foreground transition-all",
                    (formData.availability[day] || []).includes(time)
                      ? "bg-primary"
                      : "bg-background hover:bg-muted"
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-2">Meeting Locations</label>
        <div className="space-y-2">
          {MEETING_LOCATIONS.map((loc) => (
            <button
              key={loc}
              onClick={() => handleArrayToggle("meetingLocations", loc)}
              className={cn(
                "w-full p-2.5 border-2 border-foreground rounded-lg text-sm text-left transition-all flex items-center gap-2",
                formData.meetingLocations.includes(loc)
                  ? "bg-electric-purple text-background shadow-brutal-purple"
                  : "bg-background hover:bg-muted"
              )}
            >
              <span className={cn(
                "w-4 h-4 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
                formData.meetingLocations.includes(loc) && "bg-foreground"
              )}>
                {formData.meetingLocations.includes(loc) && <Check size={10} className="text-background" />}
              </span>
              {loc}
            </button>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block font-display font-bold text-sm mb-2">Commitment Level</label>
          {COMMITMENT_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => handleInputChange("commitment", level)}
              className={cn(
                "w-full p-2 mb-2 border-2 border-foreground rounded-lg text-xs text-left transition-all",
                formData.commitment === level
                  ? "bg-primary text-primary-foreground shadow-brutal-lime"
                  : "bg-background hover:bg-muted"
              )}
            >
              {level}
            </button>
          ))}
        </div>
        <div>
          <label className="block font-display font-bold text-sm mb-2">Mentee Capacity</label>
          {MENTEE_CAPACITY.map((cap) => (
            <button
              key={cap}
              onClick={() => handleInputChange("menteeCapacity", cap)}
              className={cn(
                "w-full p-2 mb-2 border-2 border-foreground rounded-lg text-xs text-left transition-all",
                formData.menteeCapacity === cap
                  ? "bg-hot-pink text-background shadow-brutal-pink"
                  : "bg-background hover:bg-muted"
              )}
            >
              {cap}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-4 animate-fade-in">
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">
          Why do you want to be a mentor?
          <span className="text-muted-foreground font-normal ml-2 text-xs">({formData.whyMentor.length}/250)</span>
        </label>
        <textarea
          value={formData.whyMentor}
          onChange={(e) => handleInputChange("whyMentor", e.target.value.slice(0, 250))}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm min-h-[80px] resize-none"
          placeholder="Share your motivation for wanting to help other students..."
        />
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">
          Share a challenge you overcame as a student
          <span className="text-muted-foreground font-normal ml-2 text-xs">({formData.challengeOvercome.length}/200)</span>
        </label>
        <textarea
          value={formData.challengeOvercome}
          onChange={(e) => handleInputChange("challengeOvercome", e.target.value.slice(0, 200))}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm min-h-[70px] resize-none"
          placeholder="What difficulty did you face and how did you overcome it?"
        />
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">
          What makes you a good mentor?
          <span className="text-muted-foreground font-normal ml-2 text-xs">({formData.goodMentor.length}/150)</span>
        </label>
        <textarea
          value={formData.goodMentor}
          onChange={(e) => handleInputChange("goodMentor", e.target.value.slice(0, 150))}
          className="w-full px-3 py-2 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm min-h-[60px] resize-none"
          placeholder="What qualities make you suited to mentor others?"
        />
      </div>
      <div>
        <label className="block font-display font-bold text-sm mb-1.5">Personal Motto (Optional)</label>
        <input
          type="text"
          value={formData.motto}
          onChange={(e) => handleInputChange("motto", e.target.value)}
          className="w-full px-3 py-2.5 border-2 border-foreground rounded-lg bg-background focus:ring-2 focus:ring-primary focus:outline-none text-sm"
          placeholder="A quote or motto that inspires you..."
        />
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-muted/50 border-2 border-foreground rounded-lg p-4 max-h-40 overflow-y-auto">
        <h3 className="font-display font-bold text-sm mb-2">Mentoring Guidelines</h3>
        <ul className="text-xs space-y-2 text-muted-foreground">
          <li>• Respond to mentee messages within 24 hours</li>
          <li>• Meet regularly (minimum once every 2 weeks)</li>
          <li>• Maintain strict confidentiality of mentee information</li>
          <li>• Report any concerns to the coordinator immediately</li>
          <li>• Treat all mentees with respect and professionalism</li>
          <li>• Provide supportive and constructive feedback</li>
          <li>• Refer mentees to appropriate resources when needed</li>
          <li>• Complete required training modules</li>
        </ul>
      </div>
      <div className="space-y-3">
        <button
          onClick={() => handleInputChange("guidelinesRead", !formData.guidelinesRead)}
          className={cn(
            "w-full p-3 border-2 border-foreground rounded-lg text-sm text-left transition-all flex items-center gap-3",
            formData.guidelinesRead ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
          )}
        >
          <span className={cn(
            "w-5 h-5 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
            formData.guidelinesRead && "bg-foreground"
          )}>
            {formData.guidelinesRead && <Check size={12} className="text-background" />}
          </span>
          I have read and understood the mentoring guidelines
        </button>
        <button
          onClick={() => handleInputChange("codeOfConduct", !formData.codeOfConduct)}
          className={cn(
            "w-full p-3 border-2 border-foreground rounded-lg text-sm text-left transition-all flex items-center gap-3",
            formData.codeOfConduct ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
          )}
        >
          <span className={cn(
            "w-5 h-5 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
            formData.codeOfConduct && "bg-foreground"
          )}>
            {formData.codeOfConduct && <Check size={12} className="text-background" />}
          </span>
          I agree to the Code of Conduct
        </button>
        <button
          onClick={() => handleInputChange("backgroundCheck", !formData.backgroundCheck)}
          className={cn(
            "w-full p-3 border-2 border-foreground rounded-lg text-sm text-left transition-all flex items-center gap-3",
            formData.backgroundCheck ? "bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
          )}
        >
          <span className={cn(
            "w-5 h-5 rounded border-2 border-foreground flex items-center justify-center flex-shrink-0",
            formData.backgroundCheck && "bg-foreground"
          )}>
            {formData.backgroundCheck && <Check size={12} className="text-background" />}
          </span>
          I consent to a background check (if applicable)
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <main className="container py-6 pb-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-1.5 bg-background border-2 border-foreground rounded-full px-3 py-1.5 shadow-brutal-purple mb-3">
              <GraduationCap size={14} className="text-electric-purple" />
              <span className="font-display font-semibold text-xs">Mentor Application</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-display font-bold mb-1">{STEPS[currentStep - 1].title}</h1>
            <p className="text-sm text-muted-foreground">{STEPS[currentStep - 1].description}</p>
          </div>

          {renderProgressBar()}

          <div className="bg-background border-2 border-foreground rounded-xl p-5 md:p-6 shadow-brutal-purple mb-5">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
            {currentStep === 4 && renderStep4()}
            {currentStep === 5 && renderStep5()}
          </div>

          <div className="flex justify-between gap-3">
            <Button variant="outline" size="default" onClick={handleBack} disabled={currentStep === 1} className={cn("text-sm", currentStep === 1 && "opacity-50")}>
              <ArrowLeft size={16} />
              Back
            </Button>
            {currentStep < 5 ? (
              <Button variant="purple" size="default" onClick={handleNext} className="text-sm">
                Next
                <ArrowRight size={16} />
              </Button>
            ) : (
              <Button
                variant="purple"
                size="default"
                onClick={handleSubmit}
                disabled={isSubmitting || !formData.guidelinesRead || !formData.codeOfConduct}
                className="text-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <GraduationCap size={16} />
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
