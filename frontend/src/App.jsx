import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { AppShell } from './components/AppShell.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage } from './pages/AuthPages.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ResumeAnalyzerPage } from './pages/ResumeAnalyzerPage.jsx';
import { ResumeHistoryPage } from './pages/ResumeHistoryPage.jsx';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage.jsx';
import { JobMatchingPage } from './pages/JobMatchingPage.jsx';
import { JobsPage } from './pages/JobsPage.jsx';
import { MockInterviewPage } from './pages/MockInterviewPage.jsx';
import { CodingPracticePage } from './pages/CodingPracticePage.jsx';
import { AptitudePage } from './pages/AptitudePage.jsx';
import { SkillsRoadmapPage } from './pages/SkillsRoadmapPage.jsx';
import { ApplicationsPage } from './pages/ApplicationsPage.jsx';
import { AssistantPage } from './pages/AssistantPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { AdminPage } from './pages/AdminPage.jsx';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Authenticated Student & Admin Workspace */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'admin']} />}>
            <Route element={<AppShell />}>
              <Route path="/app/dashboard" element={<DashboardPage />} />
              <Route path="/app/resumes/analyzer" element={<ResumeAnalyzerPage />} />
              <Route path="/app/resumes/history" element={<ResumeHistoryPage />} />
              <Route path="/app/resume-builder" element={<ResumeBuilderPage />} />
              <Route path="/app/resume-builder/:id" element={<ResumeBuilderPage />} />
              <Route path="/app/job-matching" element={<JobMatchingPage />} />
              <Route path="/app/jobs" element={<JobsPage />} />
              <Route path="/app/interviews" element={<MockInterviewPage />} />
              <Route path="/app/mock-interview/:id" element={<MockInterviewPage />} />
              <Route path="/app/coding" element={<CodingPracticePage />} />
              <Route path="/app/aptitude" element={<AptitudePage />} />
              <Route path="/app/skills" element={<SkillsRoadmapPage />} />
              <Route path="/app/roadmap" element={<SkillsRoadmapPage />} />
              <Route path="/app/applications" element={<ApplicationsPage />} />
              <Route path="/app/assistant" element={<AssistantPage />} />
              <Route path="/app/assistant/:chatId" element={<AssistantPage />} />
              <Route path="/app/notifications" element={<NotificationsPage />} />
              <Route path="/app/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          {/* Strict Admin-Only Portal */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AppShell />}>
              <Route path="/admin/*" element={<AdminPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
