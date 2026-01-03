import { useState, useRef, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { SUGGESTED_PROMPTS, EMERGENCY_CONTACTS } from "@/data/mockData";
import { PageTransition } from "@/components/layout/PageTransition";
import {
  Send,
  Bot,
  User,
  Map,
  Calendar,
  Heart,
  PartyPopper,
  Building,
  Plus,
  ChevronLeft,
  ChevronRight,
  Globe,
  Mail,
  BookOpen,
  Book,
  
  AlertTriangle,
  Sparkles,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const QUICK_ACTIONS = [
  { icon: Map, label: "Campus Map", color: "bg-primary" },
  { icon: Calendar, label: "Calendar", color: "bg-hot-pink" },
  { icon: Heart, label: "Wellness", color: "bg-electric-purple" },
  { icon: PartyPopper, label: "Events", color: "bg-bright-yellow" },
  { icon: Building, label: "Services", color: "bg-primary" },
];

const AI_RESPONSES: Record<string, string> = {
  "where is the library": "The Sultan Abdul Samad Library is located at the heart of UPM's main campus. From the main gate, head straight along Persiaran Universiti, pass the Chancellor's Hall (Dewan Canselor), and you'll see the iconic library building on your left.\n\n**Opening Hours:**\n- Monday-Friday: 8am - 10pm\n- Saturday-Sunday: 9am - 6pm\n\nThe library has 6 floors with quiet study zones, group discussion rooms, and a 24-hour reading room during exam periods. Don't forget your student ID to access the facilities!",
  "how do i register for courses": "Course registration at UPM is done through the **Academic Information System (AIS)**. Here's a quick guide:\n\n1. Log in to AIS at ais.upm.edu.my\n2. Navigate to 'Course Registration'\n3. Select your semester\n4. Search and add courses\n5. Submit and wait for advisor approval\n\n**Important Dates:**\n- Registration opens: First week of semester\n- Add/Drop period: First 2 weeks\n\nTip: Have a backup list ready as popular courses fill up fast! If you're having trouble, visit the Student Affairs office in the Admin Building.",
  "i'm feeling stressed about exams": "I'm sorry you're feeling stressed – exam pressure is real, and you're not alone in this. Here are some things that might help:\n\n**Immediate Relief:**\n- Take a 10-minute break right now\n- Try the 4-7-8 breathing technique\n- Go for a short walk outside\n\n**Study Strategies:**\n- Break your studying into 25-minute chunks (Pomodoro)\n- Focus on understanding, not memorizing\n- Form a study group for support\n\n**Campus Resources:**\n- **Counseling Center**: Free confidential support\n- **Peer Support Groups**: Meet others going through the same thing\n- **Health Center**: If stress is affecting your physical health\n\nRemember: Your worth isn't defined by your grades. Would you like me to help you find a study plan or connect with counseling services?",
  "default": "I'd be happy to help with that! At UPM, there are many resources available to support you. Could you tell me more specifically what you're looking for? I can help with:\n\n- Campus navigation and facilities\n- Academic procedures and registration\n- Student services and support\n- Events and activities\n- Mental health resources\n\nJust ask, and I'll point you in the right direction!",
};

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    for (const [key, response] of Object.entries(AI_RESPONSES)) {
      if (key !== "default" && lowerMessage.includes(key)) {
        return response;
      }
    }
    return AI_RESPONSES.default;
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: getAIResponse(text),
      timestamp: new Date(),
    };

    setIsTyping(false);
    setMessages((prev) => [...prev, aiMessage]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside
          className={cn(
            "bg-background border-r-4 border-foreground transition-all duration-300 flex-col",
            "hidden md:flex",
            leftSidebarOpen ? "md:w-72" : "md:w-0"
          )}
        >
          {leftSidebarOpen && (
            <div className="p-6 flex flex-col h-full">
              {/* Bot Header */}
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-electric-purple border-3 border-foreground flex items-center justify-center shadow-brutal-purple">
                  <Bot size={24} className="text-background" />
                </div>
                <div>
                  <h2 className="font-display font-bold">UPM Assistant</h2>
                  <span className="text-sm text-muted-foreground">Always online</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mb-8">
                <h3 className="font-display font-bold text-sm uppercase tracking-wide mb-4">
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.label}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-foreground hover:bg-muted transition-colors"
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          action.color
                        )}
                      >
                        <action.icon size={16} className="text-foreground" />
                      </div>
                      <span className="font-medium">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* New Chat Button */}
              <Button variant="hero" className="mt-auto">
                <Plus size={18} />
                New Conversation
              </Button>
            </div>
          )}
        </aside>

        {/* Toggle Left */}
        <button
          onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
          className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-6 h-16 bg-foreground text-background items-center justify-center rounded-r-lg hover:bg-foreground/80 transition-colors"
          style={{ left: leftSidebarOpen ? "288px" : "0" }}
        >
          {leftSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto px-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-electric-purple border-4 border-foreground flex items-center justify-center shadow-brutal-purple mb-6 animate-bounce-subtle">
                  <Sparkles size={28} className="text-background md:w-9 md:h-9" />
                </div>
                <h2 className="text-display-4 md:text-display-3 font-display text-center mb-4">
                  Hi! I'm your UPM AI Companion
                </h2>
                <p className="text-base md:text-lg text-muted-foreground text-center mb-8">
                  Ask me anything about campus life, academics, or student resources. 
                  I'm here to help 24/7!
                </p>
                
                {/* Suggested Prompts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="p-3 md:p-4 bg-background border-3 border-foreground rounded-xl text-left font-medium text-sm md:text-base hover:bg-primary hover:shadow-brutal-lime transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto space-y-6">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-4",
                      message.role === "user" && "flex-row-reverse"
                    )}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl border-2 border-foreground flex items-center justify-center flex-shrink-0",
                        message.role === "user"
                          ? "bg-primary"
                          : "bg-electric-purple"
                      )}
                    >
                      {message.role === "user" ? (
                        <User size={18} />
                      ) : (
                        <Bot size={18} className="text-background" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "max-w-[80%] p-4 rounded-xl border-3 border-foreground",
                        message.role === "user"
                          ? "bg-primary shadow-brutal-lime"
                          : "bg-background shadow-brutal-purple"
                      )}
                    >
                      <div className="prose prose-sm">
                        {message.content.split("\n").map((line, i) => (
                          <p key={i} className={cn(i > 0 && "mt-2")}>
                            {line.startsWith("**") ? (
                              <strong>{line.replace(/\*\*/g, "")}</strong>
                            ) : line.startsWith("- ") ? (
                              <span className="block ml-4">{line}</span>
                            ) : (
                              line
                            )}
                          </p>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground mt-2 block">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl border-2 border-foreground bg-electric-purple flex items-center justify-center">
                      <Bot size={18} className="text-background" />
                    </div>
                    <div className="bg-background border-3 border-foreground rounded-xl p-4 shadow-brutal-purple">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-foreground rounded-full animate-bounce" />
                        <span className="w-2 h-2 bg-foreground rounded-full animate-bounce delay-100" />
                        <span className="w-2 h-2 bg-foreground rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 border-t-4 border-foreground bg-background">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-6 py-4 border-3 border-foreground rounded-xl bg-cream focus:ring-2 focus:ring-primary focus:outline-none font-medium text-lg"
                />
                <Button
                  type="submit"
                  variant="hero"
                  size="lg"
                  disabled={!input.trim() || isTyping}
                  className="px-6"
                >
                  {isTyping ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <Send size={24} />
                  )}
                </Button>
              </div>
            </form>
          </div>
        </main>

        {/* Toggle Right */}
        <button
          onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
          className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-6 h-16 bg-foreground text-background items-center justify-center rounded-l-lg hover:bg-foreground/80 transition-colors"
          style={{ right: rightSidebarOpen ? "288px" : "0" }}
        >
          {rightSidebarOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {/* Right Sidebar */}
        <aside
          className={cn(
            "hidden lg:block bg-background border-l-4 border-foreground transition-all duration-300",
            rightSidebarOpen ? "w-72" : "w-0"
          )}
        >
          {rightSidebarOpen && (
            <div className="p-6 space-y-6">
              {/* Quick Links */}
              <div className="brutal-card">
                <h3 className="font-display font-bold mb-4">Quick Links</h3>
                <div className="space-y-2">
                  <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Globe size={18} className="text-primary" />
                    <span className="font-medium">UPM Portal</span>
                  </a>
                  <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Mail size={18} className="text-hot-pink" />
                    <span className="font-medium">Student Email</span>
                  </a>
                  <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                    <BookOpen size={18} className="text-electric-purple" />
                    <span className="font-medium">Course Registration</span>
                  </a>
                  <a href="#" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                    <Book size={18} className="text-bright-yellow" />
                    <span className="font-medium">Library Catalog</span>
                  </a>
                </div>
              </div>

              {/* Emergency Contacts */}
              <div className="brutal-card-pink">
                <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle size={18} />
                  Emergency
                </h3>
                <div className="space-y-3">
                  {EMERGENCY_CONTACTS.map((contact) => (
                    <div key={contact.name} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{contact.name}</span>
                      <a
                        href={`tel:${contact.number}`}
                        className="font-display font-bold text-hot-pink hover:underline"
                      >
                        {contact.number}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
      </div>
    </PageTransition>
  );
}
