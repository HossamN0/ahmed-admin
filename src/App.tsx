import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { ErrorBox, Loading } from './components/ui'
import { useIsAdmin, useSession } from './lib/auth'
import { supabaseConfigured } from './lib/supabase'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import SoonPage from './pages/SoonPage'
import TextsPage from './pages/TextsPage'
import CategoriesPage from './pages/CategoriesPage'
import CategoryPage from './pages/CategoryPage'
import TopicPage from './pages/TopicPage'
import LessonCardPage from './pages/LessonCardPage'
import LessonsHome from './pages/lessons/LessonsHome'
import TopicContent from './pages/lessons/TopicContent'
import { ActivityPage, ConceptPage, ItemPage, WordPage } from './pages/lessons/ChildPages'
import StoryTopic from './pages/stories/StoryTopic'
import StoryPage from './pages/stories/StoryPage'
import FunHome from './pages/fun/FunHome'
import MediaPage from './pages/MediaPage'
import UsersPage from './pages/users/UsersPage'
import UserPage from './pages/users/UserPage'
import LogPage from './pages/LogPage'
import WorksheetsPage, { WorksheetPage } from './pages/worksheets/WorksheetsPage'
import TicketsPage from './pages/support/TicketsPage'
import ReferralsPage from './pages/referrals/ReferralsPage'
import ShopPage, { MilestonePage, ShopItemPage } from './pages/shop/ShopPage'
import PlansPage, { PlanPage } from './pages/settings/PlansPage'
import RewardsPage, { BadgePage, LevelPage } from './pages/settings/RewardsPage'
import LegalPage from './pages/settings/LegalPage'
import CardsPage, { CardPage } from './pages/settings/CardsPage'
import FunSection from './pages/fun/FunSection'
import { ChallengePage, FunCategoryPage, FunItemPage } from './pages/fun/FunPages'

export default function App() {
  const { session, ready } = useSession()
  const admin = useIsAdmin(session?.user.id)

  if (!supabaseConfigured) return <p className="p-8 text-center text-xl">ناقص ملف .env.local (شوف README)</p>
  if (!ready || (session && admin.isLoading)) return <Loading label="لحظة…" />
  if (!session) return <LoginPage />
  if (admin.error) return <div className="p-8"><ErrorBox message="مقدرناش نتأكد من صلاحيات الحساب" onRetry={() => admin.refetch()} /></div>
  if (!admin.data) return <LoginPage notAdmin />

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout email={session.user.email} />}>
          <Route index element={<DashboardPage />} />
          <Route path="texts" element={<TextsPage />} />
          <Route path="texts/:key" element={<TextsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="categories/:slug" element={<CategoryPage />} />
          <Route path="categories/:slug/topics/:id" element={<TopicPage />} />
          <Route path="categories/:slug/lessons/:id" element={<LessonCardPage />} />
          <Route path="lessons" element={<LessonsHome />} />
          <Route path="lessons/:topicId" element={<TopicContent />} />
          <Route path="lessons/:topicId/items/:id" element={<ItemPage />} />
          <Route path="lessons/:topicId/concepts/:id" element={<ConceptPage />} />
          <Route path="lessons/:topicId/activities/:id" element={<ActivityPage />} />
          <Route path="lessons/:topicId/words/:id" element={<WordPage />} />
          <Route path="stories" element={<LessonsHome stories />} />
          <Route path="stories/:topicId" element={<StoryTopic />} />
          <Route path="stories/:topicId/:id" element={<StoryPage />} />
          <Route path="media" element={<MediaPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:id" element={<UserPage />} />
          <Route path="log" element={<LogPage />} />
          <Route path="worksheets" element={<WorksheetsPage />} />
          <Route path="worksheets/:id" element={<WorksheetPage />} />
          <Route path="support" element={<TicketsPage />} />
          <Route path="referrals" element={<ReferralsPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="shop/milestones/:id" element={<MilestonePage />} />
          <Route path="shop/:slug" element={<ShopItemPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="plans/:slug" element={<PlanPage />} />
          <Route path="rewards" element={<RewardsPage />} />
          <Route path="rewards/badges/:slug" element={<BadgePage />} />
          <Route path="rewards/levels/:rank" element={<LevelPage />} />
          <Route path="legal" element={<LegalPage />} />
          <Route path="cards" element={<CardsPage />} />
          <Route path="cards/:id" element={<CardPage />} />
          <Route path="fun" element={<FunHome />} />
          <Route path="fun/games/challenges/:id" element={<ChallengePage />} />
          <Route path="fun/:section" element={<FunSection />} />
          <Route path="fun/:section/items/:id" element={<FunItemPage />} />
          <Route path="fun/:section/categories/:slug" element={<FunCategoryPage />} />
          <Route path="*" element={<SoonPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
