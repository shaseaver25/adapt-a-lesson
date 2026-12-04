import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { usePageViewTracker } from "@/hooks/usePageViewTracker";
import { DifferentiationProvider } from "@/contexts/DifferentiationContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { I18nProvider } from "@/i18n";
import Landing from "./pages/Landing";
const Index = lazy(() => import("./pages/Index"));
const StudentGroups = lazy(() => import("./pages/StudentGroups"));
const SavedLessons = lazy(() => import("./pages/SavedLessons"));
const SavedRubrics = lazy(() => import("./pages/SavedRubrics"));
const SavedAssessments = lazy(() => import("./pages/SavedAssessments"));
const AudioUsage = lazy(() => import("./pages/AudioUsage"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const SessionManagement = lazy(() => import("./pages/SessionManagement"));
const Terms = lazy(() => import("./pages/Terms"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Admin = lazy(() => import("./pages/Admin"));
const Profile = lazy(() => import("./pages/Profile"));
const LessonView = lazy(() => import("./pages/LessonView"));
const LessonAudioView = lazy(() => import("./pages/LessonAudioView"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Pricing = lazy(() => import("./pages/Pricing"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const Feedback = lazy(() => import("./pages/Feedback"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const HelpArticle = lazy(() => import("./pages/HelpArticle"));
const SubmitTicket = lazy(() => import("./pages/SubmitTicket"));
const MyTickets = lazy(() => import("./pages/MyTickets"));
const TicketDetail = lazy(() => import("./pages/TicketDetail"));
const MarketingSurvey = lazy(() => import("./pages/MarketingSurvey"));
const SettingsCanvas = lazy(() => import("./pages/SettingsCanvas"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));

const queryClient = new QueryClient();

// Each page is its own chunk so a visitor to the landing page doesn't download
// the studio, the admin console and the charting library before seeing anything.
function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
      <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

function PageViewTracker() {
  usePageViewTracker();
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <I18nProvider>
      <AuthProvider>
        <TooltipProvider>
          <DifferentiationProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <PageViewTracker />
              <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/studio" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/sessions" element={<SessionManagement />} />
                <Route path="/student-groups" element={<StudentGroups />} />
                <Route path="/saved-lessons" element={<SavedLessons />} />
                <Route path="/lesson/:id" element={<LessonView />} />
                <Route path="/lesson/:id/audio" element={<LessonAudioView />} />
                <Route path="/saved-rubrics" element={<SavedRubrics />} />
                <Route path="/saved-assessments" element={<SavedAssessments />} />
                <Route path="/audio-usage" element={<AudioUsage />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/payment-success" element={<PaymentSuccess />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/help" element={<HelpCenter />} />
                <Route path="/help/articles" element={<HelpCenter />} />
                <Route path="/help/article/:slug" element={<HelpArticle />} />
                <Route path="/help/tickets" element={<MyTickets />} />
                <Route path="/help/tickets/new" element={<SubmitTicket />} />
                <Route path="/help/tickets/:ticketId" element={<TicketDetail />} />
                <Route path="/marketing-survey" element={<MarketingSurvey />} />
                <Route path="/settings/canvas" element={<SettingsCanvas />} />
                <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </BrowserRouter>
          </DifferentiationProvider>
        </TooltipProvider>
      </AuthProvider>
    </I18nProvider>
  </QueryClientProvider>
);

export default App;
