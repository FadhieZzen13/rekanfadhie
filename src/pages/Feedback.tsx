import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
// Progress is not currently used; remove or re-add when needed.
import { 
  Star, 
  Check, 
  MessageSquare, 
  ThumbsUp, 
  Clock, 
  Users,
  Target,
  BookOpen,
  Heart,
  Sparkles,
  Award
} from "lucide-react";

const POSITIVE_ASPECTS = [
  { id: "communication", label: "Great communication", icon: MessageSquare },
  { id: "advice", label: "Helpful advice", icon: ThumbsUp },
  { id: "availability", label: "Good availability", icon: Clock },
  { id: "supportive", label: "Supportive attitude", icon: Heart },
  { id: "guidance", label: "Clear guidance", icon: Target },
  { id: "resources", label: "Shares useful resources", icon: BookOpen },
  { id: "listener", label: "Good listener", icon: Users },
  { id: "relatable", label: "Relatable experiences", icon: Sparkles }
];

const IMPROVEMENT_AREAS = [
  { id: "response", label: "Response time" },
  { id: "frequency", label: "Meeting frequency" },
  { id: "specific", label: "More specific advice needed" },
  { id: "preparation", label: "Better preparation" },
  { id: "structured", label: "More structured sessions" },
  { id: "followup", label: "Follow-up on action items" }
];

const IMPACT_OPTIONS = [
  "Improved academic performance",
  "Better campus navigation",
  "Increased confidence",
  "Expanded network",
  "Clearer career goals",
  "Better time management",
  "Feeling more supported",
  "Made new friends"
];

