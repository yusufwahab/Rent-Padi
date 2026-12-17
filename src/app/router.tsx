import { Suspense, lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout, AuthLayout, RootLayout, SiteLayout } from './layouts'
import { RequireAuth } from './guards'

const page = <T extends { default: React.ComponentType }>(load: () => Promise<T>) => lazy(load)

const Splash = page(() => import('@/features/onboarding/SplashPage'))
const Welcome = page(() => import('@/features/onboarding/WelcomePage'))
const Signup = page(() => import('@/features/auth/SignupPage'))
const Login = page(() => import('@/features/auth/LoginPage'))
const Forgot = page(() => import('@/features/auth/ForgotPasswordPage'))
const Reset = page(() => import('@/features/auth/ResetPasswordPage'))
const Home = page(() => import('@/features/home/HomePage'))
const Search = page(() => import('@/features/properties/SearchPage'))
const Details = page(() => import('@/features/properties/DetailsPage'))
const Agents = page(() => import('@/features/agents/AgentsPage'))
const AgentProfile = page(() => import('@/features/agents/AgentProfilePage'))
const Saved = page(() => import('@/features/saved/SavedPage'))
const Messages = page(() => import('@/features/messages/MessagesPage'))
const Notifications = page(() => import('@/features/notifications/NotificationsPage'))
const Inspections = page(() => import('@/features/inspections/InspectionsPage'))
const Profile = page(() => import('@/features/profile/ProfilePage'))
const EditProfile = page(() => import('@/features/profile/EditProfilePage'))
const Security = page(() => import('@/features/profile/SecurityPage'))
const AgentListings = page(() => import('@/features/agent/ListingsPage'))
const ListingForm = page(() => import('@/features/agent/ListingFormPage'))
const AgentInspections = page(() => import('@/features/agent/AgentInspectionsPage'))
const Admin = page(() => import('@/features/admin/AdminPage'))
const About = page(() => import('@/features/content/AboutPage'))
const Contact = page(() => import('@/features/content/ContactPage'))
const Faqs = page(() => import('@/features/content/FaqsPage'))
const Privacy = page(() => import('@/features/content/PrivacyPage'))
const Terms = page(() => import('@/features/content/TermsPage'))
const NotFound = page(() => import('@/features/content/NotFoundPage'))

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: (
          <Suspense fallback={null}>
            <Splash />
          </Suspense>
        ),
      },
      { path: '/welcome', element: <Welcome /> },
      {
        element: <AuthLayout />,
        children: [
          { path: '/signup', element: <Signup /> },
          { path: '/login', element: <Login /> },
          { path: '/forgot-password', element: <Forgot /> },
          { path: '/reset-password', element: <Reset /> },
        ],
      },
      {
        element: <SiteLayout />,
        children: [
          { path: '/about', element: <About /> },
          { path: '/contact', element: <Contact /> },
          { path: '/faqs', element: <Faqs /> },
          { path: '/privacy', element: <Privacy /> },
          { path: '/terms', element: <Terms /> },
        ],
      },
      {
        element: <AppLayout />,
        children: [
          { path: '/home', element: <Home />, handle: { mobileHeader: false } },
          { path: '/properties', element: <Search /> },
          { path: '/properties/:id', element: <Details />, handle: { mobileHeader: false } },
          { path: '/agents', element: <Agents /> },
          { path: '/agents/:id', element: <AgentProfile /> },
          {
            element: <RequireAuth />,
            children: [
              { path: '/saved', element: <Saved /> },
              { path: '/messages', element: <Messages />, handle: { footerOnMobile: false } },
              {
                path: '/messages/:id',
                element: <Messages />,
                handle: { mobileHeader: false, bottomNav: false },
              },
              { path: '/notifications', element: <Notifications /> },
              { path: '/inspections', element: <Inspections /> },
              { path: '/profile', element: <Profile />, handle: { mobileHeader: false } },
              { path: '/profile/edit', element: <EditProfile /> },
              { path: '/profile/security', element: <Security /> },
            ],
          },
          {
            element: <RequireAuth roles={['agent']} />,
            children: [
              { path: '/agent', element: <Navigate to="/agent/listings" replace /> },
              { path: '/agent/listings', element: <AgentListings /> },
              { path: '/agent/listings/new', element: <ListingForm /> },
              { path: '/agent/listings/:id/edit', element: <ListingForm /> },
              { path: '/agent/inspections', element: <AgentInspections /> },
            ],
          },
          {
            element: <RequireAuth roles={['admin']} />,
            children: [{ path: '/admin', element: <Admin /> }],
          },
        ],
      },
      { element: <SiteLayout />, children: [{ path: '*', element: <NotFound /> }] },
    ],
  },
])
