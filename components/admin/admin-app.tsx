"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Save,
  KeyRound,
  FolderKanban,
  FileText,
  ExternalLink,
  X,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Briefcase,
  Target,
  Users,
  Loader2,
  ListChecks,
  Database,
  Receipt,
} from "lucide-react"
import { CVManager } from "@/components/admin/cv-manager"
import { RoadmapManager } from "@/components/admin/roadmap-manager"
import { CrmManager } from "@/components/admin/crm-manager"
import { ProspectsManager } from "@/components/admin/prospects-manager"
import { ProjectsManager } from "@/components/admin/projects-manager"
import { ArticlesManager } from "@/components/admin/articles-manager"
import { WorkspaceManager } from "@/components/admin/workspace-manager"
import { QuotesManager } from "@/components/admin/quotes-manager"
import { type CVProfile, CVConflictError, DEFAULT_CV_DATA, getVersionedCVData, updateCVData } from "@/lib/profile-data"
import type { AdminNotify } from "@/components/admin/admin-utils"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

type AdminTab = "workspace" | "pipeline" | "quotes" | "prospects" | "projects" | "articles" | "cv" | "roadmap"

const TABS: AdminTab[] = ["workspace", "pipeline", "quotes", "prospects", "projects", "articles", "cv", "roadmap"]

/** /admin is the workspace; every other tab, and the project or article open in an editor, lives in the path. */
function adminPath(tab: AdminTab, itemId?: string | null) {
  const base = tab === "workspace" ? "/admin" : `/admin/${tab}`
  return itemId ? `${base}/${encodeURIComponent(itemId)}` : base
}