const Feedback = () => {
  const [step, setStep] = useState(1);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedPositives, setSelectedPositives] = useState<string[]>([]);
  const [selectedImprovements, setSelectedImprovements] = useState<string[]>([]);
  const [improvementSuggestion, setImprovementSuggestion] = useState("");
  const [selectedImpacts, setSelectedImpacts] = useState<string[]>([]);
  const [detailedFeedback, setDetailedFeedback] = useState("");
  const [privacyOption, setPrivacyOption] = useState<"share" | "anonymous" | "private">("share");
  const [recommendMentor, setRecommendMentor] = useState<boolean | null>(null);
  const [recommendPlatform, setRecommendPlatform] = useState<boolean | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const getRatingLabel = () => {
    switch (rating) {
      case 1: return "Poor";
      case 2: return "Fair";
      case 3: return "Good";
      case 4: return "Very Good";
      case 5: return "Excellent";
      default: return "Select a rating";
    }
  };

  const toggleSelection = (id: string, selected: string[], setSelected: (val: string[]) => void) => {
    setSelected(
      selected.includes(id) 
        ? selected.filter(s => s !== id)
        : [...selected, id]
    );
  };

  const handleSubmit = () => {
    setShowSuccess(true);
  };

  const progress = (step / 7) * 100;

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-8 border-4 border-foreground bg-brand-lime shadow-brutal-lg animate-scale-in">
            <div className="w-20 h-20 mx-auto border-4 border-foreground rounded-full bg-background flex items-center justify-center mb-6 animate-bounce">
              <Check className="w-10 h-10 text-brand-purple" />
            </div>
            <h1 className="text-3xl font-black mb-4">Thank You for Your Feedback!</h1>
            <p className="text-muted-foreground mb-6">
              Your input helps us build a better community for all students.
            </p>
            <div className="p-4 border-3 border-foreground bg-background mb-6">
              <div className="flex items-center justify-center gap-2">
                <Award className="w-6 h-6 text-brand-yellow" />
                <span className="font-bold text-lg">+50 rekan points earned!</span>
              </div>
            </div>
            <Link to="/dashboard">
              <Button className="brutal-btn bg-brand-purple text-white w-full">
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-4xl md:text-5xl font-black mb-2">Share Your Experience</h1>
            <p className="text-lg text-muted-foreground">
              Your feedback helps us improve the rekan experience
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm mb-2">
              <span>Step {step} of 7</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="h-4 border-3 border-foreground bg-background">
              <div 
                className="h-full bg-brand-lime transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Step 1: Rating */}
          {step === 1 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-lime animate-fade-in">
              <h2 className="text-2xl font-black mb-6 text-center">Rate Your Experience</h2>
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="p-2 transition-transform hover:scale-110"
                  >
                    <Star 
                      className={`w-12 h-12 stroke-foreground stroke-2 ${
                        star <= (hoveredRating || rating) 
                          ? 'fill-brand-yellow' 
                          : 'fill-background'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-xl font-bold">{getRatingLabel()}</p>
              <div className="flex justify-end mt-8">
                <Button 
                  onClick={() => setStep(2)} 
                  disabled={rating === 0}
                  className="brutal-btn bg-brand-lime"
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Positive Aspects */}
          {step === 2 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-pink animate-fade-in">
              <h2 className="text-2xl font-black mb-6">What's Going Well?</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {POSITIVE_ASPECTS.map((aspect) => {
                  const Icon = aspect.icon;
                  const isSelected = selectedPositives.includes(aspect.id);
                  return (
                    <button
                      key={aspect.id}
                      onClick={() => toggleSelection(aspect.id, selectedPositives, setSelectedPositives)}
                      className={`p-4 border-3 border-foreground text-left transition-all ${
                        isSelected 
                          ? 'bg-brand-pink shadow-brutal-sm' 
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      <Icon className="w-6 h-6 mb-2" />
                      <span className="text-sm font-bold">{aspect.label}</span>
                      {isSelected && <Check className="w-4 h-4 absolute top-2 right-2" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between mt-8">
                <Button onClick={() => setStep(1)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={() => setStep(3)} className="brutal-btn bg-brand-lime">
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Improvements */}
          {step === 3 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-purple animate-fade-in">
              <h2 className="text-2xl font-black mb-6">What Could Improve?</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                {IMPROVEMENT_AREAS.map((area) => {
                  const isSelected = selectedImprovements.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      onClick={() => toggleSelection(area.id, selectedImprovements, setSelectedImprovements)}
                      className={`p-4 border-3 border-foreground text-left transition-all ${
                        isSelected 
                          ? 'bg-brand-purple text-white shadow-brutal-sm' 
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      <span className="text-sm font-bold">{area.label}</span>
                      {isSelected && <Check className="w-4 h-4 inline ml-2" />}
                    </button>
                  );
                })}
              </div>
              <Textarea
                value={improvementSuggestion}
                onChange={(e) => setImprovementSuggestion(e.target.value)}
                placeholder="Any specific suggestions? (optional)"
                className="border-3 border-foreground"
              />
              <div className="flex justify-between mt-8">
                <Button onClick={() => setStep(2)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={() => setStep(4)} className="brutal-btn bg-brand-lime">
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Impact */}
          {step === 4 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-lime animate-fade-in">
              <h2 className="text-2xl font-black mb-6">How has this mentorship helped you?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {IMPACT_OPTIONS.map((impact) => {
                  const isSelected = selectedImpacts.includes(impact);
                  return (
                    <label
                      key={impact}
                      className={`p-4 border-3 border-foreground cursor-pointer transition-all flex items-center gap-3 ${
                        isSelected 
                          ? 'bg-brand-lime shadow-brutal-sm' 
                          : 'bg-background hover:bg-muted'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelection(impact, selectedImpacts, setSelectedImpacts)}
                        className="w-5 h-5"
                      />
                      <span className="font-medium">{impact}</span>
                    </label>
                  );
                })}
              </div>
              <div className="flex justify-between mt-8">
                <Button onClick={() => setStep(3)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={() => setStep(5)} className="brutal-btn bg-brand-lime">
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 5: Detailed Feedback */}
          {step === 5 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-pink animate-fade-in">
              <h2 className="text-2xl font-black mb-6">Share your detailed thoughts</h2>
              <Textarea
                value={detailedFeedback}
                onChange={(e) => setDetailedFeedback(e.target.value)}
                placeholder="Tell us about your mentorship experience..."
                className="border-3 border-foreground min-h-[200px]"
                maxLength={1500}
              />
              <div className="text-right text-sm text-muted-foreground mt-2">
                {detailedFeedback.length}/1500 characters
              </div>
              <div className="flex justify-between mt-8">
                <Button onClick={() => setStep(4)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={() => setStep(6)} className="brutal-btn bg-brand-lime">
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 6: Privacy */}
          {step === 6 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-purple animate-fade-in">
              <h2 className="text-2xl font-black mb-6">Privacy Options</h2>
              <div className="space-y-3">
                {[
                  { value: "share", label: "Share with mentor/mentee", desc: "Helps them improve" },
                  { value: "anonymous", label: "Anonymous feedback", desc: "Admin only sees" },
                  { value: "private", label: "Private", desc: "For platform improvement only" }
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`p-4 border-3 border-foreground cursor-pointer transition-all flex items-start gap-3 ${
                      privacyOption === option.value 
                        ? 'bg-brand-purple text-white shadow-brutal-sm' 
                        : 'bg-background hover:bg-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="privacy"
                      checked={privacyOption === option.value}
                      onChange={() => setPrivacyOption(option.value as typeof privacyOption)}
                      className="w-5 h-5 mt-0.5"
                    />
                    <div>
                      <span className="font-bold">{option.label}</span>
                      <p className={`text-sm ${privacyOption === option.value ? 'text-white/80' : 'text-muted-foreground'}`}>
                        {option.desc}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex justify-between mt-8">
                <Button onClick={() => setStep(5)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={() => setStep(7)} className="brutal-btn bg-brand-lime">
                  Next
                </Button>
              </div>
            </div>
          )}

          {/* Step 7: Recommendation */}
          {step === 7 && (
            <div className="border-4 border-foreground p-8 shadow-brutal-lime animate-fade-in">
              <h2 className="text-2xl font-black mb-6">Would you recommend?</h2>
              
              <div className="space-y-6">
                <div className="p-4 border-3 border-foreground">
                  <p className="font-bold mb-3">Would you recommend Sarah as a mentor?</p>
                  <div className="flex gap-4">
                    <button
                      onClick={() => setRecommendMentor(true)}
                      className={`flex-1 p-3 border-3 border-foreground font-bold transition-all ${
                        recommendMentor === true ? 'bg-green-400 shadow-brutal-sm' : 'hover:bg-muted'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setRecommendMentor(false)}
                      className={`flex-1 p-3 border-3 border-foreground font-bold transition-all ${
                        recommendMentor === false ? 'bg-red-400 shadow-brutal-sm' : 'hover:bg-muted'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                <div className="p-4 border-3 border-foreground">
                  <p className="font-bold mb-3">Would you recommend rekan to other students?</p>
                  <div className="flex gap-4">
                    <button
                      onClick={() => setRecommendPlatform(true)}
                      className={`flex-1 p-3 border-3 border-foreground font-bold transition-all ${
                        recommendPlatform === true ? 'bg-green-400 shadow-brutal-sm' : 'hover:bg-muted'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setRecommendPlatform(false)}
                      className={`flex-1 p-3 border-3 border-foreground font-bold transition-all ${
                        recommendPlatform === false ? 'bg-red-400 shadow-brutal-sm' : 'hover:bg-muted'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-8">
                <Button onClick={() => setStep(6)} variant="outline" className="border-3 border-foreground">
                  Back
                </Button>
                <Button onClick={handleSubmit} className="brutal-btn bg-brand-lime flex-1">
                  Submit Feedback
                </Button>
                <Button variant="outline" className="border-3 border-foreground">
                  Save as Draft
                </Button>
              </div>
              <button className="w-full text-center mt-4 text-muted-foreground hover:text-foreground">
                Skip for Now
              </button>
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Feedback;
