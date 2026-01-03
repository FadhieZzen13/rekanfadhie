import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { MENTORS } from "@/data/mockData";
import { PageTransition } from "@/components/layout/PageTransition";
import { 
  Search, 
  Send, 
  Paperclip, 
  Smile, 
  Video, 
  Phone, 
  Calendar, 
  MoreVertical,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Target,
  User,
  Plus,
  ArrowLeft
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
}

interface Message {
  id: string;
  content: string;
  timestamp: string;
  sender: "me" | "them";
  read: boolean;
}

// Generate conversations from MENTORS data
const generateConversations = (): Conversation[] => {
  return MENTORS.map((mentor, index) => ({
    id: mentor.id,
    name: mentor.name,
    avatar: mentor.photo,
    lastMessage: index === 0 ? "See you tomorrow at 2pm!" : index === 1 ? "Thanks for the study tips!" : "How's the assignment going?",
    timestamp: index === 0 ? "2 min ago" : index === 1 ? "1 hour ago" : "3 hours ago",
    unread: index === 0 ? 2 : index === 2 ? 1 : 0,
    online: mentor.status === "available",
  }));
};

const CONVERSATIONS = generateConversations();

const MESSAGES: Message[] = [
  { id: "1", content: "Hi! Thanks for accepting my connection request.", timestamp: "10:00 AM", sender: "me", read: true },
  { id: "2", content: "Hey! Happy to connect. I saw you're interested in Biology - that's my major too!", timestamp: "10:02 AM", sender: "them", read: true },
  { id: "3", content: "Yes! I'm struggling with Organic Chemistry though. Any tips?", timestamp: "10:05 AM", sender: "me", read: true },
  { id: "4", content: "Definitely! I found making molecular models really helpful. Also, Khan Academy has great videos.", timestamp: "10:08 AM", sender: "them", read: true },
  { id: "5", content: "That's super helpful! Should we schedule a study session?", timestamp: "10:10 AM", sender: "me", read: true },
  { id: "6", content: "Great idea! How about tomorrow at 2pm in the library?", timestamp: "10:12 AM", sender: "them", read: true },
  { id: "7", content: "See you tomorrow at 2pm!", timestamp: "10:15 AM", sender: "them", read: false }
];

const SHARED_GOALS = [
  { title: "Complete Organic Chemistry Assignment", progress: 75 },
  { title: "Prepare for Midterm Exam", progress: 40 }
];

