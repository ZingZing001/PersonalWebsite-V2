import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Home } from './pages/Home.jsx'
import { NotFound } from './pages/NotFound.jsx'
import { Blog } from './pages/Blog.jsx'
import { ScrollToTop } from './components/ScrollToTop.jsx'

// Heavy routes (syntax highlighter, markdown, chat) load on demand.
const BlogPost = lazy(() => import('./pages/BlogPost.jsx').then((m) => ({ default: m.BlogPost })))
const AskMe = lazy(() => import('./pages/AskMe.jsx').then((m) => ({ default: m.AskMe })))
const Admin = lazy(() => import('./pages/Admin.jsx').then((m) => ({ default: m.Admin })))

function App() {
  return (
    <>
      {/* App-wide toast notifications (contact form, chat errors, etc.).
          Without a mounted Toaster, every toast.* call renders nothing. */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: "2px",
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--card))",
            color: "hsl(var(--foreground))",
            fontFamily: "var(--font-sans)",
          },
        }}
      />
      {/* Defining Routes using the React Router package */}
      <BrowserRouter basename="/PersonalWebsite-V2">
        <ScrollToTop />
        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          {/* Scaffolding the pages */}
          <Route index element={<Home />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/ask-me" element={<AskMe />} />
          {/* Unlisted admin analytics (token-gated client-side; data is token-gated server-side) */}
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  )
}

export default App
