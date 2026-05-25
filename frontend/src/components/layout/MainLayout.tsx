import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import RightPanel from './RightPanel'
import Breadcrumbs from './Breadcrumbs'
import BackToTop from './BackToTop'

export default function MainLayout() {
  return (
    <div className="flex h-screen bg-[var(--bg-primary)]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main id="main-scroll" className="flex-1 overflow-y-auto lg:pb-0 pb-[60px]">
          <div className="mx-auto w-full max-w-[860px] min-w-0 px-4 lg:px-6 py-4 lg:py-6">
            <Breadcrumbs />
            <Outlet />
          </div>
          <BackToTop />
        </main>
      </div>
      <div className="hidden xl:block"><RightPanel /></div>
    </div>
  )
}
