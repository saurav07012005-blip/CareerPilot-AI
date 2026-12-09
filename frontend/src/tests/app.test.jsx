import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { LandingPage } from '../pages/LandingPage.jsx';
import { MockInterviewPage } from '../pages/MockInterviewPage.jsx';
import { CodingPracticePage } from '../pages/CodingPracticePage.jsx';
import { AptitudePage } from '../pages/AptitudePage.jsx';
import { AdminPage } from '../pages/AdminPage.jsx';
import { StatusBanner, Badge, EmptyState } from '../components/UI.jsx';
import { api } from '../api/client.js';

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CareerPilot AI Frontend Components', () => {
  it('renders LandingPage with required hero headline and demo testimonial label', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Your AI-Powered Career Growth Partner')).toBeInTheDocument();
    expect(screen.getByText('Demo Illustrative Testimonials')).toBeInTheDocument();
    expect(screen.getByText('Get Started Free')).toBeInTheDocument();
  });

  it('renders StatusBanner, Badge, and EmptyState cleanly', () => {
    render(
      <div>
        <StatusBanner type="warning" title="Judge0 Unconfigured" message="Disabled safely." />
        <Badge tone="indigo">Estimated ATS compatibility</Badge>
        <EmptyState title="No items" description="Create your first record." />
      </div>
    );
    expect(screen.getByText('Judge0 Unconfigured')).toBeInTheDocument();
    expect(screen.getByText('Estimated ATS compatibility')).toBeInTheDocument();
    expect(screen.getByText('Create your first record.')).toBeInTheDocument();
  });

  it('renders MockInterviewPage with upgraded categories & metadata', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/interviews/meta') {
        return {
          data: {
            totalActive: 274,
            categories: [
              { id: 'hr', label: 'HR & Behavioral Interview', count: 30 },
              { id: 'dsa', label: 'Data Structures & Algorithms', count: 32 }
            ],
            companies: [{ name: 'TCS', count: 3 }],
            difficulties: { easy: 90, medium: 120, hard: 64 }
          }
        };
      }
      return { data: [] };
    });

    render(
      <MemoryRouter>
        <MockInterviewPage />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('AI Mock Interview Studio')).toBeInTheDocument());
    expect(screen.getByText(/274 curated questions/i)).toBeInTheDocument();
    expect(screen.getByText('HR & Behavioral Interview')).toBeInTheDocument();
  });

  it('renders CodingPracticePage with split workspace and Judge0 safety banner', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/coding/meta') {
        return {
          data: {
            totalQuestions: 154,
            topics: [{ topic: 'Arrays', count: 8, solved: 0 }],
            difficulties: { easy: { total: 50, solved: 0 }, medium: { total: 70, solved: 0 }, hard: { total: 34, solved: 0 } },
            roadmap: [{ tier: 'beginner', topics: [{ topic: 'Arrays', total: 8, solved: 0 }] }],
            languages: ['cpp', 'java', 'python', 'javascript'],
            providerStatus: { configured: false }
          }
        };
      }
      if (url.startsWith('/coding/questions?')) {
        return {
          data: {
            items: [],
            stats: { totalQuestions: 154, solvedCount: 0, streakDays: 0, bookmarkedCount: 0, revisionCount: 0 },
            providerStatus: { configured: false }
          },
          meta: { page: 1, totalPages: 1, total: 0 }
        };
      }
      return { data: null };
    });

    render(
      <MemoryRouter>
        <CodingPracticePage />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('DSA & Coding Practice Workspace')).toBeInTheDocument());
    expect(screen.getByText('Isolated Code Execution (Judge0) Not Configured')).toBeInTheDocument();
    expect(screen.getByText('DSA Learning Roadmap')).toBeInTheDocument();
  });

  it('renders AptitudePage with 5 sections and custom test builder', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/aptitude/meta') {
        return {
          data: {
            totalActive: 336,
            categories: [
              { id: 'quantitative', label: 'Quantitative Aptitude', count: 120 },
              { id: 'logical', label: 'Logical Reasoning', count: 60 },
              { id: 'verbal', label: 'Verbal Ability', count: 60 },
              { id: 'data_interpretation', label: 'Data Interpretation', count: 30 },
              { id: 'technical', label: 'Technical Aptitude', count: 66 }
            ],
            categoryCounts: { quantitative: 120, logical: 60, verbal: 60, data_interpretation: 30, technical: 66 },
            topics: [{ topic: 'Percentages', category: 'quantitative', count: 6 }]
          }
        };
      }
      if (url.startsWith('/aptitude/available-count')) {
        return { data: { availableCount: 120 } };
      }
      if (url.startsWith('/aptitude/results')) {
        return {
          data: {
            results: [],
            analytics: { totalQuizzes: 0, overallAccuracy: 0, weakTopics: [], strongTopics: [], recommendations: [] }
          }
        };
      }
      return { data: [] };
    });

    render(
      <MemoryRouter>
        <AptitudePage />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Aptitude & Technical Assessment Center')).toBeInTheDocument());
    expect(screen.getByText(/336 original, validated questions/i)).toBeInTheDocument();
    expect(screen.getByText('Quantitative Aptitude')).toBeInTheDocument();
    expect(screen.getByText('Data Interpretation')).toBeInTheDocument();
  });

  it('renders AdminPage with analytics counts and interview question management tab', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) => {
      if (url === '/admin/analytics') {
        return {
          data: {
            users: { totalUsers: 2, recentActiveUsers7d: 2 },
            modules: {
              totalAnalyses: 1,
              activeInterviewQuestions: 274,
              activeCodingQuestions: 154,
              activeAptitudeQuestions: 336,
              completedQuizzes: 0,
              completedInterviews: 0
            },
            moderation: { openReports: 0 }
          }
        };
      }
      if (url.startsWith('/jobs') || url.startsWith('/coding/questions')) {
        return { data: { items: [] } };
      }
      if (url === '/admin/integrations') {
        return { data: { featureFlags: {}, providerReadiness: {} } };
      }
      return { data: [] };
    });

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Administrator Control Portal')).toBeInTheDocument());
    expect(screen.getByText('interviews')).toBeInTheDocument();
    expect(screen.getByText('274')).toBeInTheDocument();
  });
});