const Messages = () => {
  const [searchParams] = useSearchParams();
  const mentorId = searchParams.get("mentor");
  
  const [activeConversation, setActiveConversation] = useState<Conversation>(() => {
    if (mentorId) {
      const found = CONVERSATIONS.find(c => c.id === mentorId);
      if (found) return found;
    }
    return CONVERSATIONS[0];
  });
  const [message, setMessage] = useState("");
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mentorId) {
      const found = CONVERSATIONS.find(c => c.id === mentorId);
      if (found) {
        setActiveConversation(found);
        setMobileView("chat");
      }
    }
  }, [mentorId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const sendMessage = () => {
    if (message.trim()) {
      setMessage("");
    }
  };

  const filteredConversations = CONVERSATIONS.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = CONVERSATIONS.reduce((acc, c) => acc + c.unread, 0);

  const handleSelectConversation = (conv: Conversation) => {
    setActiveConversation(conv);
    setMobileView("chat");
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-cream flex flex-col">
        <Navbar />
        <div className="flex-1 flex overflow-hidden relative">
          {/* Left Sidebar - Conversations */}
          <aside
            className={cn(
              "bg-background border-r-4 border-foreground transition-all duration-300 flex flex-col",
              // Desktop styles
              "hidden md:flex",
              leftSidebarOpen ? "md:w-80" : "md:w-0",
              // Mobile styles - full width when showing list
              mobileView === "list" && "!flex absolute inset-0 z-20 w-full md:relative md:z-auto"
            )}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b-4 border-foreground">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-xl">Messages</h2>
                  {totalUnread > 0 && (
                    <span className="px-2 py-1 bg-hot-pink text-background text-xs font-bold rounded-full border-2 border-foreground">
                      {totalUnread}
                    </span>
                  )}
                </div>
                
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2 border-3 border-foreground rounded-lg bg-cream focus:ring-2 focus:ring-primary focus:outline-none text-sm"
                  />
                </div>
              </div>
              
              {/* Conversations List */}
              <div className="flex-1 overflow-y-auto p-2">
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className={cn(
                      "w-full p-3 mb-2 rounded-xl border-2 border-foreground transition-all text-left",
                      activeConversation.id === conv.id
                        ? "bg-primary shadow-brutal-sm"
                        : "bg-background hover:bg-muted"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative flex-shrink-0">
                        <img 
                          src={conv.avatar} 
                          alt={conv.name}
                          className="w-12 h-12 md:w-10 md:h-10 rounded-full border-2 border-foreground object-cover"
                        />
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-foreground rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm truncate">{conv.name}</span>
                          <span className="text-xs text-muted-foreground">{conv.timestamp}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                      </div>
                      {conv.unread > 0 && (
                        <span className="flex-shrink-0 w-5 h-5 bg-hot-pink text-background text-xs font-bold rounded-full border-2 border-foreground flex items-center justify-center">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
              
              {/* New Message Button */}
              <div className="p-4 border-t-4 border-foreground">
                <Button variant="hero" className="w-full">
                  <Plus size={18} />
                  New Message
                </Button>
              </div>
            </div>
          </aside>

          {/* Toggle Left - Desktop only */}
          <button
            onClick={() => setLeftSidebarOpen(!leftSidebarOpen)}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-6 h-16 bg-foreground text-background items-center justify-center rounded-r-lg hover:bg-foreground/80 transition-colors"
            style={{ left: leftSidebarOpen ? "320px" : "0" }}
          >
            {leftSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>

          {/* Main Chat Area */}
          <main 
            className={cn(
              "flex-1 flex flex-col min-w-0 transition-all duration-300",
              // Mobile - hide when showing list
              mobileView === "list" && "hidden md:flex"
            )}
          >
            {/* Chat Header */}
            <div className="p-3 md:p-4 border-b-4 border-foreground bg-background flex items-center justify-between gap-2">
              {/* Mobile back button */}
              <button 
                onClick={() => setMobileView("list")}
                className="md:hidden p-2 border-2 border-foreground rounded-lg hover:bg-muted transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
              
              <Link to={`/mentor/${activeConversation.id}`} className="flex items-center gap-3 hover:opacity-80 flex-1 min-w-0">
                <div className="relative flex-shrink-0">
                  <img 
                    src={activeConversation.avatar} 
                    alt={activeConversation.name}
                    className="w-10 h-10 rounded-full border-2 border-foreground object-cover"
                  />
                  {activeConversation.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-foreground rounded-full" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display font-bold text-sm md:text-base truncate">{activeConversation.name}</h2>
                  <span className="text-xs md:text-sm text-muted-foreground">
                    {activeConversation.online ? "Online" : "Last seen 2 hours ago"}
                  </span>
                </div>
              </Link>
              <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
                <button className="hidden sm:flex p-2 border-2 border-foreground rounded-lg hover:bg-electric-purple hover:shadow-brutal-sm transition-all">
                  <Video size={18} />
                </button>
                <button className="hidden sm:flex p-2 border-2 border-foreground rounded-lg hover:bg-hot-pink hover:shadow-brutal-sm transition-all">
                  <Phone size={18} />
                </button>
                <Link to={`/schedule-meeting?mentor=${activeConversation.id}`} className="hidden sm:block">
                  <button className="p-2 border-2 border-foreground rounded-lg hover:bg-primary hover:shadow-brutal-sm transition-all">
                    <Calendar size={18} />
                  </button>
                </Link>
                <button className="p-2 border-2 border-foreground rounded-lg hover:bg-muted transition-all">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6">
              <div className="max-w-3xl mx-auto space-y-4">
                {/* Date Separator */}
                <div className="flex items-center justify-center">
                  <span className="px-3 py-1 bg-muted border-2 border-foreground rounded-full text-xs font-bold">
                    Today
                  </span>
                </div>
                
                {MESSAGES.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex gap-2 md:gap-3",
                      msg.sender === "me" && "flex-row-reverse"
                    )}
                  >
                    <div
                      className={cn(
                        "w-7 h-7 md:w-8 md:h-8 rounded-lg border-2 border-foreground flex items-center justify-center flex-shrink-0",
                        msg.sender === "me" ? "bg-primary" : "bg-electric-purple"
                      )}
                    >
                      <User size={12} className={cn("md:w-[14px] md:h-[14px]", msg.sender === "them" && "text-background")} />
                    </div>
                    <div
                      className={cn(
                        "max-w-[75%] md:max-w-[70%] p-3 rounded-xl border-3 border-foreground",
                        msg.sender === "me"
                          ? "bg-primary shadow-brutal-pink"
                          : "bg-background shadow-brutal-purple"
                      )}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <div className={cn(
                        "flex items-center gap-1 mt-1 text-xs text-muted-foreground",
                        msg.sender === "me" && "justify-end"
                      )}>
                        <span>{msg.timestamp}</span>
                        {msg.sender === "me" && (
                          msg.read ? <CheckCheck size={14} className="text-electric-purple" /> : <Check size={14} />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input Area */}
            <div className="p-3 md:p-4 border-t-4 border-foreground bg-background">
              <div className="max-w-3xl mx-auto flex gap-2 md:gap-3">
                <button className="hidden sm:flex p-2 border-2 border-foreground rounded-lg hover:bg-muted transition-all">
                  <Smile size={18} />
                </button>
                <button className="hidden sm:flex p-2 border-2 border-foreground rounded-lg hover:bg-muted transition-all">
                  <Paperclip size={18} />
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border-3 border-foreground rounded-xl bg-cream focus:ring-2 focus:ring-primary focus:outline-none font-medium text-sm md:text-base"
                />
                <Button 
                  onClick={sendMessage}
                  variant="hero"
                  disabled={!message.trim()}
                  className="px-3 md:px-4"
                >
                  <Send size={18} />
                </Button>
              </div>
            </div>
          </main>

          {/* Toggle Right - Desktop only */}
          <button
            onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
            className="hidden lg:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-6 h-16 bg-foreground text-background items-center justify-center rounded-l-lg hover:bg-foreground/80 transition-colors"
            style={{ right: rightSidebarOpen ? "288px" : "0" }}
          >
            {rightSidebarOpen ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {/* Right Sidebar - Connection Info (Desktop only) */}
          <aside
            className={cn(
              "hidden lg:block bg-background border-l-4 border-foreground transition-all duration-300",
              rightSidebarOpen ? "w-72" : "w-0"
            )}
          >
            {rightSidebarOpen && (
              <div className="p-4 space-y-4">
                {/* Profile Card */}
                <div className="brutal-card text-center">
                  <img 
                    src={activeConversation.avatar} 
                    alt={activeConversation.name}
                    className="w-16 h-16 rounded-full border-3 border-foreground mx-auto object-cover"
                  />
                  <h3 className="font-display font-bold mt-3">{activeConversation.name}</h3>
                  <span className="text-sm text-muted-foreground">Mentor</span>
                  <Link to={`/mentor/${activeConversation.id}`}>
                    <Button variant="outline" size="sm" className="mt-3 w-full border-2 border-foreground">
                      View Profile
                    </Button>
                  </Link>
                </div>
                
                {/* Quick Actions */}
                <div className="brutal-card-pink">
                  <h4 className="font-display font-bold mb-3 text-sm">Quick Actions</h4>
                  <div className="space-y-2">
                    <Link to={`/schedule-meeting?mentor=${activeConversation.id}`} className="block">
                      <button className="w-full flex items-center gap-2 p-2 rounded-lg border-2 border-foreground bg-background hover:bg-muted transition-colors text-sm">
                        <Calendar size={16} className="text-primary" />
                        Schedule Meeting
                      </button>
                    </Link>
                    <Link to="/feedback" className="block">
                      <button className="w-full flex items-center gap-2 p-2 rounded-lg border-2 border-foreground bg-background hover:bg-muted transition-colors text-sm">
                        <MessageSquarePlus size={16} className="text-hot-pink" />
                        Leave Feedback
                      </button>
                    </Link>
                  </div>
                </div>
                
                {/* Shared Goals */}
                <div className="brutal-card-purple">
                  <h4 className="font-display font-bold mb-3 text-sm flex items-center gap-2">
                    <Target size={16} />
                    Shared Goals
                  </h4>
                  <div className="space-y-3">
                    {SHARED_GOALS.map((goal, i) => (
                      <div key={i}>
                        <p className="text-xs font-medium mb-1 truncate">{goal.title}</p>
                        <div className="h-2 bg-muted border border-foreground rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{goal.progress}%</span>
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
};

export default Messages;