export function AdminApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [adminConfigured, setAdminConfigured] = useState(true)
  const [passcode, setPasscode] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  const router = useRouter()
  const params = useParams<{ slug?: string[] }>()
  const [tabSegment, itemSegment] = params.slug ?? []
  const activeTab: AdminTab = TABS.includes(tabSegment as AdminTab) ? (tabSegment as AdminTab) : "workspace"
  const openItemId = itemSegment ? decodeURIComponent(itemSegment) : null
  const openItem = (id: string | null) => router.push(adminPath(activeTab, id), { scroll: false })
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null)

  // Counts for tab badges
  const [projectsCount, setProjectsCount] = useState<number | null>(null)
  const [articlesCount, setArticlesCount] = useState<number | null>(null)
  const [prospectsCount, setProspectsCount] = useState<number | null>(null)

  // CV / Profile state
  const [cvData, setCvData] = useState<CVProfile>(DEFAULT_CV_DATA)
  const [isSavingCV, setIsSavingCV] = useState(false)
  // updated_at of the CV row this page loaded; sent with every save so a stale tab can't revert newer content
  const [cvVersion, setCvVersion] = useState<string | null>(null)
  const [cvConflict, setCvConflict] = useState(false)

  useEffect(() => {
    fetch("/api/admin/session", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setIsAuthenticated(Boolean(data.authenticated))
        setAdminConfigured(data.configured !== false)
      })
      .catch(() => {})
      .finally(() => setAuthChecked(true))
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoggingIn(true)
    setLoginError(null)
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setLoginError(data.error || "Login failed.")
        return
      }
      setPasscode("")
      setIsAuthenticated(true)
    } catch {
      setLoginError("Login failed. Check your connection and try again.")
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {})
    setIsAuthenticated(false)
  }

  const notify: AdminNotify = (type, text) => {
    setStatusMessage({ type, text })
    setTimeout(() => {
      setStatusMessage((current) => (current?.text === text ? null : current))
    }, 4000)
  }

  // --- CV MANAGEMENT ---
  const loadCV = async () => {
    try {
      const { data, updatedAt } = await getVersionedCVData()
      setCvData(data)
      setCvVersion(updatedAt)
      setCvConflict(false)
    } catch (error) {
      console.error("Error loading CV data:", error)
      notify("error", "Failed to load CV profile.")
    }
  }

  const handleSaveCV = async () => {
    setIsSavingCV(true)
    try {
      const saved = await updateCVData(cvData, cvVersion)
      setCvVersion(saved.updatedAt)
      notify("success", "CV profile updated and synced successfully!")
    } catch (error: any) {
      if (error instanceof CVConflictError) {
        // Keep the unsaved edits in the form; only an explicit reload replaces them.
        setCvConflict(true)
        return
      }
      console.error("Error saving CV profile:", error)
      notify("error", error?.message || "Failed to save CV profile.")
    } finally {
      setIsSavingCV(false)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadCV()
    }
  }, [isAuthenticated])

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <Loader2 className="animate-spin" size={20} />
          <span>Loading admin panel...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-800/80 border-slate-700 backdrop-blur-sm shadow-xl">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold gradient-text">Control Center</CardTitle>
            <p className="text-sm text-slate-400 mt-1">Enter your passcode to manage your portfolio</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4 pt-2">
              {!adminConfigured && (
                <p className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-md p-3">
                  Admin is disabled until the <code>ADMIN_PASSCODE</code> environment variable is set in Vercel
                  (or in <code>.env.local</code> for local development).
                </p>
              )}
              <div>
                <Input
                  type="password"
                  aria-label="Passcode"
                  placeholder="Passcode"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value)
                    setLoginError(null)
                  }}
                  className="bg-slate-900/80 border-slate-700 text-white"
                  autoFocus
                />
                {loginError && <p className="text-xs text-red-400 mt-1.5">{loginError}</p>}
              </div>
              <Button
                type="submit"
                disabled={isLoggingIn || !passcode}
                className="w-full ai-glow flex items-center justify-center gap-2"
              >
                <KeyRound size={16} />
                {isLoggingIn ? "Checking…" : "Unlock"}
              </Button>
              <div className="text-center pt-2">
                <Link href="/" className="text-xs text-slate-400 hover:text-blue-400 transition-colors">
                  Return to Portfolio
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Top Notification Banner */}
        {statusMessage && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center justify-between border transition-all ${
              statusMessage.type === "success"
                ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                : statusMessage.type === "info"
                ? "bg-cyan-950/60 border-cyan-500/40 text-cyan-300"
                : "bg-red-950/60 border-red-500/40 text-red-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === "success" ? (
                <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              ) : statusMessage.type === "info" ? (
                <Loader2 size={18} className="animate-spin text-cyan-400 shrink-0" />
              ) : (
                <AlertCircle size={18} className="text-red-400 shrink-0" />
              )}
              <span className="text-sm font-medium">{statusMessage.text}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold gradient-text">Control Center</h1>
            <p className="text-sm text-slate-400 mt-1">
              Your job and client pipeline, projects, CV, and level-up roadmap.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === "projects" ? (
              <Button onClick={() => openItem("new")} className="ai-glow flex items-center gap-2">
                <Plus size={16} />
                New Project
              </Button>
            ) : activeTab === "quotes" && !openItemId ? (
              <Button onClick={() => openItem("new")} className="ai-glow flex items-center gap-2">
                <Plus size={16} />
                Nueva cotización
              </Button>
            ) : activeTab === "articles" ? (
              <Button onClick={() => openItem("new")} className="ai-glow flex items-center gap-2">
                <Plus size={16} />
                New Article
              </Button>
            ) : activeTab === "cv" ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  asChild
                  className="border-slate-700 text-slate-300 hover:text-white"
                >
                  <Link href="/cv" target="_blank">
                    <ExternalLink size={15} className="mr-1.5" />
                    Preview & Print CV
                  </Link>
                </Button>
                <Button
                  onClick={handleSaveCV}
                  disabled={isSavingCV}
                  className="ai-glow flex items-center gap-2"
                >
                  <Save size={16} />
                  {isSavingCV ? "Saving..." : "Save CV"}
                </Button>
              </div>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="border-slate-700 text-slate-400 hover:text-white"
              title="Lock Admin"
            >
              <LogOut size={16} />
            </Button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex space-x-2 border-b border-slate-800 mb-8 overflow-x-auto pb-1">
          <Link
            href={adminPath("workspace")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "workspace"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <ListChecks size={18} />
            Workspace & Tasks
          </Link>

          <Link
            href={adminPath("pipeline")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "pipeline"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users size={18} />
            Pipeline
          </Link>

          <Link
            href={adminPath("quotes")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "quotes"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Receipt size={18} />
            Cotizaciones
          </Link>

          <Link
            href={adminPath("prospects")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "prospects"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Database size={18} />
            Prospect Database
            {prospectsCount !== null && (
              <Badge variant="secondary" className="ml-1 text-xs bg-slate-800 text-slate-300">
                {prospectsCount.toLocaleString()}
              </Badge>
            )}
          </Link>

          <Link
            href={adminPath("projects")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "projects"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FolderKanban size={18} />
            Portfolio Showcase
            {projectsCount !== null && (
              <Badge variant="secondary" className="ml-1 text-xs bg-slate-800 text-slate-300">
                {projectsCount}
              </Badge>
            )}
          </Link>

          <Link
            href={adminPath("articles")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "articles"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <FileText size={18} />
            Articles
            {articlesCount !== null && (
              <Badge variant="secondary" className="ml-1 text-xs bg-slate-800 text-slate-300">
                {articlesCount}
              </Badge>
            )}
          </Link>

          <Link
            href={adminPath("cv")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "cv"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Briefcase size={18} />
            CV / Resume
            <Badge variant="secondary" className="ml-1 text-xs bg-blue-950/60 text-blue-300 border border-blue-500/30">
              {cvData.experiences.length} roles
            </Badge>
          </Link>

          <Link
            href={adminPath("roadmap")}
            scroll={false}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
              activeTab === "roadmap"
                ? "border-blue-500 text-blue-400 bg-blue-500/10 rounded-t-md"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Target size={18} />
            Skill Roadmap
          </Link>
        </div>

        {/* TAB 0: WORKSPACE (Notion / Asana style project & task manager) */}
        {activeTab === "workspace" && <WorkspaceManager notify={notify} />}

        {/* TAB 1: PIPELINE (job + client CRM) */}
        {activeTab === "pipeline" && <CrmManager notify={notify} />}

        {/* TAB 1A: QUOTES (Energy Media cotizaciones with share link and PDF) */}
        {activeTab === "quotes" && (
          <QuotesManager notify={notify} openId={openItemId} onOpenChange={openItem} />
        )}

        {/* TAB 1B: PROSPECT DATABASE (local-first 360° audited prospect engine) */}
        {activeTab === "prospects" && (
          <ProspectsManager notify={notify} onCountChange={setProspectsCount} />
        )}

        {/* TAB 1: PROJECTS */}
        {activeTab === "projects" && (
          <ProjectsManager
            notify={notify}
            onProjectsCountChange={setProjectsCount}
            openId={openItemId}
            onOpenChange={openItem}
          />
        )}

        {/* TAB 2: ARTICLES */}
        {activeTab === "articles" && (
          <ArticlesManager
            notify={notify}
            onPostsCountChange={setArticlesCount}
            openId={openItemId}
            onOpenChange={openItem}
          />
        )}

        {/* TAB 3: CV / RESUME */}
        {activeTab === "cv" && cvConflict && (
          <div className="mb-6 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 border bg-amber-950/60 border-amber-500/40 text-amber-200">
            <div className="flex items-start gap-2">
              <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium">The CV changed since you opened it. Reload to get the latest version.</p>
                <p className="text-amber-300/80 mt-0.5">
                  Your save was blocked. Your unsaved edits stay in the form until you reload, so copy anything you want
                  to keep first.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  navigator.clipboard
                    .writeText(JSON.stringify(cvData, null, 2))
                    .then(() => notify("success", "Your unsaved CV edits were copied as JSON."))
                    .catch(() => notify("error", "Could not copy to the clipboard."))
                }
                className="border-amber-500/40 bg-transparent text-amber-200 hover:bg-amber-500/10"
              >
                Copy my edits
              </Button>
              <Button size="sm" onClick={loadCV} className="bg-amber-500 text-slate-950 hover:bg-amber-400">
                Reload latest
              </Button>
            </div>
          </div>
        )}
        {activeTab === "cv" && (
          <CVManager
            cvData={cvData}
            onChange={setCvData}
            isSaving={isSavingCV}
            onSave={handleSaveCV}
          />
        )}

        {/* TAB 4: ROADMAP */}
        {activeTab === "roadmap" && <RoadmapManager notify={notify} />}
      </div>
    </div>
  )
}
