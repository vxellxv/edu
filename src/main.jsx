import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen, GraduationCap, LayoutDashboard, Target, Video, FileText,
  ClipboardList, Brain, PenLine, ClipboardCheck, MessageCircle, Library,
  ChartNoAxesColumn, UserRound, UserCog, Settings, LogOut, Menu, X, Search,
  Bell, ChevronRight, Plus, Pencil, Trash2, Play, Clock, Star, Trophy,
  CheckCircle2, CircleHelp, Sparkles, Home, ArrowRight, Upload, Eye,
  BookMarked, Users, FilePlus2, CalendarClock, Send, Save, Award
} from 'lucide-react'
import './style.css'
import { supabase } from './supabase'
import NextFeatures from './next_features'


function safeRichHtml(html = '') {
  if (typeof window === 'undefined') return ''
  const doc = new DOMParser().parseFromString(String(html), 'text/html')
  const allowed = new Set(['P','BR','STRONG','B','EM','I','U','H1','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','A','IMG','TABLE','THEAD','TBODY','TR','TH','TD','HR'])
  const clean = node => {
    ;[...node.childNodes].forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (!allowed.has(child.tagName)) { child.replaceWith(...child.childNodes); return }
        ;[...child.attributes].forEach(attr => {
          const name = attr.name.toLowerCase()
          if (child.tagName === 'A' && name === 'href') {
            if (!/^(https?:|mailto:)/i.test(attr.value)) child.removeAttribute(attr.name)
          } else if (child.tagName === 'IMG' && name === 'src') {
            if (!/^https?:/i.test(attr.value)) child.removeAttribute(attr.name)
          } else if (!(['A'].includes(child.tagName) && name === 'href') && !(['IMG'].includes(child.tagName) && name === 'src') && !(child.tagName === 'IMG' && name === 'alt')) child.removeAttribute(attr.name)
        })
        clean(child)
      } else if (child.nodeType !== Node.TEXT_NODE) child.remove()
    })
  }
  clean(doc.body)
  return doc.body.innerHTML
}


function getVideoEmbedUrl(rawUrl = '') {
  try {
    const url = new URL(rawUrl.trim())
    if (!['http:', 'https:'].includes(url.protocol)) return null
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0]
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const id = url.searchParams.get('v') || url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1]
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = url.pathname.split('/').filter(Boolean).pop()
      return id && /^\d+$/.test(id) ? `https://player.vimeo.com/video/${id}` : null
    }
    if (/\.(mp4|webm|ogg)(?:$|\/)/i.test(url.pathname)) return url.href
    return null
  } catch {
    return null
  }
}

function isSafeVideoUrl(rawUrl = '') {
  try {
    const url = new URL(rawUrl.trim())
    return ['http:', 'https:'].includes(url.protocol) && Boolean(getVideoEmbedUrl(rawUrl))
  } catch {
    return false
  }
}

const initialModules = [
  { id: 1, title: 'Tujuan Pembelajaran', desc: 'Kenali tujuan yang akan kamu capai.', icon: Target, color: 'lavender', type: 'Panduan', count: '4 tujuan' },
  { id: 2, title: 'Materi', desc: 'Baca materi dan temukan hal baru.', icon: BookOpen, color: 'blue', type: 'Bacaan', count: '8 materi' },
  { id: 3, title: 'Video Pembelajaran', desc: 'Belajar lewat video yang seru.', icon: Video, color: 'pink', type: 'Video', count: '5 video' },
  { id: 4, title: 'Pembelajaran', desc: 'Ikuti kegiatan belajar langkah demi langkah.', icon: GraduationCap, color: 'yellow', type: 'Aktivitas', count: '3 kegiatan' },
  { id: 5, title: 'Contoh Teks', desc: 'Pelajari contoh dan strukturnya.', icon: FileText, color: 'mint', type: 'Referensi', count: '6 contoh' },
  { id: 6, title: 'Lembar Kerja Peserta Didik', desc: 'Asah pemahaman lewat LKPD.', icon: ClipboardList, color: 'peach', type: 'LKPD', count: '4 lembar' },
  { id: 7, title: 'Latihan Soal', desc: 'Uji pemahaman dan dapatkan nilaimu.', icon: Brain, color: 'lavender', type: 'Kuis', count: '10 soal' },
  { id: 8, title: 'Tugas Menulis', desc: 'Tuangkan ide kreatifmu dalam tulisan.', icon: PenLine, color: 'blue', type: 'Tugas', count: '2 tugas' },
  { id: 9, title: 'Evaluasi', desc: 'Lihat sejauh mana kamu berkembang.', icon: ClipboardCheck, color: 'pink', type: 'Evaluasi', count: '2 evaluasi' },
  { id: 10, title: 'Refleksi Kerja', desc: 'Ceritakan pengalaman belajarmu.', icon: MessageCircle, color: 'yellow', type: 'Refleksi', count: '1 refleksi' },
  { id: 11, title: 'Daftar Pustaka', desc: 'Jelajahi sumber belajar pilihan.', icon: Library, color: 'mint', type: 'Referensi', count: '7 sumber' },
  { id: 12, title: 'Ringkasan Nilai', desc: 'Pantau hasil belajarmu di sini.', icon: ChartNoAxesColumn, color: 'peach', type: 'Nilai', count: '3 hasil' },
]
const initialMaterials = [
  { id: 1, title: 'Mengenal Teks Deskripsi', category: 'Materi', subject: 'Bahasa Indonesia', updated: '16 Nov 2026' },
  { id: 2, title: 'Struktur dan Ciri Kebahasaan', category: 'Materi', subject: 'Bahasa Indonesia', updated: '15 Nov 2026' },
  { id: 3, title: 'Video: Mengamati Objek', category: 'Video', subject: 'Bahasa Indonesia', updated: '14 Nov 2026' },
  { id: 4, title: 'LKPD Identifikasi Teks', category: 'LKPD', subject: 'Bahasa Indonesia', updated: '13 Nov 2026' },
]

function AdminSubjectChooser({ items = [], onSelect, onAdd, addLabel = 'Tambah konten', noun = 'konten' }) {
  const grouped = items.reduce((result, item) => {
    const subject = String(item.subject || 'Umum').trim() || 'Umum'
    result[subject] ||= []
    result[subject].push(item)
    return result
  }, {})
  const subjects = Object.keys(grouped).sort((a,b) => a.localeCompare(b, 'id'))
  return <div className="admin-manager-overview">
    <div className="objective-menu-actions">
      <button className="objective-menu-action" onClick={onAdd}><span className="objective-menu-action-icon"><Plus/></span><span><b>{addLabel}</b><small>Buat {noun} baru untuk siswa</small></span><ChevronRight/></button>
      <div className="objective-menu-note"><BookOpen size={18}/><span><b>Kelola berdasarkan mata pelajaran</b><small>Pilih mata pelajaran untuk melihat, mengubah, atau menghapus {noun}.</small></span></div>
    </div>
    <div className="objectives-section-heading"><div><span className="eyebrow">PENGELOLAAN KONTEN</span><h3>Pilih mata pelajaran</h3></div><span className="objectives-total-pill">{items.length} {noun}</span></div>
    <div className="objective-subject-menu">{subjects.map((subject,index)=><button className="objective-subject-tile" key={subject} onClick={()=>onSelect(subject)}><span className="objective-subject-icon"><BookOpen size={21}/></span><span className="objective-subject-tile-copy"><small>MATA PELAJARAN {String(index+1).padStart(2,'0')}</small><b>{subject}</b><em>{grouped[subject].length} {noun}</em></span><ChevronRight/></button>)}{subjects.length===0&&<div className="objectives-empty"><span><BookOpen size={30}/></span><b>Belum ada {noun}</b><p>Tambahkan {noun} pertama melalui tombol di atas.</p></div>}</div>
  </div>
}

function App() {
  const [role, setRole] = useState('student')
  const [loggedIn, setLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')
  const [signupName, setSignupName] = useState('')
  const [profileName, setProfileName] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [email, setEmail] = useState('')
  const [currentUserId, setCurrentUserId] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authReady, setAuthReady] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [fantasyTheme, setFantasyTheme] = useState(() => localStorage.getItem('eduspace-theme') === 'fantasy')
  useEffect(() => { localStorage.setItem('eduspace-theme', fantasyTheme ? 'fantasy' : 'classic') }, [fantasyTheme])
  const [active, setActive] = useState('dashboard')
  const [adminSelectedSubject, setAdminSelectedSubject] = useState('')
  const [materials, setMaterials] = useState([])
  const [objectives, setObjectives] = useState([])
  const [videoLessons, setVideoLessons] = useState([])
  const [videoSearch, setVideoSearch] = useState('')
  const [videoSubjectFilter, setVideoSubjectFilter] = useState('Semua')
  const [videoFormOpen, setVideoFormOpen] = useState(false)
  const [editingVideoId, setEditingVideoId] = useState(null)
  const [selectedVideo, setSelectedVideo] = useState(null)
  const [videoTitle, setVideoTitle] = useState('')
  const [videoSubject, setVideoSubject] = useState('Bahasa Indonesia')
  const [videoDescription, setVideoDescription] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [videoSourceType, setVideoSourceType] = useState('youtube')
  const [videoFile, setVideoFile] = useState(null)
  const [videoSaving, setVideoSaving] = useState(false)
  const [objectiveSubject, setObjectiveSubject] = useState('Bahasa Indonesia')
  const [objectiveText, setObjectiveText] = useState('')
  const [editingObjectiveId, setEditingObjectiveId] = useState(null)
  const [objectiveSaving, setObjectiveSaving] = useState(false)
  const [objectiveView, setObjectiveView] = useState('menu')
  const [selectedObjectiveSubject, setSelectedObjectiveSubject] = useState('')
  const [modal, setModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('Materi')
  const [newSubject, setNewSubject] = useState('Bahasa Indonesia')
  const [newBodyHtml, setNewBodyHtml] = useState('<h2>Mulai menulis materi</h2><p>Ketik isi pembelajaran di sini...</p>')
  const editorRef = useRef(null)
  const [selectedMaterial, setSelectedMaterial] = useState(null)
  const [lkpdSubmissions, setLkpdSubmissions] = useState([])
  const [lkpdDraft, setLkpdDraft] = useState('')
  const [lkpdSaving, setLkpdSaving] = useState(false)
  const [selectedLKPDSubmission, setSelectedLKPDSubmission] = useState(null)
  const [editingMaterialId, setEditingMaterialId] = useState(null)
  const [expandedResultsQuizId, setExpandedResultsQuizId] = useState(null)
  const [query, setQuery] = useState('')
  const [quizzes, setQuizzes] = useState([])
  const [attempts, setAttempts] = useState([])
  const [adminAttempts, setAdminAttempts] = useState([])
  const [studentProfiles, setStudentProfiles] = useState([])
  const [selectedAttempt, setSelectedAttempt] = useState(null)
  const [manualGradeValues, setManualGradeValues] = useState({})
  const [gradeFeedback, setGradeFeedback] = useState('')
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizTitle, setQuizTitle] = useState('')
  const [quizSubject, setQuizSubject] = useState('Bahasa Indonesia')
  const [quizDescription, setQuizDescription] = useState('')
  const [builderQuestions, setBuilderQuestions] = useState([{ id: crypto.randomUUID(), q: '', type: 'multiple_choice', opts: ['Pilihan 1', 'Pilihan 2'], correct: 0, points: 10 }])
  const [quizMode, setQuizMode] = useState('list')
  const [editingQuizId, setEditingQuizId] = useState(null)
  const [reflection, setReflection] = useState('')
  const [reflectionSent, setReflectionSent] = useState(false)
  const [reflections, setReflections] = useState([])
  const [reflectionSaving, setReflectionSaving] = useState(false)
  const [reflectionMode, setReflectionMode] = useState('list')
  const [selectedReflectionTopic, setSelectedReflectionTopic] = useState(null)
  const [selectedAdminReflection, setSelectedAdminReflection] = useState(null)
  const [studentSubmissionModal, setStudentSubmissionModal] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [assignmentSubmissions, setAssignmentSubmissions] = useState([])
  const [selectedAssignment, setSelectedAssignment] = useState(null)
  const [assignmentTitle, setAssignmentTitle] = useState('')
  const [assignmentSubject, setAssignmentSubject] = useState('Bahasa Indonesia')
  const [assignmentInstructions, setAssignmentInstructions] = useState('')
  const [assignmentDueAt, setAssignmentDueAt] = useState('')
  const [assignmentSaving, setAssignmentSaving] = useState(false)
  const [assignmentCreateOpen, setAssignmentCreateOpen] = useState(false)
  const [assignmentDraft, setAssignmentDraft] = useState('')
  const [assignmentGradeTarget, setAssignmentGradeTarget] = useState(null)
  const [assignmentGrade, setAssignmentGrade] = useState('')
  const [assignmentFeedback, setAssignmentFeedback] = useState('')
  const [notice, setNotice] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notificationRows, setNotificationRows] = useState([])
  const [notificationError, setNotificationError] = useState('')
  const [notificationRefresh, setNotificationRefresh] = useState(0)
  const [creatorProfile, setCreatorProfile] = useState({ display_name: 'Tim EduSpace', bio: 'EduSpace dikembangkan sebagai ruang belajar digital yang menyenangkan, interaktif, dan mudah diakses oleh seluruh siswa.', avatar_url: '' })
  const [creatorDraft, setCreatorDraft] = useState({ display_name: 'Tim EduSpace', bio: 'EduSpace dikembangkan sebagai ruang belajar digital yang menyenangkan, interaktif, dan mudah diakses oleh seluruh siswa.', avatar_url: '' })
  const [creatorAvatarFile, setCreatorAvatarFile] = useState(null)
  const [creatorSaving, setCreatorSaving] = useState(false)
  const [creatorEditorOpen, setCreatorEditorOpen] = useState(false)
  const historyReadyRef = useRef(false)
  useEffect(() => {
    if (!loggedIn || !currentUserId) {
      setNotificationRows([])
      setNotificationError('')
      return
    }
    let mounted = true
    const loadNotifications = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('id,user_id,title,body,created_by,created_at,read_at')
        .order('created_at', { ascending: false })
        .limit(100)
      if (!mounted) return
      if (error) {
        setNotificationError(error.code === '42P01'
          ? 'Tabel notifikasi belum tersedia. Jalankan migrasi supabase/migrations/016_020_v60_features.sql di Supabase.'
          : `Notifikasi gagal dimuat: ${error.message}`)
        return
      }
      setNotificationError('')
      setNotificationRows(data || [])
    }
    loadNotifications()
    const timer = window.setInterval(loadNotifications, 30000)
    window.addEventListener('focus', loadNotifications)
    return () => {
      mounted = false
      window.clearInterval(timer)
      window.removeEventListener('focus', loadNotifications)
    }
  }, [loggedIn, currentUserId, notificationRefresh])
  const notificationItems = useMemo(() => {
    const items = []
    const add = (id, title, detail, date, page) => items.push({ id: String(id), title, detail, date: date || new Date().toISOString(), page, activity: true })
    if (role === 'admin') {
      reflections.forEach(x => add(`reflection-${x.id}`, 'Refleksi baru dikirim', x.student_name || 'Siswa mengirim refleksi', x.created_at, 'refleksi'))
      assignmentSubmissions.forEach(x => add(`assignment-${x.id}`, 'Tugas siswa dikumpulkan', x.student_name || 'Ada pengumpulan tugas baru', x.submitted_at, 'tugas'))
      lkpdSubmissions.forEach(x => add(`lkpd-${x.id}`, 'LKPD baru dikumpulkan', x.student_name || 'Ada jawaban LKPD baru', x.submitted_at, 'lkpd'))
      adminAttempts.forEach(x => add(`attempt-${x.id}`, 'Latihan selesai dikerjakan', x.student_name || 'Siswa menyelesaikan latihan', x.submitted_at, 'latihan'))
    } else {
      materials.forEach(x => add(`material-${x.id}`, 'Materi belajar tersedia', x.title, x.created_at, 'materi'))
      videoLessons.forEach(x => add(`video-${x.id}`, 'Video pembelajaran tersedia', x.title, x.created_at, 'video'))
      assignments.forEach(x => add(`task-${x.id}`, 'Tugas baru tersedia', x.title, x.created_at, 'tugas'))
      assignmentSubmissions.filter(x => x.user_id === currentUserId && (x.graded_at || x.score !== null)).forEach(x => add(`graded-task-${x.id}`, 'Tugas sudah dinilai', x.feedback || 'Nilai tugasmu sudah diperbarui', x.graded_at || x.submitted_at, 'nilai'))
      attempts.filter(x => x.graded_at || x.final_score !== null).forEach(x => add(`graded-quiz-${x.id}`, 'Hasil latihan diperbarui', x.feedback || 'Nilai latihanmu sudah tersedia', x.graded_at || x.submitted_at, 'nilai'))
      notificationRows.forEach(row => items.push({
        id: String(row.id), title: row.title, detail: row.body,
        date: row.created_at, page: 'notifikasi', read_at: row.read_at,
        persisted: true
      }))
    }
    return items.sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 30)
  }, [role, reflections, assignmentSubmissions, lkpdSubmissions, adminAttempts, materials, videoLessons, assignments, currentUserId, attempts, notificationRows])

  async function openNotification(item) {
    if (item.persisted && !item.read_at) {
      const readAt = new Date().toISOString()
      const { data, error } = await supabase.from('notifications').update({ read_at: readAt })
        .eq('id', item.id).eq('user_id', currentUserId)
        .select('id,user_id,title,body,created_by,created_at,read_at').single()
      if (error) setNotice(`Notifikasi belum bisa ditandai dibaca: ${error.message}`)
      else setNotificationRows(rows => rows.map(row => row.id === data.id ? data : row))
    }
    setNotificationOpen(false)
    setActive(item.page)
  }
  const unreadNotificationCount = notificationItems.filter(item => role === 'admin' ? !item.read_at : item.persisted && !item.read_at).length

  function pushAppHistory(extra = {}) {
    const snapshot = {
      __eduspace: true, active,
      selectedMaterial, selectedVideo, videoFormOpen, editingVideoId,
      selectedQuiz, selectedAttempt, selectedAssignment, assignmentGradeTarget,
      assignmentCreateOpen, expandedResultsQuizId, quizMode, modal,
      objectiveView, selectedObjectiveSubject, reflectionMode,
      selectedLKPDSubmission, selectedAdminReflection, editingMaterialId,
      adminSelectedSubject, ...extra
    }
    window.history.pushState(snapshot, '', window.location.pathname + window.location.search)
  }

  function closeAppSubView(fallback) {
    if (window.history.state?.__eduspace && window.history.state?.subview) {
      window.history.back()
    } else {
      fallback?.()
    }
  }

  useEffect(() => {
    if (!loggedIn || historyReadyRef.current) return
    historyReadyRef.current = true
    const baseState = { __eduspace: true, active: 'dashboard', base: true }
    window.history.replaceState(baseState, '', window.location.pathname + window.location.search)
    window.history.pushState({ __eduspace: true, active: 'dashboard', guard: true }, '', window.location.pathname + window.location.search)
    const handlePopState = (event) => {
      if (event.state?.__eduspace) {
        const state = event.state
        setActive(state.active || 'dashboard')
        setSelectedMaterial(state.selectedMaterial || null)
        setSelectedVideo(state.selectedVideo || null)
        setVideoFormOpen(Boolean(state.videoFormOpen))
        setEditingVideoId(state.editingVideoId || null)
        setSelectedQuiz(state.selectedQuiz || null)
        setSelectedAttempt(state.selectedAttempt || null)
        setSelectedAssignment(state.selectedAssignment || null)
        setAssignmentGradeTarget(state.assignmentGradeTarget || null)
        setAssignmentCreateOpen(Boolean(state.assignmentCreateOpen))
        setExpandedResultsQuizId(state.expandedResultsQuizId || null)
        setQuizMode(state.quizMode || 'list')
        setModal(Boolean(state.modal))
        setAdminSelectedSubject(state.adminSelectedSubject || '')
        setEditingMaterialId(state.editingMaterialId || null)
        setObjectiveView(state.objectiveView || 'menu')
        setSelectedObjectiveSubject(state.selectedObjectiveSubject || '')
        setReflectionMode(state.reflectionMode || 'list')
        setSelectedAdminReflection(state.selectedAdminReflection || null)
        setSelectedLKPDSubmission(state.selectedLKPDSubmission || null)
        setMobileOpen(false)
        setAnswers({})
      } else {
        // Keep the browser inside EduSpace instead of returning to Chrome's start page.
        setActive('dashboard')
        setSelectedMaterial(null)
        setSelectedQuiz(null)
        setSelectedAttempt(null)
        setSelectedAssignment(null)
        setAssignmentGradeTarget(null)
        setExpandedResultsQuizId(null)
        setQuizMode('list')
        setModal(false)
        setAssignmentCreateOpen(false)
        window.history.pushState({ __eduspace: true, active: 'dashboard', guard: true }, '', window.location.pathname + window.location.search)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [loggedIn])

  useEffect(() => {
    if (modal && editorRef.current) editorRef.current.innerHTML = safeRichHtml(newBodyHtml)
  }, [modal, editingMaterialId])

  useEffect(() => {
    let mounted = true
    const loadSession = async (session) => {
      if (!mounted) return
      if (!session?.user) {
        setEmail('')
        setCurrentUserId('')
        setLoggedIn(false)
        setUserName('')
        setRole('student')
        setMaterials([])
        setAuthReady(true)
        return
      }
      setEmail(session.user.email || '')
      setCurrentUserId(session.user.id)
      const { data: profile, error: profileError } = await supabase
        .from('profiles').select('full_name, role').eq('id', session.user.id).single()
      if (!mounted) return
      if (profileError) {
        setNotice('Akun masuk, tetapi profil belum terbaca. Pastikan SQL V5 sudah dijalankan.')
        setRole('student')
        setUserName(session.user.email || 'Siswa')
        setProfileName(session.user.email?.split('@')[0] || 'Siswa')
      } else {
        setRole(profile.role === 'admin' ? 'admin' : 'student')
        setUserName(profile.full_name || session.user.email || 'Siswa')
        setProfileName(profile.full_name || '')
      }
      const { data: creatorRow, error: creatorError } = await supabase.from('creator_profile').select('*').eq('id', 1).maybeSingle()
      if (!creatorError && creatorRow) {
        const creator = { display_name: creatorRow.display_name || 'Tim EduSpace', bio: creatorRow.bio || '', avatar_url: creatorRow.avatar_url || '' }
        setCreatorProfile(creator); setCreatorDraft(creator)
      }
      const { data: rows, error: materialError } = await supabase
        .from('materials').select('*').order('created_at', { ascending: false })
      if (!mounted) return
      if (materialError) {
        setNotice('Belum dapat memuat materi. Pastikan tabel dan kebijakan database sudah dibuat.')
      } else {
        setMaterials(rows.map(row => ({
          id: row.id, title: row.title, category: row.category, subject: row.subject, body_html: row.body_html || '',
          updated: new Date(row.updated_at || row.created_at).toLocaleDateString('id-ID')
        })))
      }
      const { data: objectiveRows, error: objectiveError } = await supabase
        .from('learning_objectives').select('*').order('subject').order('sort_order').order('created_at')
      if (!mounted) return
      if (objectiveError) {
        if (objectiveError.code !== '42P01') setNotice(`Tujuan pembelajaran belum dapat dimuat: ${objectiveError.message}. Pastikan migrasi V18 sudah dijalankan.`)
      } else {
        setObjectives(objectiveRows || [])
      }
      const { data: videoRows, error: videoError } = await supabase
        .from('video_lessons').select('*').order('subject').order('created_at', { ascending: false })
      if (!mounted) return
      if (videoError) {
        if (videoError.code !== '42P01') setNotice(`Video pembelajaran belum dapat dimuat: ${videoError.message}. Jalankan perbaikan akses database V32 (migration 012_video_lessons_permissions.sql).`)
      } else {
        const signedVideoRows = await Promise.all((videoRows || []).map(async row => {
          if (!row.storage_path) return row
          const { data: signed, error: signedError } = await supabase.storage.from('video-lessons').createSignedUrl(row.storage_path, 3600)
          return { ...row, playback_url: signedError ? null : signed?.signedUrl || null }
        }))
        setVideoLessons(signedVideoRows)
      }
      const { data: reflectionRows, error: reflectionError } = await supabase
        .from('work_reflections').select('*').order('created_at', { ascending: false })
      if (!mounted) return
      if (!reflectionError) {
        let rowsWithNames = reflectionRows || []
        if (profile?.role === 'admin') {
          const { data: reflectionProfiles } = await supabase.from('profiles').select('id, full_name').eq('role', 'student')
          const names = Object.fromEntries((reflectionProfiles || []).map(item => [item.id, item.full_name || 'Siswa']))
          rowsWithNames = rowsWithNames.map(item => ({ ...item, student_name: names[item.user_id] || 'Siswa' }))
        }
        setReflections(rowsWithNames)
      } else if (reflectionError.code !== '42P01') {
        setNotice(`Refleksi belum dapat dimuat: ${reflectionError.message}. Pastikan migrasi V21 sudah dijalankan.`)
      }
      const [{ data: quizRows, error: quizError }, { data: attemptRows, error: attemptError }] = await Promise.all([
        supabase.from('quizzes').select('*').eq('is_published', true).order('created_at', { ascending: false }),
        supabase.from('quiz_attempts').select('*').eq('user_id', session.user.id).order('submitted_at', { ascending: false })
      ])
      if (!mounted) return
      if (!quizError) setQuizzes(quizRows || [])
      if (!attemptError) setAttempts(attemptRows || [])
      const [{ data: assignmentRows, error: assignmentError }, { data: submissionRows, error: submissionError }] = await Promise.all([
        supabase.from('assignments').select('*').order('created_at', { ascending: false }),
        supabase.from('assignment_submissions').select('*').order('submitted_at', { ascending: false })
      ])
      if (!mounted) return
      if (!assignmentError) setAssignments(assignmentRows || [])
      else setNotice(`Tugas belum dapat dimuat. Pastikan migrasi V14 sudah dijalankan: ${assignmentError.message}`)
      if (!submissionError) {
        let submissionsWithNames = submissionRows || []
        if (profile?.role === 'admin') {
          const [{ data: profileRows, error: profileRowsError }, { data: allQuizAttempts, error: allQuizAttemptsError }] = await Promise.all([
            supabase.from('profiles').select('id, full_name, role').eq('role', 'student').order('full_name'),
            supabase.rpc('admin_list_quiz_attempts')
          ])
          if (!profileRowsError) {
            setStudentProfiles(profileRows || [])
            const nameById = Object.fromEntries((profileRows || []).map(item => [item.id, item.full_name]))
            submissionsWithNames = submissionsWithNames.map(item => ({ ...item, student_name: nameById[item.user_id] || 'Siswa' }))
          }
          if (!allQuizAttemptsError) setAdminAttempts(allQuizAttempts || [])
          else setNotice(`Ringkasan hasil latihan admin belum dapat dimuat: ${allQuizAttemptsError.message}`)
        }
        setAssignmentSubmissions(submissionsWithNames)
      } else setNotice(`Pengumpulan tugas belum dapat dimuat: ${submissionError.message}`)
      const { data: lkpdRows, error: lkpdError } = await supabase.from('lkpd_submissions').select('*').order('submitted_at', { ascending: false })
      if (!mounted) return
      if (!lkpdError) {
        let rowsWithNames = lkpdRows || []
        if (profile?.role === 'admin') {
          const { data: lkpdProfiles, error: lkpdProfilesError } = await supabase.from('profiles').select('id, full_name').eq('role', 'student')
          if (!lkpdProfilesError) {
            const names = Object.fromEntries((lkpdProfiles || []).map(p => [p.id, p.full_name || 'Siswa']))
            rowsWithNames = rowsWithNames.map(row => ({ ...row, student_name: names[row.user_id] || 'Siswa' }))
          }
        }
        setLkpdSubmissions(rowsWithNames)
      } else if (lkpdError.code !== '42P01') setNotice(`LKPD belum dapat dimuat: ${lkpdError.message}. Jalankan migrasi V28.`)
      setLoggedIn(true)
      setAuthReady(true)
    }
    supabase.auth.getSession().then(({ data }) => loadSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => loadSession(session), 0)
    })
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const nav = [
    { section: 'MENU UTAMA' },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tujuan', label: 'Tujuan Pembelajaran', icon: Target },
    { id: 'materi', label: 'Materi', icon: BookOpen },
    { id: 'video', label: 'Video Pembelajaran', icon: Video },
    { id: 'pembelajaran', label: 'Pembelajaran', icon: GraduationCap },
    { id: 'contoh', label: 'Contoh Teks', icon: FileText },
    { id: 'lkpd', label: 'LKPD', icon: ClipboardList },
    { id: 'latihan', label: 'Latihan Soal', icon: Brain },
    { id: 'tugas', label: 'Tugas Menulis', icon: PenLine },
    { id: 'evaluasi', label: 'Evaluasi', icon: ClipboardCheck },
    { id: 'refleksi', label: 'Refleksi Kerja', icon: MessageCircle },
    { id: 'pustaka', label: 'Daftar Pustaka', icon: Library },
    { id: 'nilai', label: 'Ringkasan Nilai', icon: ChartNoAxesColumn },
    { id: 'laporan', label: 'Laporan Kemajuan', icon: ChartNoAxesColumn },
    { id: 'notifikasi', label: 'Notifikasi', icon: Bell },
    { section: 'LAINNYA' },
    { id: 'akun', label: 'Profil Saya', icon: UserRound },
    { id: 'profil', label: 'Profil Pembuat', icon: UserCog },
  ]
  const activeLabel = nav.find(n => n.id === active)?.label || 'Dashboard'
  const filteredMaterials = useMemo(() => materials.filter(m => `${m.title} ${m.category}`.toLowerCase().includes(query.toLowerCase())), [materials, query])

  async function login(e) {
    e.preventDefault()
    setAuthLoading(true)
    setNotice('')
    const result = isSignUp
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: signupName.trim() || email.split('@')[0].replace(/[._-]/g, ' ') } } })
      : await supabase.auth.signInWithPassword({ email, password })
    setAuthLoading(false)
    if (result.error) {
      setNotice(result.error.message)
      return
    }
    if (isSignUp) {
      setNotice('Pendaftaran berhasil. Jika konfirmasi email aktif, cek email untuk verifikasi sebelum login.')
    } else {
      setActive('dashboard')
    }
  }

  async function saveProfileName(e) {
    e.preventDefault()
    const cleanName = profileName.trim()
    if (!cleanName) { setNotice('Nama tampilan tidak boleh kosong.'); return }
    if (cleanName.length > 60) { setNotice('Nama maksimal 60 karakter.'); return }
    setProfileSaving(true)
    const { data: authData } = await supabase.auth.getUser()
    if (!authData.user) { setProfileSaving(false); setNotice('Sesi akun tidak ditemukan. Silakan masuk kembali.'); return }
    const { error } = await supabase.from('profiles').update({ full_name: cleanName }).eq('id', authData.user.id)
    setProfileSaving(false)
    if (error) { setNotice(`Nama gagal disimpan: ${error.message}. Pastikan migrasi profil sudah dijalankan.`); return }
    setUserName(cleanName)
    setProfileName(cleanName)
    setNotice('Nama tampilan berhasil diperbarui.')
  }

  async function saveCreatorProfile(e) {
    e.preventDefault()
    const payload = { display_name: creatorDraft.display_name.trim(), bio: creatorDraft.bio.trim(), avatar_url: creatorDraft.avatar_url || '', updated_at: new Date().toISOString() }
    if (!payload.display_name || !payload.bio) { setNotice('Nama dan deskripsi profil pembuat wajib diisi.'); return }
    if (creatorAvatarFile && (!['image/jpeg', 'image/png', 'image/webp'].includes(creatorAvatarFile.type) || creatorAvatarFile.size > 2 * 1024 * 1024)) {
      setNotice('Foto harus JPG, PNG, atau WebP dengan ukuran maksimal 2 MB.'); return
    }
    setCreatorSaving(true)
    let uploadedPath = ''
    if (creatorAvatarFile) {
      const extension = creatorAvatarFile.name.split('.').pop()?.toLowerCase() || 'jpg'
      uploadedPath = `creator/${Date.now()}-${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('creator-profile').upload(uploadedPath, creatorAvatarFile, { cacheControl: '3600', upsert: false, contentType: creatorAvatarFile.type })
      if (uploadError) { setCreatorSaving(false); setNotice(`Foto profil gagal diunggah: ${uploadError.message}. Jalankan migration 014_creator_profile_photo.sql.`); return }
      payload.avatar_url = supabase.storage.from('creator-profile').getPublicUrl(uploadedPath).data.publicUrl
    }
    const oldAvatarUrl = creatorProfile.avatar_url
    const { error } = await supabase.from('creator_profile').upsert({ id: 1, ...payload })
    setCreatorSaving(false)
    if (error) {
      if (uploadedPath) await supabase.storage.from('creator-profile').remove([uploadedPath])
      setNotice(`Profil pembuat gagal disimpan: ${error.message}. Jalankan migration 014_creator_profile_photo.sql.`); return
    }
    setCreatorProfile({ display_name: payload.display_name, bio: payload.bio, avatar_url: payload.avatar_url })
    setCreatorDraft({ display_name: payload.display_name, bio: payload.bio, avatar_url: payload.avatar_url })
    setCreatorAvatarFile(null)
    if (oldAvatarUrl && (uploadedPath || !payload.avatar_url || payload.avatar_url !== oldAvatarUrl)) {
      try { const oldPath = new URL(oldAvatarUrl).pathname.split('/creator-profile/')[1]; if (oldPath) await supabase.storage.from('creator-profile').remove([decodeURIComponent(oldPath)]) } catch { /* Foto lama boleh tetap tersimpan bila URL tidak cocok. */ }
    }
    setNotice('Profil pembuat berhasil diperbarui.')
    setCreatorEditorOpen(false)
  }

  async function saveObjective(e) {
    e.preventDefault()
    const subject = objectiveSubject.trim()
    const objective = objectiveText.trim()
    if (!subject || !objective) return
    setObjectiveSaving(true)
    const payload = { subject, objective }
    const result = editingObjectiveId
      ? await supabase.from('learning_objectives').update(payload).eq('id', editingObjectiveId).select().single()
      : await supabase.from('learning_objectives').insert({ ...payload, created_by: currentUserId }).select().single()
    setObjectiveSaving(false)
    if (result.error) {
      setNotice(`Gagal menyimpan tujuan pembelajaran: ${result.error.message}. Pastikan migrasi V18 sudah dijalankan.`)
      return
    }
    setObjectives(current => editingObjectiveId
      ? current.map(item => item.id === editingObjectiveId ? result.data : item)
      : [...current, result.data].sort((a,b) => a.subject.localeCompare(b.subject, 'id') || a.created_at.localeCompare(b.created_at)))
    setObjectiveText('')
    setEditingObjectiveId(null)
    setObjectiveView('menu')
    setSelectedObjectiveSubject('')
    setNotice(editingObjectiveId ? 'Tujuan pembelajaran berhasil diperbarui.' : 'Tujuan pembelajaran berhasil ditambahkan.')
  }

  function editObjective(item) {
    setEditingObjectiveId(item.id)
    setObjectiveSubject(item.subject)
    setObjectiveText(item.objective)
  }

  function cancelObjectiveEdit() {
    setEditingObjectiveId(null)
    setObjectiveText('')
    setObjectiveSubject('Bahasa Indonesia')
  }

  async function deleteObjective(item) {
    if (!window.confirm(`Hapus tujuan pembelajaran "${item.objective}"?`)) return
    const { error } = await supabase.from('learning_objectives').delete().eq('id', item.id)
    if (error) {
      setNotice(`Gagal menghapus tujuan pembelajaran: ${error.message}`)
      return
    }
    setObjectives(current => current.filter(row => row.id !== item.id))
    if (editingObjectiveId === item.id) cancelObjectiveEdit()
    setNotice('Tujuan pembelajaran berhasil dihapus.')
  }

  async function addMaterial(e) {
    e.preventDefault()
    if (!newTitle.trim()) return
    const payload = { title: newTitle.trim(), category: newCategory, subject: newSubject.trim() || 'Umum', body_html: editorRef.current?.innerHTML || newBodyHtml }
    const result = editingMaterialId
      ? await supabase.from('materials').update(payload).eq('id', editingMaterialId).select().single()
      : await supabase.from('materials').insert(payload).select().single()
    const { data, error } = result
    if (error) { setNotice(`Gagal menyimpan konten: ${error.message}. Pastikan migrasi V11 sudah dijalankan.`); return }
    const mapped = { id: data.id, title: data.title, category: data.category, subject: data.subject, body_html: data.body_html || '', updated: 'Baru saja' }
    setMaterials(current => editingMaterialId ? current.map(m => m.id === editingMaterialId ? mapped : m) : [mapped, ...current])
    setNewTitle(''); setNewSubject('Bahasa Indonesia'); setNewBodyHtml('<h2>Mulai menulis materi</h2><p>Ketik isi pembelajaran di sini...</p>')
    setEditingMaterialId(null); setModal(false)
    setNotice(editingMaterialId ? 'Konten berhasil diperbarui.' : 'Konten berhasil disimpan ke database.')
  }

  function openMaterialEditor(material = null, category = null, subject = null) {
    pushAppHistory({ subview: 'material-editor', modal: true, editingMaterialId: material?.id || null })
    setEditingMaterialId(material?.id || null)
    setNewTitle(material?.title || '')
    setNewCategory(material?.category || category || newCategory)
    setNewSubject(material?.subject || subject || 'Bahasa Indonesia')
    setNewBodyHtml(material?.body_html || '<h2>Mulai menulis materi</h2><p>Ketik isi pembelajaran di sini...</p>')
    setModal(true)
  }

  function formatEditor(command, value = null) {
    editorRef.current?.focus()
    document.execCommand(command, false, value)
    if (editorRef.current) setNewBodyHtml(editorRef.current.innerHTML)
  }

  async function deleteMaterial(id) {
    const item = materials.find(m => m.id === id)
    if (!item) return
    if (!window.confirm(`Yakin ingin menghapus "${item.title}"?\\nKonten akan dihapus dari database.`)) return
    const { error } = await supabase.from('materials').delete().eq('id', id)
    if (error) {
      setNotice(`Gagal menghapus materi: ${error.message}`)
      return
    }
    setMaterials(current => current.filter(m => m.id !== id))
    setNotice('Konten berhasil dihapus dari database.')
  }

  async function submitReflection(e) {
    e.preventDefault()
    const content = reflection.trim()
    if (!content || !currentUserId) return
    setReflectionSaving(true)
    const { data, error } = await supabase.from('work_reflections').insert({ user_id: currentUserId, content }).select().single()
    setReflectionSaving(false)
    if (error) {
      setNotice(`Refleksi gagal disimpan: ${error.message}. Pastikan migrasi V21 sudah dijalankan.`)
      return
    }
    setReflections(current => [{ ...data, student_name: userName }, ...current])
    setReflection('')
    setReflectionSent(true)
    setReflectionMode('list')
    setSelectedReflectionTopic(null)
  }

  async function logout() {
    if (!window.confirm('Yakin ingin keluar dari akun EduSpace?')) return
    historyReadyRef.current = false
    const { error } = await supabase.auth.signOut()
    if (error) setNotice(error.message)
  }

  async function submitQuiz() {
    if (!selectedQuiz || !selectedQuiz.questions?.length) return
    if (selectedQuiz.questions.some((q,i) => answers[i] === undefined || answers[i] === '' || (Array.isArray(answers[i]) && !answers[i].length))) { setNotice('Masih ada pertanyaan yang belum dijawab.'); return }
    if (attempts.some(a => a.quiz_id === selectedQuiz.id)) {
      setNotice('Latihan ini sudah pernah kamu kerjakan. Kamu hanya bisa mengirim satu kali.')
      return
    }
    setQuizLoading(true)
    const { data: score, error: scoreError } = await supabase.rpc('submit_quiz_attempt', { p_quiz_id: selectedQuiz.id, p_answers: answers })
    if (scoreError) {
      setQuizLoading(false)
      setNotice(scoreError.code === '23505' ? 'Latihan ini sudah pernah kamu kerjakan. Jawaban kedua tidak diterima.' : `Gagal menyimpan jawaban: ${scoreError.message}`)
      return
    }
    const { data: userData } = await supabase.auth.getUser()
    const { data, error } = await supabase.from('quiz_attempts').select('id, quiz_id, score, final_score, feedback, graded_at, submitted_at').eq('quiz_id', selectedQuiz.id).eq('user_id', userData.user.id).single()
    setQuizLoading(false)
    if (error) {
      setNotice(error.code === '23505' ? 'Latihan ini sudah pernah kamu kerjakan. Jawaban kedua tidak diterima.' : `Gagal menyimpan jawaban: ${error.message}`)
      return
    }
    setAttempts(current => [...current, data])
    setSelectedQuiz(null)
    setAnswers({})
    setNotice(`Jawaban berhasil dikirim. Nilaimu ${score}. Latihan ini sudah terkunci.`)
  }

  async function loadAdminAttempts(quizId) {
    setQuizLoading(true)
    const { data, error } = await supabase.rpc('admin_list_quiz_attempts')
    setQuizLoading(false)
    if (error) { setNotice(`Belum bisa memuat hasil siswa: ${error.message}. Pastikan migrasi V8 sudah dijalankan.`); return }
    setAdminAttempts(data || [])
    pushAppHistory({ subview: 'results', quizId, expandedResultsQuizId: quizId })
    setExpandedResultsQuizId(quizId)
    setSelectedAttempt(null)
  }

  function formatAttemptAnswer(question, answer) {
    if (answer === undefined || answer === null || answer === '') return 'Tidak dijawab'
    if (question.type === 'multiple_choice') return question.opts?.[Number(answer)] ?? String(answer)
    if (question.type === 'checkbox') return Array.isArray(answer) ? answer.map(index => question.opts?.[index] ?? index).join(', ') : String(answer)
    return String(answer)
  }

  function openGrading(attempt) {
    pushAppHistory({ subview: 'quiz-grading', selectedAttempt: attempt })
    setSelectedAttempt(attempt)
    setManualGradeValues(attempt.manual_grades || {})
    setGradeFeedback(attempt.feedback || '')
  }

  async function saveManualGrade() {
    if (!selectedAttempt) return
    const essayQuestions = (selectedAttempt.questions || []).map((q, i) => ({ q, i })).filter(x => x.q.type === 'paragraph')
    const invalidGrade = essayQuestions.some(({ q, i }) => manualGradeValues[i] === '' || !Number.isFinite(Number(manualGradeValues[i])) || Number(manualGradeValues[i]) < 0 || Number(manualGradeValues[i]) > Number(q.points || 10))
    if (invalidGrade) { setNotice('Periksa kembali nilai esai. Nilai harus diisi dan tidak boleh melebihi poin maksimal.'); return }
    setQuizLoading(true)
    const { data, error } = await supabase.rpc('admin_grade_quiz_attempt', {
      p_attempt_id: selectedAttempt.attempt_id,
      p_manual_grades: manualGradeValues,
      p_feedback: gradeFeedback
    })
    setQuizLoading(false)
    if (error) { setNotice(`Gagal menyimpan nilai: ${error.message}`); return }
    setAdminAttempts(current => current.map(a => a.attempt_id === selectedAttempt.attempt_id
      ? { ...a, manual_grades: manualGradeValues, feedback: gradeFeedback, final_score: data, graded_at: new Date().toISOString() }
      : a))
    setSelectedAttempt(null)
    setNotice(`Nilai akhir ${data} berhasil disimpan dan dapat dilihat siswa.`)
  }

  function updateBuilderQuestion(id, patch) {
    setBuilderQuestions(current => current.map(q => q.id === id ? { ...q, ...patch } : q))
  }

  function addBuilderQuestion() {
    setBuilderQuestions(current => [...current, { id: crypto.randomUUID(), q: '', type: 'multiple_choice', opts: ['Pilihan 1', 'Pilihan 2'], correct: 0, points: 10 }])
  }

  async function createQuiz(e) {
    e.preventDefault()
    const invalid = builderQuestions.some(q => !q.q.trim() ||
      (q.type === 'multiple_choice' && (q.opts.length < 2 || q.opts.some(x => !x.trim()) || !Number.isInteger(Number(q.correct)) || Number(q.correct) >= q.opts.length)) ||
      (q.type === 'checkbox' && (q.opts.length < 2 || q.opts.some(x => !x.trim()) || !Array.isArray(q.correct) || !q.correct.length || q.correct.some(v => v >= q.opts.length))) ||
      ((q.type === 'short_answer') && !String(q.correct || '').trim()))
    if (!quizTitle.trim() || !builderQuestions.length || invalid) {
      setNotice('Lengkapi judul dan semua pertanyaan. Pilihan ganda perlu minimal 2 opsi dan jawaban benar.')
      return
    }
    setQuizLoading(true)
    const safeQuestions = builderQuestions.map(q => ({
      q: q.q.trim(), type: q.type, points: Math.max(1, Number(q.points) || 10),
      ...(q.type === 'multiple_choice' || q.type === 'checkbox' ? { opts: q.opts.map(x => x.trim()) } : {})
    }))
    const answerKeys = builderQuestions.map(q => {
      if (q.type === 'multiple_choice') return Number(q.correct)
      if (q.type === 'checkbox') return q.correct.map(Number).sort((a,b)=>a-b)
      if (q.type === 'short_answer') return String(q.correct).trim()
      return null
    })
    let result
    const user = (await supabase.auth.getUser()).data.user
    if (editingQuizId) {
      result = await supabase.from('quizzes').update({
        title: quizTitle.trim(), subject: quizSubject.trim(), description: quizDescription.trim(),
        questions: safeQuestions, is_published: true
      }).eq('id', editingQuizId).select().single()
      if (!result.error) {
        const { error: keyError } = await supabase.from('quiz_answer_keys').upsert({ quiz_id: editingQuizId, answers: answerKeys })
        if (keyError) result.error = keyError
      }
    } else {
      result = await supabase.from('quizzes').insert({
        title: quizTitle.trim(), subject: quizSubject.trim(), description: quizDescription.trim(),
        questions: safeQuestions, is_published: true, created_by: user.id
      }).select().single()
      if (!result.error) {
        const { error: keyError } = await supabase.from('quiz_answer_keys').insert({ quiz_id: result.data.id, answers: answerKeys })
        if (keyError) {
          await supabase.from('quizzes').delete().eq('id', result.data.id)
          result.error = keyError
        }
      }
    }
    setQuizLoading(false)
    if (result.error) { setNotice(`Gagal menyimpan latihan: ${result.error.message}`); return }
    if (editingQuizId) setQuizzes(current => current.map(q => q.id === editingQuizId ? result.data : q))
    else setQuizzes(current => [result.data, ...current])
    setQuizTitle(''); setQuizDescription(''); setBuilderQuestions([{ id: crypto.randomUUID(), q: '', type: 'multiple_choice', opts: ['Pilihan 1', 'Pilihan 2'], correct: 0, points: 10 }])
    setEditingQuizId(null); setQuizMode('list')
    setNotice(editingQuizId ? 'Latihan berhasil diperbarui.' : 'Paket latihan berhasil diterbitkan.')
  }

  async function editQuiz(quiz) {
    const { data: keyRow, error } = await supabase.from('quiz_answer_keys').select('answers').eq('quiz_id', quiz.id).single()
    if (error) { setNotice(`Kunci jawaban tidak dapat dimuat: ${error.message}`); return }
    pushAppHistory({subview:'quiz-builder',quizMode:'builder',editingQuizId:quiz.id})
    setQuizTitle(quiz.title); setQuizSubject(quiz.subject || 'Umum'); setQuizDescription(quiz.description || '')
    setBuilderQuestions((quiz.questions || []).map((q,i) => ({
      id: crypto.randomUUID(), q: q.q || '', type: q.type || 'multiple_choice',
      opts: q.opts || ['Pilihan 1','Pilihan 2'], correct: keyRow.answers?.[i] ?? 0, points: q.points || 10
    })))
    setEditingQuizId(quiz.id); setQuizMode('builder')
  }

  async function deleteQuiz(quiz) {
    if (!window.confirm(`Hapus paket "${quiz.title}"? Semua riwayat pengerjaan paket ini juga akan terhapus.`)) return
    const { error } = await supabase.from('quizzes').delete().eq('id', quiz.id)
    if (error) { setNotice(`Gagal menghapus latihan: ${error.message}`); return }
    setQuizzes(current => current.filter(q => q.id !== quiz.id))
    setNotice('Paket latihan berhasil dihapus.')
  }

  function openAssignment(assignment, draft = '') {
    pushAppHistory({ active: 'tugas', subview: 'assignment', assignmentId: assignment.id, selectedAssignment: assignment })
    setSelectedAssignment(assignment)
    setAssignmentDraft(draft)
    setAssignmentGradeTarget(null)
  }

  async function createAssignment(e) {
    e.preventDefault()
    if (assignmentSaving) return
    if (!assignmentTitle.trim() || !assignmentInstructions.trim() || !assignmentDueAt) {
      setNotice('Lengkapi judul, instruksi, dan batas waktu tugas.')
      return
    }
    const due = new Date(assignmentDueAt)
    if (Number.isNaN(due.getTime()) || due.getTime() <= Date.now()) {
      setNotice('Batas waktu harus dipilih pada waktu yang akan datang.')
      return
    }
    const { data: userData, error: authError } = await supabase.auth.getUser()
    if (authError || !userData?.user?.id) {
      setNotice('Sesi login tidak ditemukan. Silakan masuk kembali sebelum menerbitkan tugas.')
      return
    }
    setAssignmentSaving(true)
    const { data, error } = await supabase.from('assignments').insert({
      title: assignmentTitle.trim(), subject: assignmentSubject.trim() || 'Umum',
      instructions: assignmentInstructions.trim(), due_at: due.toISOString(), created_by: userData.user.id, is_published: true
    }).select().single()
    setAssignmentSaving(false)
    if (error) { setNotice(`Tugas gagal dibuat: ${error.message}`); return }
    setAssignments(current => [data, ...current])
    setAdminSelectedSubject(data.subject || 'Umum')
    setAssignmentTitle(''); setAssignmentSubject('Bahasa Indonesia'); setAssignmentInstructions(''); setAssignmentDueAt('')
    setAssignmentCreateOpen(false)
    setNotice('Tugas berhasil diterbitkan.')
  }

  async function deleteAssignment(assignment) {
    if (!window.confirm(`Hapus tugas \"${assignment.title}\" beserta pengumpulannya?`)) return
    const { error } = await supabase.from('assignments').delete().eq('id', assignment.id)
    if (error) { setNotice(`Tugas gagal dihapus: ${error.message}`); return }
    setAssignments(current => current.filter(item => item.id !== assignment.id))
    setAssignmentSubmissions(current => current.filter(item => item.assignment_id !== assignment.id))
    if (selectedAssignment?.id === assignment.id) setSelectedAssignment(null)
    setNotice('Tugas berhasil dihapus.')
  }

  async function submitLKPD(e) {
    e.preventDefault()
    if (lkpdSaving) return
    if (!currentUserId) { setNotice('Sesi login tidak ditemukan. Silakan masuk kembali.'); return }
    if (!selectedMaterial || !lkpdDraft.trim()) { setNotice('Isi jawaban LKPD terlebih dahulu.'); return }
    setLkpdSaving(true)
    const existing = lkpdSubmissions.find(item => item.worksheet_id === selectedMaterial.id && item.user_id === currentUserId)
    const result = existing
      ? await supabase.from('lkpd_submissions').update({ answer: lkpdDraft.trim(), submitted_at: new Date().toISOString() }).eq('id', existing.id).select().single()
      : await supabase.from('lkpd_submissions').insert({ worksheet_id: selectedMaterial.id, user_id: currentUserId, answer: lkpdDraft.trim() }).select().single()
    setLkpdSaving(false)
    if (result.error) { setNotice(`Jawaban LKPD gagal disimpan: ${result.error.message}. Pastikan migrasi V28 sudah dijalankan.`); return }
    const updated = { ...result.data, student_name: userName }
    setLkpdSubmissions(current => existing ? current.map(item => item.id === existing.id ? updated : item) : [updated, ...current])
    setNotice(existing ? 'Jawaban LKPD berhasil diperbarui.' : 'Jawaban LKPD berhasil dikumpulkan.')
  }

  async function saveAssignmentSubmission(e) {
    e.preventDefault()
    if (assignmentSaving) return
    if (!currentUserId) { setNotice('Sesi login tidak ditemukan. Silakan masuk kembali.'); return }
    if (!selectedAssignment || !assignmentDraft.trim()) { setNotice('Tulis jawaban sebelum mengumpulkan.'); return }
    const dueAt = new Date(selectedAssignment.due_at).getTime()
    if (!Number.isFinite(dueAt) || dueAt <= Date.now()) { setNotice('Batas waktu tugas sudah lewat atau tidak valid. Pengumpulan dan perubahan jawaban ditutup.'); return }
    const existing = assignmentSubmissions.find(item => item.assignment_id === selectedAssignment.id && item.user_id === currentUserId)
    if (existing?.graded_at) { setNotice('Jawaban sudah dinilai dan dikunci. Kamu masih bisa membuka riwayat jawaban, tetapi tidak bisa mengubahnya.'); return }
    const { data: userData, error: authError } = await supabase.auth.getUser()
    if (authError || !userData?.user?.id || userData.user.id !== currentUserId) { setNotice('Sesi akun berubah. Silakan muat ulang halaman dan masuk kembali.'); return }
    setAssignmentSaving(true)
    const result = existing
      ? await supabase.from('assignment_submissions').update({ content: assignmentDraft.trim() }).eq('id', existing.id).select().single()
      : await supabase.from('assignment_submissions').insert({ assignment_id: selectedAssignment.id, user_id: userData.user.id, content: assignmentDraft.trim() }).select().single()
    setAssignmentSaving(false)
    if (result.error) { setNotice(`Jawaban gagal disimpan: ${result.error.message}`); return }
    setAssignmentSubmissions(current => existing ? current.map(item => item.id === existing.id ? result.data : item) : [result.data, ...current])
    setAssignmentDraft('')
    setSelectedAssignment(null)
    closeAppSubView()
    setNotice(existing ? 'Jawaban berhasil diperbarui sebelum deadline. Kamu kembali ke daftar tugas.' : 'Tugas berhasil dikumpulkan. Kamu kembali ke daftar tugas.')
  }

  async function saveAssignmentGrade(e) {
    e.preventDefault()
    if (assignmentSaving || !assignmentGradeTarget) return
    const score = Number(assignmentGrade)
    if (assignmentGrade === '' || !Number.isFinite(score) || score < 0 || score > 100) { setNotice('Nilai harus berupa angka antara 0 sampai 100.'); return }
    setAssignmentSaving(true)
    const { data, error } = await supabase.from('assignment_submissions').update({ score, feedback: assignmentFeedback.trim(), graded_at: new Date().toISOString() }).eq('id', assignmentGradeTarget.id).select().single()
    setAssignmentSaving(false)
    if (error) { setNotice(`Nilai tugas gagal disimpan: ${error.message}`); return }
    setAssignmentSubmissions(current => current.map(item => item.id === data.id ? data : item))
    setAssignmentGradeTarget(null); setAssignmentGrade(''); setAssignmentFeedback('')
    setNotice('Nilai dan komentar tugas berhasil disimpan.')
  }

  function openVideoForm(video = null) {
    pushAppHistory({ subview: 'video-form', videoFormOpen: true, editingVideoId: video?.id || null, selectedVideo: null })
    setEditingVideoId(video?.id || null)
    setVideoTitle(video?.title || '')
    setVideoSubject(video?.subject || adminSelectedSubject || 'Bahasa Indonesia')
    setVideoDescription(video?.description || '')
    setVideoUrl(video?.video_url || '')
    setVideoSourceType(video?.source_type === 'upload' ? 'upload' : 'youtube')
    setVideoFile(null)
    setVideoFormOpen(true)
    setSelectedVideo(null)
  }

  function cancelVideoForm() {
    setVideoFormOpen(false)
    setEditingVideoId(null)
    setVideoTitle('')
    setVideoSubject('Bahasa Indonesia')
    setVideoDescription('')
    setVideoUrl('')
    setVideoSourceType('youtube')
    setVideoFile(null)
  }

  async function saveVideoLesson(e) {
    e.preventDefault()
    const title = videoTitle.trim()
    const subject = videoSubject.trim() || 'Umum'
    const url = videoUrl.trim()
    const existingVideo = videoLessons.find(item => item.id === editingVideoId)
    if (!title) { setNotice('Judul video wajib diisi.'); return }
    if (videoSourceType === 'youtube' && !isSafeVideoUrl(url)) {
      setNotice('Masukkan tautan YouTube, Vimeo, atau URL video HTTPS yang valid.')
      return
    }
    if (videoSourceType === 'upload' && !videoFile && !existingVideo?.storage_path) {
      setNotice('Pilih file video dari perangkat terlebih dahulu.')
      return
    }
    if (videoFile) {
      const allowed = ['video/mp4', 'video/webm', 'video/ogg', 'application/ogg']
      if (!allowed.includes(videoFile.type)) { setNotice('Format file harus MP4, WebM, atau OGG.'); return }
      if (videoFile.size > 100 * 1024 * 1024) { setNotice('Ukuran video maksimal 100 MB.'); return }
    }
    setVideoSaving(true)
    let storagePath = videoSourceType === 'upload' ? (existingVideo?.storage_path || null) : null
    let uploadedPath = null
    if (videoSourceType === 'upload' && videoFile) {
      const extension = videoFile.name.split('.').pop()?.toLowerCase() || 'mp4'
      uploadedPath = `${currentUserId}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('video-lessons').upload(uploadedPath, videoFile, {
        cacheControl: '3600', upsert: false, contentType: videoFile.type
      })
      if (uploadError) {
        setVideoSaving(false)
        setNotice(`Upload video gagal: ${uploadError.message}. Pastikan migration V20 sudah dijalankan.`)
        return
      }
      storagePath = uploadedPath
    }
    const payload = {
      title, subject, description: videoDescription.trim(),
      source_type: videoSourceType === 'upload' ? 'upload' : 'link',
      video_url: videoSourceType === 'upload' ? null : url,
      storage_path: videoSourceType === 'upload' ? storagePath : null,
      is_published: true
    }
    const result = editingVideoId
      ? await supabase.from('video_lessons').update(payload).eq('id', editingVideoId).select().single()
      : await supabase.from('video_lessons').insert({ ...payload, created_by: currentUserId }).select().single()
    if (result.error) {
      if (uploadedPath) await supabase.storage.from('video-lessons').remove([uploadedPath])
      setVideoSaving(false)
      setNotice(`Gagal menyimpan video: ${result.error.message}. Periksa migration V20 dan akses admin pada migration V32.`)
      return
    }
    if (existingVideo?.storage_path && existingVideo.storage_path !== storagePath) {
      await supabase.storage.from('video-lessons').remove([existingVideo.storage_path])
    }
    let savedVideo = result.data
    if (savedVideo.storage_path) {
      const { data: signed } = await supabase.storage.from('video-lessons').createSignedUrl(savedVideo.storage_path, 3600)
      savedVideo = { ...savedVideo, playback_url: signed?.signedUrl || null }
    }
    setVideoSaving(false)
    setVideoLessons(current => editingVideoId
      ? current.map(item => item.id === editingVideoId ? savedVideo : item)
      : [savedVideo, ...current])
    setAdminSelectedSubject(savedVideo.subject || 'Umum')
    setVideoSubjectFilter(savedVideo.subject || 'Umum')
    cancelVideoForm()
    setNotice(editingVideoId ? 'Video berhasil diperbarui.' : 'Video berhasil ditambahkan.')
  }

  async function deleteVideoLesson(video) {
    if (!window.confirm(`Hapus video "${video.title}"?`)) return
    const { error } = await supabase.from('video_lessons').delete().eq('id', video.id)
    if (error) {
      setNotice(`Gagal menghapus video: ${error.message}`)
      return
    }
    if (video.storage_path) await supabase.storage.from('video-lessons').remove([video.storage_path])
    setVideoLessons(current => current.filter(item => item.id !== video.id))
    if (selectedVideo?.id === video.id) setSelectedVideo(null)
    setNotice('Video berhasil dihapus.')
  }

  function choosePage(id) {
    pushAppHistory({ active: id })
    setActive(id)
    setSelectedMaterial(null)
    setSelectedVideo(null)
    setVideoFormOpen(false)
    setSelectedQuiz(null)
    setSelectedAttempt(null)
    setSelectedAssignment(null)
    setAssignmentGradeTarget(null)
    setAssignmentCreateOpen(false)
    setExpandedResultsQuizId(null)
    setQuizMode('list')
    setAdminSelectedSubject('')
    setModal(false)
    setMobileOpen(false)
    setNotice('')
  }

  function openAdminSubject(subject) {
    pushAppHistory({ subview: 'admin-subject', adminSelectedSubject: subject })
    setAdminSelectedSubject(subject)
  }

  if (!authReady) return <div className="login-page"><div className="login-right"><p className="muted">Memeriksa sesi EduSpace...</p></div></div>

  if (!loggedIn) return <div className="login-page">
    <div className="login-left">
      <a className="logo" href="#"><span className="logo-icon"><GraduationCap size={25}/></span><span>edu<span>space</span><small>RUANG BELAJAR SERU</small></span></a>
      <div className="login-illustration"><div className="sun"></div><div className="book book-one"></div><div className="book book-two"></div><div className="pencil"></div><div className="sparkle s1">✦</div><div className="sparkle s2">✧</div><div className="plant">✿</div><div className="bubble">Yuk, belajar hal baru! <span>✦</span></div></div>
      <div className="login-message"><span className="eyebrow">BELAJAR JADI LEBIH MENYENANGKAN</span><h1>Temukan serunya<br/>belajar <em>setiap hari!</em></h1><p>Satu ruang untuk bertanya, mencoba, berkarya, dan tumbuh bersama.</p></div>
      <div className="login-footer">© 2026 EduSpace · Belajar, tumbuh, bersinar ✨</div>
    </div>
    <div className="login-right">
      <form className="login-card" onSubmit={login}>
        <div className="mobile-logo"><span className="logo-icon"><GraduationCap size={23}/></span><b>edu<span>space</span></b></div>
        <span className="eyebrow">EDUSPACE ONLINE 👋</span>
        <h2>{isSignUp ? 'Buat akun siswa' : 'Masuk ke akunmu'}</h2><p className="muted">Gunakan email dan kata sandi akun EduSpace.</p>
        {isSignUp && <><label className="field-label" htmlFor="signup-name">Nama yang ingin ditampilkan</label><input id="signup-name" type="text" placeholder="Contoh: Alya Putri" value={signupName} onChange={e=>setSignupName(e.target.value)} maxLength={60}/></>}
        <label className="field-label" htmlFor="email">Email</label><input id="email" type="email" placeholder="nama@email.com" value={email} onChange={e=>setEmail(e.target.value)} required/>
        <label className="field-label" htmlFor="password">Kata sandi</label><input id="password" type="password" placeholder="Masukkan kata sandi" value={password} onChange={e=>setPassword(e.target.value)} required/>
        <button className="primary-btn login-submit" type="submit" disabled={authLoading}>{authLoading ? 'Memproses...' : (isSignUp ? 'Daftar akun' : 'Masuk sekarang')} <ArrowRight size={17}/></button>
        <button type="button" className="plain-link" style={{marginTop:16}} onClick={()=>{setIsSignUp(v=>!v);setNotice('')}}>{isSignUp ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar sebagai siswa'}</button>
        {notice && <p className="success-line" role="status">{notice}</p>}
      </form>
    </div>
  </div>

  const isAdmin = role === 'admin'
  const renderContent = () => {
    const quizCard = q => {
      const attempt = attempts.find(a => String(a.quiz_id) === String(q.id))
      return <article className="quiz-card" key={q.id}><div className="quiz-card-icon"><Brain/></div><div className="quiz-card-info"><span className="tag purple">{q.subject}</span><b>{q.title}</b><p>{q.description || 'Latihan untuk mengasah pemahamanmu.'}</p><small>{q.questions?.length || 0} soal</small></div>{attempt?<button type="button" className="quiz-done quiz-done-button" onClick={()=>setStudentSubmissionModal({type:'Latihan soal',title:q.title,date:attempt.submitted_at,score:attempt.final_score ?? attempt.score,feedback:attempt.feedback,questions:q.questions || [],answers:attempt.answers || []})}><b>Nilai {attempt.final_score ?? attempt.score}</b><small>{attempt.final_score==null?'Nilai otomatis · esai bisa menyusul':'Nilai akhir'}</small>{attempt.feedback&&<small className="quiz-feedback">Komentar: {attempt.feedback}</small>}<span>✓ Sudah dikerjakan · Lihat jawaban</span></button>:<button className="primary-btn" onClick={()=>{pushAppHistory({ subview: 'quiz', quizId: q.id, selectedQuiz: q });setSelectedQuiz(q);setAnswers({})}}>Mulai latihan <ArrowRight size={15}/></button>}{isAdmin&&<div className="quiz-admin-actions"><button className="outline-btn" onClick={()=>loadAdminAttempts(q.id)}><Users size={14}/>{expandedResultsQuizId===q.id?'Tutup hasil':'Hasil siswa'}</button><button className="icon-btn" title="Edit latihan" onClick={()=>editQuiz(q)}><Pencil size={16}/></button><button className="icon-btn danger" title="Hapus latihan" onClick={()=>deleteQuiz(q)}><Trash2 size={16}/></button></div>}</article>
    }
    if (['pembelajaran','evaluasi','pustaka','laporan','notifikasi'].includes(active)) return <NextFeatures active={active} isAdmin={isAdmin} currentUserId={currentUserId} userName={userName} sourceMaterials={materials} materialEditorOpen={modal} onAddMaterial={subject=>openMaterialEditor(null,'Pembelajaran',subject)} onNotice={setNotice} onNotificationsUpdated={()=>setNotificationRefresh(value=>value+1)} />
    const pendingStudentQuizzes = quizzes.filter(q => !attempts.some(a => String(a.quiz_id) === String(q.id)))
    const completedStudentQuizzes = quizzes.filter(q => attempts.some(a => String(a.quiz_id) === String(q.id)))
    const visibleAdminQuizzes = quizzes.filter(q => !adminSelectedSubject || (q.subject || 'Umum') === adminSelectedSubject)
    const startQuizCreate = () => { setQuizSubject(adminSelectedSubject || 'Bahasa Indonesia'); pushAppHistory({subview:'quiz-builder',quizMode:'builder'}); setQuizMode('builder'); setEditingQuizId(null); setQuizTitle(''); setQuizDescription(''); setBuilderQuestions([{id:crypto.randomUUID(),q:'',type:'multiple_choice',opts:['Pilihan 1','Pilihan 2'],correct:0,points:10}]) }
    if (active === 'akun') return <section className="content-panel"><div className="panel-head menu-hero menu-hero-akun"><div><span className="eyebrow">PENGATURAN AKUN</span><h2>Profil saya <span className="menu-title-icon"><UserRound size={23}/></span></h2><p>Atur nama yang akan terlihat oleh teman dan guru di EduSpace.</p></div></div><div className="account-profile-card"><div className="profile-avatar">{(userName || 'S').trim().charAt(0).toUpperCase()}</div><div><span className="tag purple">{isAdmin ? 'ADMINISTRATOR' : 'SISWA EDUSPACE'}</span><h3>{userName || 'Siswa'}</h3><p>Nama ini akan ditampilkan di dashboard, daftar hasil latihan, dan ringkasan nilai. Email akun tetap digunakan untuk login.</p></div></div><form className="form-card account-edit-form" onSubmit={saveProfileName}><label className="field-label" htmlFor="display-name">Nama tampilan</label><input id="display-name" value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Masukkan nama yang ingin ditampilkan" maxLength={60} required/><small className="muted">Gunakan nama asli atau nama panggilan yang mudah dikenali. Maksimal 60 karakter.</small><label className="field-label">Email akun</label><div className="account-email">{email || 'Email tersimpan aman di akun'}</div><button className="primary-btn" type="submit" disabled={profileSaving}>{profileSaving ? 'Menyimpan...' : 'Simpan nama'}</button></form></section>
    if (active === 'dashboard') return <Dashboard userName={userName} isAdmin={isAdmin} materials={materials} videoLessons={videoLessons} quizzes={quizzes} studentProfiles={studentProfiles} reflections={reflections} assignments={assignments} assignmentSubmissions={assignmentSubmissions} objectives={objectives} attempts={attempts} currentUserId={currentUserId} onGo={choosePage} onAdd={()=>{choosePage('materi');openMaterialEditor(null,'Materi','Bahasa Indonesia')}} />
    if (active === 'latihan') return <section className="content-panel">
      <div className="panel-head menu-hero menu-hero-latihan"><div><span className="eyebrow">ASAH PEMAHAMANMU</span><h2>Latihan soal <span className="menu-title-icon"><Brain size={23}/></span></h2><p>Pilih paket latihan terlebih dahulu. Setiap paket hanya bisa dikirim satu kali.</p></div>
        {isAdmin && quizMode === 'list' && adminSelectedSubject && <div className="quiz-head-actions"><button className="plain-link" onClick={()=>closeAppSubView(()=>setAdminSelectedSubject(''))}>← Mata pelajaran</button><button className="primary-btn" onClick={startQuizCreate}><Plus size={16}/> Buat latihan</button></div>}
      </div>
      {isAdmin && quizMode === 'builder' && <div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>setQuizMode('list'))}}><form className="google-form-builder editor-modal quiz-builder-modal" role="dialog" aria-modal="true" aria-label={editingQuizId ? 'Edit latihan soal' : 'Buat latihan baru'} onSubmit={createQuiz} onMouseDown={e=>e.stopPropagation()}>
        
        <div className="google-form-cover"><span>RUANG PENYUSUNAN SOAL</span><button type="button" className="icon-btn quiz-builder-close" aria-label="Tutup" onClick={()=>closeAppSubView(()=>setQuizMode('list'))}><X size={18}/></button><h2>{editingQuizId ? 'Edit latihan soal' : 'Buat latihan baru'}</h2><p>Atur identitas latihan, tambahkan pertanyaan, lalu tentukan kunci jawaban dan poinnya.</p><div className="quiz-builder-steps"><span className="active">01 · Informasi</span><span>02 · Pertanyaan</span><span>03 · Terbitkan</span></div></div>
        <div className="form-card">
          <label className="field-label">Judul latihan</label><input value={quizTitle} onChange={e=>setQuizTitle(e.target.value)} placeholder="Contoh: Latihan Teks Deskripsi" required/>
          <div className="quiz-admin-fields"><div><label className="field-label">Mata pelajaran</label><input value={quizSubject} onChange={e=>setQuizSubject(e.target.value)} placeholder="Bahasa Indonesia" required/></div><div><label className="field-label">Deskripsi</label><input value={quizDescription} onChange={e=>setQuizDescription(e.target.value)} placeholder="Petunjuk singkat untuk siswa"/></div></div>
        </div>
        {builderQuestions.map((q,index)=><div className="builder-question" key={q.id}>
          <div className="builder-question-head"><span className="question-number">{index+1}</span><b>Pertanyaan {index+1}</b><button type="button" className="icon-btn danger" title="Hapus pertanyaan" disabled={builderQuestions.length===1} onClick={()=>setBuilderQuestions(current=>current.filter(x=>x.id!==q.id))}><Trash2 size={16}/></button></div>
          <input className="question-title-input" value={q.q} onChange={e=>updateBuilderQuestion(q.id,{q:e.target.value})} placeholder="Tulis pertanyaan di sini..." required/>
          <div className="builder-controls"><select value={q.type} onChange={e=>updateBuilderQuestion(q.id,{type:e.target.value,correct:e.target.value==='checkbox'?[]:e.target.value==='short_answer'?'':e.target.value==='paragraph'?'':0})}><option value="multiple_choice">Pilihan ganda</option><option value="checkbox">Kotak centang</option><option value="short_answer">Jawaban singkat</option><option value="paragraph">Paragraf / esai</option></select><label>Poin <input type="number" min="1" max="100" value={q.points} onChange={e=>updateBuilderQuestion(q.id,{points:e.target.value})}/></label></div>
          {(q.type==='multiple_choice'||q.type==='checkbox') && <div className="builder-options">{q.opts.map((opt,j)=><div className="builder-option" key={j}><input type={q.type==='checkbox'?'checkbox':'radio'} name={`correct-${q.id}`} checked={q.type==='checkbox'?q.correct.includes(j):Number(q.correct)===j} onChange={()=>updateBuilderQuestion(q.id,{correct:q.type==='checkbox'?(q.correct.includes(j)?q.correct.filter(v=>v!==j):[...q.correct,j]):j})}/><input value={opt} onChange={e=>updateBuilderQuestion(q.id,{opts:q.opts.map((v,k)=>k===j?e.target.value:v)})} placeholder={`Pilihan ${j+1}`}/><button type="button" className="icon-btn danger" onClick={()=>updateBuilderQuestion(q.id,{opts:q.opts.filter((_,k)=>k!==j),correct:q.type==='checkbox'?q.correct.filter(v=>v!==j).map(v=>v>j?v-1:v):Number(q.correct)>=j?Math.max(0,Number(q.correct)-1):q.correct})} disabled={q.opts.length<=2}><X size={15}/></button></div>)}<button type="button" className="plain-link" onClick={()=>updateBuilderQuestion(q.id,{opts:[...q.opts,`Pilihan ${q.opts.length+1}`]})}><Plus size={14}/> Tambah opsi</button></div>}
          {q.type==='short_answer' && <div className="answer-key-field"><label className="field-label">Kunci jawaban (dinilai otomatis)</label><input value={q.correct} onChange={e=>updateBuilderQuestion(q.id,{correct:e.target.value})} placeholder="Jawaban yang dianggap benar"/></div>}
          {q.type==='paragraph' && <div className="manual-grade-note">✍️ Jawaban paragraf akan dikumpulkan untuk diperiksa guru/admin. Belum dinilai otomatis.</div>}
        </div>)}
        <button type="button" className="outline-btn add-question-btn" onClick={addBuilderQuestion}><Plus size={17}/> Tambah pertanyaan</button>
        <div className="builder-footer"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(()=>{setQuizMode('list');setEditingQuizId(null)})}>Kembali</button><button className="primary-btn" type="submit" disabled={quizLoading}>{quizLoading?'Menyimpan...':editingQuizId?'Simpan perubahan':'Terbitkan latihan'} <ArrowRight size={16}/></button></div>
      </form></div>}
      {isAdmin && quizMode==='results' && <div className="admin-results-panel">
        <div className="results-toolbar"><button className="plain-link" onClick={()=>closeAppSubView(()=>{setQuizMode('list');setSelectedAttempt(null)})}>← Kembali ke daftar latihan</button><button className="outline-btn" onClick={loadAdminAttempts}><span>↻</span> Muat ulang</button></div>
        {selectedAttempt ? <div className="grading-card">
          <div className="grading-head"><div><span className="eyebrow">PEMERIKSAAN JAWABAN</span><h3>{selectedAttempt.student_name}</h3><p>{selectedAttempt.quiz_title} · {selectedAttempt.subject}</p></div><span className="tag purple">Nilai otomatis {selectedAttempt.auto_score}</span></div>
          {(selectedAttempt.questions || []).map((q,i)=>q.type==='paragraph' ? <div className="essay-review" key={i}>
            <div className="essay-question-title"><b>{i+1}. {q.q}</b><span>{q.points} poin maksimal</span></div>
            <div className="student-essay-answer">{selectedAttempt.answers?.[i] || <i>Siswa tidak mengisi jawaban.</i>}</div>
            <label className="field-label">Nilai untuk jawaban ini (0–{q.points})</label>
            <input type="number" min="0" max={q.points} value={manualGradeValues[i] ?? 0} onChange={e=>setManualGradeValues(current=>({...current,[i]:e.target.value===''?'':Number(e.target.value)}))}/>
          </div> : <div className="auto-answer-row" key={i}><b>{i+1}. {q.q}</b><span>Jawaban siswa: {formatAttemptAnswer(q, selectedAttempt.answers?.[i])}</span><small>Dinilai otomatis · {q.points} poin</small></div>)}
          <div className="feedback-field"><label className="field-label">Komentar untuk siswa (opsional)</label><textarea rows="3" value={gradeFeedback} onChange={e=>setGradeFeedback(e.target.value)} placeholder="Tuliskan masukan atau apresiasi untuk siswa..."/></div>
          <div className="builder-footer"><button className="outline-btn" onClick={()=>closeAppSubView(()=>setSelectedAttempt(null))}>Kembali</button><button className="primary-btn" onClick={saveManualGrade} disabled={quizLoading}>{quizLoading?'Menyimpan...':'Simpan penilaian'} <CheckCircle2 size={16}/></button></div>
        </div> : <>
          <div className="results-summary"><b>{adminAttempts.length} pengerjaan terkumpul</b><span>Periksa jawaban esai dan pantau hasil siswa.</span></div>
          {adminAttempts.length===0 ? <div className="empty-state"><Users size={32}/><b>Belum ada siswa yang mengerjakan</b><span>Hasil pengerjaan akan muncul di sini setelah siswa mengirim latihan.</span></div> : <div className="admin-results-groups">{Object.entries(adminAttempts.reduce((groups,a)=>{const key=String(a.quiz_id || `${a.quiz_title}-${a.subject}`);if(!groups[key]) groups[key]={title:a.quiz_title || 'Latihan soal',subject:a.subject || 'EduSpace',items:[]};groups[key].items.push(a);return groups},{})).map(([key,group])=><section className="admin-result-group" key={key}><div className="admin-result-group-head"><div><span className="tag purple">{group.subject}</span><h3>{group.title}</h3></div><b>{group.items.length} siswa</b></div><div className="admin-attempt-list">{group.items.map(a=>{
            const hasEssay=(a.questions||[]).some(q=>q.type==='paragraph')
            const graded=a.graded_at || !hasEssay
            return <article className="admin-attempt-card" key={a.attempt_id}><div className="attempt-avatar">{(a.student_name||'S').slice(0,1).toUpperCase()}</div><div className="attempt-info"><b>{a.student_name}</b><small>{new Date(a.submitted_at).toLocaleString('id-ID')}</small></div><div className="attempt-score"><b>{a.final_score ?? a.auto_score}</b><small>{graded?'Nilai tersedia':'Menunggu penilaian esai'}</small></div><button className="outline-btn" onClick={()=>openGrading(a)}>{hasEssay?'Periksa esai':'Lihat hasil'}</button></article>
          })}</div></section>)}</div>}
        </>}
      </div>}
      {quizMode==='list' && (selectedQuiz ? <div className="quiz-box"><button className="plain-link" onClick={()=>closeAppSubView(()=>{setSelectedQuiz(null);setAnswers({})})}>← Kembali ke daftar latihan</button><div className="quiz-top"><span className="tag purple">{selectedQuiz.subject} · {selectedQuiz.title}</span><span className="muted small">{selectedQuiz.questions?.length || 0} pertanyaan</span></div>{(selectedQuiz.questions || []).map((q,i)=><div className="question" key={i}><b>{i+1}. {q.q}</b><div className="options">
        {q.type==='multiple_choice' && (q.opts||[]).map((o,j)=><label className={`option ${answers[i]===j?'chosen':''}`} key={j}><input type="radio" name={`q${i}`} checked={answers[i]===j} onChange={()=>setAnswers({...answers,[i]:j})}/><span>{String.fromCharCode(65+j)}.</span>{o}</label>)}
        {q.type==='checkbox' && (q.opts||[]).map((o,j)=><label className={`option ${Array.isArray(answers[i])&&answers[i].includes(j)?'chosen':''}`} key={j}><input type="checkbox" checked={Array.isArray(answers[i])&&answers[i].includes(j)} onChange={()=>setAnswers({...answers,[i]:Array.isArray(answers[i])?(answers[i].includes(j)?answers[i].filter(v=>v!==j):[...answers[i],j].sort()):[j]})}/><span>□</span>{o}</label>)}
        {q.type==='short_answer' && <input className="student-short-answer" value={answers[i]||''} onChange={e=>setAnswers({...answers,[i]:e.target.value})} placeholder="Ketik jawabanmu di sini..."/>}
        {q.type==='paragraph' && <textarea className="student-short-answer" rows="4" value={answers[i]||''} onChange={e=>setAnswers({...answers,[i]:e.target.value})} placeholder="Tuliskan jawabanmu..."/>}
      </div></div>)}<button className="primary-btn" onClick={submitQuiz} disabled={quizLoading || Object.keys(answers).length!==selectedQuiz.questions.length}>{quizLoading?'Menyimpan...':'Kumpulkan jawaban'} <ArrowRight size={16}/></button></div> : (isAdmin ? (!adminSelectedSubject ? <AdminSubjectChooser items={quizzes} noun="paket latihan" addLabel="Buat latihan" onSelect={openAdminSubject} onAdd={startQuizCreate}/> : <div className="quiz-list">{visibleAdminQuizzes.length===0?<div className="empty-state"><Brain size={34}/><b>Belum ada paket latihan</b><span>Buat paket latihan untuk mata pelajaran ini.</span></div>:visibleAdminQuizzes.map(quizCard)}</div>) : <div className="student-quiz-sections"><section className="student-quiz-section"><div className="card-heading"><div><span className="eyebrow">SIAP DIKERJAKAN</span><h3>Latihan baru</h3></div><span className="muted small">{pendingStudentQuizzes.length} paket</span></div>{pendingStudentQuizzes.length ? <div className="quiz-list">{pendingStudentQuizzes.map(quizCard)}</div> : <div className="empty-state student-empty-state"><Brain size={28}/><b>Belum ada latihan baru</b><span>{quizzes.length===0?'Paket latihan akan muncul di sini saat guru menerbitkannya.':'Semua paket latihan yang tersedia sudah kamu kerjakan.'}</span></div>}</section><section className="student-quiz-section student-quiz-history"><div className="card-heading"><div><span className="eyebrow">ARSIP BELAJARMU</span><h3>Riwayat latihan</h3></div><span className="muted small">{completedStudentQuizzes.length} selesai</span></div>{completedStudentQuizzes.length ? <div className="quiz-list">{completedStudentQuizzes.map(quizCard)}</div> : <p className="muted">Latihan yang sudah kamu kumpulkan akan muncul di sini.</p>}</section></div>))}
      {isAdmin && expandedResultsQuizId && <div className="results-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget){closeAppSubView(()=>{setExpandedResultsQuizId(null);setSelectedAttempt(null)})}}}>
        <div className="results-modal" role="dialog" aria-modal="true" aria-labelledby="results-modal-title">
          <div className="results-modal-head">
            <div><span className="eyebrow">HASIL PENGERJAAN</span><h2 id="results-modal-title">{quizzes.find(item=>item.id===expandedResultsQuizId)?.title || 'Hasil latihan'}</h2><p>{quizzes.find(item=>item.id===expandedResultsQuizId)?.subject || 'EduSpace'} · {adminAttempts.filter(a=>a.quiz_id===expandedResultsQuizId).length} siswa mengerjakan</p></div>
            <button className="icon-btn" aria-label="Tutup hasil siswa" onClick={()=>{closeAppSubView(()=>{setExpandedResultsQuizId(null);setSelectedAttempt(null)})}}><X size={19}/></button>
          </div>
          {selectedAttempt ? <div className="modal-attempt-detail">
            <button className="plain-link" onClick={()=>closeAppSubView(()=>setSelectedAttempt(null))}>← Kembali ke daftar siswa</button>
            <div className="grading-head"><div><span className="eyebrow">JAWABAN SISWA</span><h3>{selectedAttempt.student_name}</h3><p>{selectedAttempt.quiz_title} · {selectedAttempt.subject}</p></div><span className="tag purple">Nilai otomatis {selectedAttempt.auto_score}</span></div>
            {(selectedAttempt.questions || []).map((question,i)=>question.type==='paragraph' ? <div className="essay-review" key={i}><div className="essay-question-title"><b>{i+1}. {question.q}</b><span>{question.points} poin maksimal</span></div><div className="student-essay-answer">{selectedAttempt.answers?.[i] || 'Siswa tidak mengisi jawaban.'}</div><label className="field-label">Nilai untuk jawaban ini (0–{question.points})</label><input type="number" min="0" max={question.points} value={manualGradeValues[i] ?? 0} onChange={e=>setManualGradeValues(current=>({...current,[i]:e.target.value===''?'':Number(e.target.value)}))}/></div> : <div className="auto-answer-row" key={i}><b>{i+1}. {question.q}</b><span>Jawaban siswa: {formatAttemptAnswer(question,selectedAttempt.answers?.[i])}</span></div>)}
            <div className="feedback-field"><label className="field-label">Komentar untuk siswa</label><textarea rows="3" value={gradeFeedback} onChange={e=>setGradeFeedback(e.target.value)} placeholder="Tuliskan masukan untuk siswa..."/></div>
            <div className="builder-footer"><button className="primary-btn" onClick={saveManualGrade} disabled={quizLoading}>{quizLoading?'Menyimpan...':'Simpan penilaian'} <CheckCircle2 size={16}/></button></div>
          </div> : <>
            <div className="results-summary"><b>{adminAttempts.filter(a=>a.quiz_id===expandedResultsQuizId).length} pengerjaan terkumpul</b><span>Hasil hanya untuk paket latihan ini.</span></div>
            {adminAttempts.filter(a=>a.quiz_id===expandedResultsQuizId).length===0 ? <div className="empty-state"><Users size={30}/><b>Belum ada siswa yang mengerjakan</b><span>Hasil akan muncul setelah siswa mengirim latihan ini.</span></div> : <div className="admin-attempt-list">{adminAttempts.filter(a=>a.quiz_id===expandedResultsQuizId).map(a=>{const hasEssay=(a.questions||[]).some(question=>question.type==='paragraph');const graded=a.graded_at || !hasEssay;return <article className="admin-attempt-card" key={a.attempt_id}><div className="attempt-avatar">{(a.student_name||'S').slice(0,1).toUpperCase()}</div><div className="attempt-info"><b>{a.student_name}</b><small>{new Date(a.submitted_at).toLocaleString('id-ID')}</small></div><div className="attempt-score"><b>{a.final_score ?? a.auto_score}</b><small>{graded?'Nilai tersedia':'Menunggu penilaian esai'}</small></div><button className="outline-btn" onClick={()=>openGrading(a)}>{hasEssay?'Periksa esai':'Lihat jawaban'}</button></article>})}</div>}
          </>}
          <div className="results-modal-foot"><button className="outline-btn" onClick={()=>loadAdminAttempts(expandedResultsQuizId)} disabled={quizLoading}>↻ Muat ulang</button><button className="primary-btn" onClick={()=>{closeAppSubView(()=>{setExpandedResultsQuizId(null);setSelectedAttempt(null)})}}>Tutup</button></div>
        </div>
      </div>}
    </section>
    const renderAdminAssignmentList = () => {
      if (assignmentCreateOpen) return null
      if (!adminSelectedSubject) return <AdminSubjectChooser items={assignments} noun="tugas" addLabel="Buat tugas" onSelect={openAdminSubject} onAdd={()=>{setAssignmentSubject('Bahasa Indonesia');pushAppHistory({subview:'assignment-create',assignmentCreateOpen:true});setAssignmentCreateOpen(true)}} />
      const rows=assignments.filter(task=>(task.subject||'Umum')===adminSelectedSubject)
      if (!rows.length) return <div className="empty-state"><PenLine size={32}/><b>Belum ada tugas</b><span>Buat tugas pertama untuk mata pelajaran ini.</span></div>
      return <div className="assignment-list">{rows.map(task=>{const count=assignmentSubmissions.filter(item=>item.assignment_id===task.id).length;return <article className="assignment-card" key={task.id}><div className="assignment-icon"><PenLine size={20}/></div><div className="assignment-card-info"><span className="tag purple">{task.subject}</span><b>{task.title}</b><small><CalendarClock size={13}/> Deadline: {new Date(task.due_at).toLocaleString('id-ID')}</small><p>{task.instructions}</p></div><div className="assignment-card-actions"><span className="muted small">{count} pengumpulan</span><button className="outline-btn" onClick={()=>openAssignment(task)}>Lihat pengumpulan</button><button className="icon-btn danger" title="Hapus tugas" onClick={()=>deleteAssignment(task)}><Trash2 size={16}/></button></div></article>})}</div>
    }
    if (active === 'tugas') return <section className="content-panel">
      <div className="panel-head menu-hero menu-hero-tugas"><div><span className="eyebrow">RUANG PENGUMPULAN TUGAS</span><h2>Tugas menulis <span className="menu-title-icon"><PenLine size={23}/></span></h2><p>{isAdmin ? 'Kelola tugas, tentukan deadline, lalu pantau pengumpulan siswa.' : 'Pilih tugas, baca petunjuk, lalu tulis jawaban sebelum deadline.'}</p></div>
        {isAdmin && !selectedAssignment && adminSelectedSubject && <div className="video-admin-head-actions"><button className="plain-link" onClick={()=>closeAppSubView(()=>setAdminSelectedSubject(''))}>← Mata pelajaran</button><button className="primary-btn" onClick={()=>{setAssignmentSubject(adminSelectedSubject);pushAppHistory({subview:'assignment-create',assignmentCreateOpen:true});setAssignmentCreateOpen(true)}}><Plus size={16}/> Buat tugas</button></div>}
      </div>
      {selectedAssignment ? <div className={isAdmin ? "results-modal-backdrop" : ""} onMouseDown={e=>{if(isAdmin && e.target===e.currentTarget) closeAppSubView(()=>{setSelectedAssignment(null);setAssignmentGradeTarget(null)})}}><div className={isAdmin ? "results-modal assignment-results-modal" : "assignment-detail form-card"}>
        <button className="plain-link" onClick={()=>closeAppSubView(()=>setSelectedAssignment(null))}>← Kembali ke daftar tugas</button>
        <span className="tag purple">{selectedAssignment.subject}</span><h2>{selectedAssignment.title}</h2>
        <div className="assignment-deadline"><CalendarClock size={16}/> Batas pengumpulan: <b>{new Date(selectedAssignment.due_at).toLocaleString('id-ID')}</b></div>
        <div className="assignment-instructions">{selectedAssignment.instructions}</div>
        {isAdmin ? <>
          <div className="results-summary"><b>{assignmentSubmissions.filter(item=>item.assignment_id===selectedAssignment.id).length} pengumpulan terkumpul</b><span>Periksa jawaban dan berikan penilaian kepada siswa.</span></div>
          {assignmentSubmissions.filter(item=>item.assignment_id===selectedAssignment.id).length===0 ? <div className="empty-state"><Users size={28}/><b>Belum ada siswa mengumpulkan tugas.</b><span>Pengumpulan akan muncul di sini setelah siswa mengirim jawabannya.</span></div> : <div className="admin-attempt-list">{assignmentSubmissions.filter(item=>item.assignment_id===selectedAssignment.id).map(item=><article className="admin-attempt-card" key={item.id}><div className="attempt-avatar">{(item.student_name||'S').slice(0,1).toUpperCase()}</div><div className="attempt-info"><b>{item.student_name || 'Siswa'}</b><small>{new Date(item.submitted_at).toLocaleString('id-ID')}</small></div><div className="attempt-score"><b>{item.score===null?'—':item.score}</b><small>{item.score===null?'Belum dinilai':'Nilai tersedia'}</small></div><button className="outline-btn" onClick={()=>{pushAppHistory({subview:'assignment-grade',assignmentGradeTarget:item});setAssignmentGradeTarget(item);setAssignmentGrade(item.score ?? '');setAssignmentFeedback(item.feedback || '')}}>Lihat jawaban</button></article>)}</div>}
          {assignmentGradeTarget && <div className="results-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>setAssignmentGradeTarget(null))}}><div className="results-modal" role="dialog" aria-modal="true"><div className="results-modal-head"><div><span className="eyebrow">JAWABAN SISWA</span><h2>{assignmentGradeTarget.student_name || 'Siswa'}</h2><p>{selectedAssignment.title} · {new Date(assignmentGradeTarget.submitted_at).toLocaleString('id-ID')}</p></div><button className="icon-btn" onClick={()=>closeAppSubView(()=>setAssignmentGradeTarget(null))}><X size={19}/></button></div><div className="student-essay-answer assignment-answer-view">{assignmentGradeTarget.content}</div><form className="assignment-grade-form" onSubmit={saveAssignmentGrade}><h3>Penilaian tugas</h3><label className="field-label">Nilai (0–100)</label><input type="number" min="0" max="100" value={assignmentGrade} onChange={e=>setAssignmentGrade(e.target.value)} required/><label className="field-label">Komentar untuk siswa</label><textarea rows="3" value={assignmentFeedback} onChange={e=>setAssignmentFeedback(e.target.value)} placeholder="Berikan masukan untuk siswa..."/><div className="builder-footer"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(()=>setAssignmentGradeTarget(null))}>Batal</button><button className="primary-btn" type="submit" disabled={assignmentSaving}>{assignmentSaving?'Menyimpan...':'Simpan nilai'} <Save size={15}/></button></div></form></div></div>}
        </> : <form onSubmit={saveAssignmentSubmission}>
          <label className="field-label">Jawaban kamu</label><textarea rows="10" className="assignment-answer" value={assignmentDraft} onChange={e=>setAssignmentDraft(e.target.value)} placeholder="Tuliskan jawaban tugasmu di sini..." disabled={new Date(selectedAssignment.due_at).getTime()<=Date.now() || Boolean(assignmentSubmissions.find(item=>item.assignment_id===selectedAssignment.id && item.user_id===currentUserId)?.graded_at)}/>
          {(()=>{const mine=assignmentSubmissions.find(item=>item.assignment_id===selectedAssignment.id && item.user_id===currentUserId);const expired=new Date(selectedAssignment.due_at).getTime()<=Date.now();return <><p className="assignment-status">{mine ? `Terakhir dikumpulkan: ${new Date(mine.submitted_at).toLocaleString('id-ID')}` : 'Kamu belum mengumpulkan tugas ini.'}</p>{mine?.score!==null&&mine?.score!==undefined&&<div className="assignment-feedback"><b>Nilai: {mine.score}/100</b>{mine.feedback&&<p>💬 {mine.feedback}</p>}</div>}{mine?.graded_at ? <div className="notice">Tugas sudah dinilai. Jawaban dikunci dan tidak bisa diubah lagi.</div> : expired ? <div className="notice">Deadline sudah berakhir. Jawaban tidak bisa dikirim atau diedit lagi.</div> : <button className="primary-btn" type="submit" disabled={assignmentSaving || !assignmentDraft.trim()}>{assignmentSaving?'Menyimpan...':mine?'Simpan perubahan jawaban':'Kumpulkan tugas'} <Send size={15}/></button>}</>})()}
        </form>}
      </div></div> : <div className="assignment-list">{isAdmin ? renderAdminAssignmentList() : (()=>{const mineFor=(task)=>assignmentSubmissions.find(item=>item.assignment_id===task.id && item.user_id===currentUserId);const pendingTasks=assignments.filter(task=>!mineFor(task)).sort((a,b)=>new Date(b.created_at||b.due_at||0)-new Date(a.created_at||a.due_at||0));const historyTasks=assignments.filter(task=>mineFor(task)).sort((a,b)=>new Date(mineFor(b)?.submitted_at||0)-new Date(mineFor(a)?.submitted_at||0));const renderStudentTask=(task,isHistory=false)=>{const mine=mineFor(task);const expired=new Date(task.due_at).getTime()<=Date.now();return <article className={`assignment-card ${isHistory?'assignment-card-history':''}`} key={task.id}><div className="assignment-icon"><PenLine size={20}/></div><div className="assignment-card-info"><span className="tag purple">{task.subject}</span><b>{task.title}</b><small><CalendarClock size={13}/> Deadline: {new Date(task.due_at).toLocaleString('id-ID')}</small><p>{task.instructions}</p></div><div className="assignment-card-actions"><span className={`assignment-state ${isHistory?'submitted':expired?'expired':''}`}>{isHistory?'Sudah dikumpulkan':expired?'Deadline lewat':'Tugas baru'}</span>{isHistory&&<button type="button" className="outline-btn assignment-view-submission" onClick={()=>setStudentSubmissionModal({type:'Tugas menulis',title:task.title,date:mine.submitted_at,content:mine.content,score:mine.score,feedback:mine.feedback})}><Eye size={15}/> Lihat kiriman</button>}<button className="primary-btn" onClick={()=>openAssignment(task,mine?.content || '')}>{isHistory ? (mine?.graded_at || expired ? 'Lihat jawaban' : 'Lihat / edit jawaban') : 'Kerjakan tugas'} <ChevronRight size={15}/></button></div></article>};return <><section className="student-task-section"><div className="student-task-section-head"><div><span className="eyebrow">MULAI DARI SINI</span><h3>Tugas baru</h3><p>Tugas yang belum kamu kumpulkan ditampilkan lebih dahulu.</p></div><span className="student-task-count">{pendingTasks.length} tugas</span></div>{pendingTasks.length?pendingTasks.map(task=>renderStudentTask(task,false)):<div className="empty-state student-task-empty"><CheckCircle2 size={28}/><b>Belum ada tugas baru</b><span>Semua tugas yang tersedia sudah kamu kumpulkan. Riwayat kirimanmu ada di bagian bawah.</span></div>}</section><section className="student-task-section student-task-history"><div className="student-task-section-head"><div><span className="eyebrow">ARSIP PENGERJAANMU</span><h3>Riwayat pengumpulan</h3><p>Buka kembali jawaban yang pernah kamu kirim.</p></div><span className="student-task-count">{historyTasks.length} kiriman</span></div>{historyTasks.length?historyTasks.map(task=>renderStudentTask(task,true)):<div className="empty-state student-task-empty"><PenLine size={26}/><b>Belum ada riwayat tugas</b><span>Tugas yang sudah kamu kumpulkan akan muncul di sini.</span></div>}</section></>})()}</div>}
      {isAdmin && assignmentCreateOpen && <div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>setAssignmentCreateOpen(false))}}><form className="modal-card editor-modal assignment-create-modal" role="dialog" aria-modal="true" onSubmit={createAssignment} onMouseDown={e=>e.stopPropagation()}>
        <div className="modal-head"><div><span className="eyebrow">PENGELOLAAN TUGAS</span><h3>Buat tugas baru</h3><p>Jawaban siswa dapat diedit sampai batas waktu berakhir.</p></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>closeAppSubView(()=>setAssignmentCreateOpen(false))}><X size={18}/></button></div>
        <label className="field-label">Judul tugas</label><input value={assignmentTitle} onChange={e=>setAssignmentTitle(e.target.value)} placeholder="Contoh: Menulis teks deskripsi tempat favorit" required/>
        <div className="quiz-admin-fields"><div><label className="field-label">Mata pelajaran</label><input value={assignmentSubject} onChange={e=>setAssignmentSubject(e.target.value)} placeholder="Bahasa Indonesia" required/></div><div><label className="field-label">Batas pengumpulan</label><input type="datetime-local" value={assignmentDueAt} onChange={e=>setAssignmentDueAt(e.target.value)} required/></div></div>
        <label className="field-label">Instruksi tugas</label><textarea rows="4" value={assignmentInstructions} onChange={e=>setAssignmentInstructions(e.target.value)} placeholder="Tuliskan petunjuk dan ketentuan pengerjaan..." required/>
        <div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(()=>setAssignmentCreateOpen(false))}>Batal</button><button className="primary-btn" type="submit" disabled={assignmentSaving}>{assignmentSaving?'Menerbitkan...':'Terbitkan tugas'} <Send size={15}/></button></div>
      </form></div>}
    </section>
    if (active === 'refleksi') return <section className="content-panel"><div className="panel-head menu-hero menu-hero-refleksi"><div><span className="eyebrow">CERITAKAN PENGALAMANMU</span><h2>{isAdmin ? 'Refleksi siswa' : 'Refleksi kerja'} <span className="menu-title-icon"><MessageCircle size={23}/></span></h2><p>{isAdmin ? 'Pilih siswa untuk membaca refleksi yang dikirim.' : reflectionMode === 'form' ? 'Isi refleksimu, lalu simpan untuk dikirim kepada guru.' : 'Luangkan waktu untuk menuliskan pengalaman belajarmu.'}</p></div></div>{isAdmin ? <><div className="reflection-admin-overview"><div><span className="eyebrow">CATATAN DARI SISWA</span><b>{reflections.length} refleksi terkirim</b><small>Pilih salah satu kartu untuk membaca cerita dan pengalaman belajar siswa.</small></div><span className="reflection-admin-overview-icon"><MessageCircle size={25}/></span></div><div className="reflection-list">{reflections.length===0 ? <div className="empty-state"><MessageCircle size={32}/><b>Belum ada refleksi</b><span>Refleksi yang dikirim siswa akan muncul di sini.</span></div> : reflections.map(item=><button className="reflection-card reflection-admin-item submission-result-card" key={item.id} onClick={()=>{pushAppHistory({subview:'reflection-detail',selectedAdminReflection:item});setSelectedAdminReflection(item)}}><div className="reflection-card-head"><b>{item.student_name || 'Siswa'}</b><small>{new Date(item.created_at).toLocaleString('id-ID')}</small></div><p>{item.content}</p><span className="reflection-open-hint">Klik untuk membaca <ChevronRight size={15}/></span></button>)}</div></> : reflectionMode === 'list' ? <><article className="reflection-activity-card reflection-single-card"><div className="reflection-activity-icon"><MessageCircle size={22}/></div><div className="reflection-activity-copy"><b>Refleksi pembelajaran</b><p>Ceritakan hal yang kamu pelajari, pengalamanmu, atau tantangan yang kamu temui hari ini.</p></div><button className="primary-btn" onClick={()=>{pushAppHistory({subview:'reflection-form',reflectionMode:'form'});setReflection('');setReflectionSent(false);setReflectionMode('form')}}>Mulai menulis <ChevronRight size={16}/></button></article><div className="reflection-history"><h3>Refleksi yang pernah kamu kirim</h3>{reflections.filter(item=>item.user_id===currentUserId).length===0?<p className="muted">Belum ada refleksi yang dikirim.</p>:reflections.filter(item=>item.user_id===currentUserId).map(item=><button type="button" className="reflection-card student-history-card" key={item.id} onClick={()=>setStudentSubmissionModal({type:'Refleksi pembelajaran',title:'Jawaban refleksimu',date:item.created_at,content:item.content})}><small>{new Date(item.created_at).toLocaleString('id-ID')}</small><p>{item.content}</p><span className="reflection-open-hint">Lihat jawaban <ChevronRight size={15}/></span></button>)}</div></> : <div className="reflection-form-wrap"><button className="plain-link" onClick={()=>closeAppSubView(()=>{setReflectionMode('list');setSelectedReflectionTopic(null);setReflection('')})}>← Kembali</button><form className="form-card" onSubmit={submitReflection}><span className="tag purple">REFLEKSI KERJA</span><h3>Refleksi pembelajaran</h3><label className="field-label" htmlFor="work-reflection">Apa yang ingin kamu ceritakan tentang pengalaman belajarmu?</label><textarea id="work-reflection" rows="6" placeholder="Tuliskan refleksimu di sini..." value={reflection} onChange={e=>{setReflection(e.target.value);setReflectionSent(false)}} maxLength={3000}/><small className="muted">Maksimal 3.000 karakter.</small><button className="primary-btn" type="submit" disabled={!reflection.trim() || reflectionSaving}>{reflectionSaving?'Mengirim...':'Kirim refleksi'} <ArrowRight size={16}/></button></form></div>}{isAdmin && selectedAdminReflection && <div className="reflection-modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>setSelectedAdminReflection(null))}}><div className="reflection-modal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><div className="reflection-modal-head"><div><span className="eyebrow">REFLEKSI SISWA</span><h3>{selectedAdminReflection.student_name || 'Siswa'}</h3><small>{new Date(selectedAdminReflection.created_at).toLocaleString('id-ID')}</small></div><button className="icon-btn" aria-label="Tutup" onClick={()=>closeAppSubView(()=>setSelectedAdminReflection(null))}><X size={18}/></button></div><div className="reflection-modal-content">{selectedAdminReflection.content}</div><button className="primary-btn reflection-modal-close" onClick={()=>closeAppSubView(()=>setSelectedAdminReflection(null))}>Tutup</button></div></div>}</section>
    if (active === 'nilai') {
      const myGradedAssignments = assignmentSubmissions.filter(item => item.user_id === currentUserId && item.score !== null && item.score !== undefined)
      const myGradeItems = [
        ...attempts.map(a => ({ id: `quiz-${a.id}`, title: quizzes.find(q => q.id === a.quiz_id)?.title || 'Latihan soal', subject: quizzes.find(q => q.id === a.quiz_id)?.subject || 'EduSpace', score: a.final_score ?? a.score, date: a.submitted_at, type: 'Latihan soal', feedback: a.feedback, source: a })),
        ...myGradedAssignments.map(a => ({ id: `assignment-${a.id}`, title: assignments.find(task => task.id === a.assignment_id)?.title || 'Tugas menulis', subject: assignments.find(task => task.id === a.assignment_id)?.subject || 'EduSpace', score: a.score, date: a.submitted_at, type: 'Tugas menulis', feedback: a.feedback, source: a }))
      ].sort((a,b) => new Date(b.date) - new Date(a.date))
      const studentRows = studentProfiles.map(student => {
        const quizRows = adminAttempts.filter(a => a.student_id === student.id)
        const taskRows = assignmentSubmissions.filter(a => a.user_id === student.id && a.score !== null && a.score !== undefined)
        const scores = [...quizRows.map(a => a.final_score ?? a.auto_score), ...taskRows.map(a => Number(a.score))].filter(v => v !== null && v !== undefined && Number.isFinite(Number(v))).map(Number)
        return { ...student, quizCount: quizRows.length, taskCount: taskRows.length, gradedCount: scores.length, average: scores.length ? Math.round(scores.reduce((sum,v)=>sum+v,0)/scores.length) : null }
      }).sort((a,b) => (a.full_name || '').localeCompare(b.full_name || '', 'id'))
      const allScores = isAdmin ? studentRows.flatMap(student => [...adminAttempts.filter(a=>a.student_id===student.id).map(a=>Number(a.final_score ?? a.auto_score)), ...assignmentSubmissions.filter(a=>a.user_id===student.id && a.score!==null && a.score!==undefined).map(a=>Number(a.score))]).filter(Number.isFinite) : myGradeItems.map(item=>Number(item.score)).filter(Number.isFinite)
      const overallAverage = allScores.length ? Math.round(allScores.reduce((sum,v)=>sum+v,0)/allScores.length) : '—'
      return <section className="content-panel"><div className="panel-head menu-hero menu-hero-nilai"><div><span className="eyebrow">{isAdmin ? 'PEMANTAUAN HASIL BELAJAR' : 'PERKEMBANGAN BELAJARMU'}</span><h2>{isAdmin ? 'Ringkasan nilai siswa' : 'Ringkasan nilai'} <span className="menu-title-icon"><ChartNoAxesColumn size={23}/></span></h2><p>{isAdmin ? 'Pantau nilai latihan dan tugas menulis seluruh siswa.' : 'Semua hasil latihan dan tugas yang sudah dinilai ada di satu tempat.'}</p></div></div>
        <div className="grade-summary"><div className="grade-big"><span>RATA-RATA NILAI</span><strong>{overallAverage}</strong><small>{isAdmin ? `${allScores.length} nilai dari seluruh siswa` : `${myGradeItems.length} hasil sudah dinilai`}</small></div>
          <div className="grade-item"><span>Latihan soal</span><b>{isAdmin ? `${adminAttempts.length} pengerjaan` : `${attempts.length} selesai`}</b></div>
          <div className="grade-item"><span>Tugas menulis</span><b>{isAdmin ? `${assignmentSubmissions.length} pengumpulan` : `${myGradedAssignments.length} sudah dinilai`}</b></div>
          <div className="grade-item"><span>Siswa terdaftar</span><b>{isAdmin ? studentProfiles.length : '—'}</b></div></div>
        {isAdmin ? <div className="student-grade-history"><h3>Rekap per siswa</h3>{studentRows.length===0 ? <p>Belum ada data siswa yang dapat ditampilkan.</p> : <div className="grade-student-list">{studentRows.map(student=><article className="grade-student-row" key={student.id}><div className="attempt-avatar">{(student.full_name||'S').slice(0,1).toUpperCase()}</div><div className="grade-student-info"><b>{student.full_name || 'Siswa'}</b><small>{student.quizCount} latihan · {student.taskCount} tugas dinilai</small></div><strong>{student.average === null ? '—' : student.average}</strong></article>)}</div>}</div> : <div className="student-grade-history"><h3>Riwayat nilai</h3>{myGradeItems.length===0?<p>Belum ada nilai yang tersedia. Nilai tugas akan muncul setelah diperiksa guru.</p>:myGradeItems.map(item=><button type="button" className="grade-history-open" key={item.id} onClick={()=>setStudentSubmissionModal({type:item.type,title:item.title,date:item.date,score:item.score,feedback:item.feedback,content:item.source.content,questions:item.source.questions||[],answers:item.source.answers||[]})}><span><b>{item.title}</b><small>{item.subject} · {item.type} · {new Date(item.date).toLocaleDateString('id-ID')}</small>{item.feedback&&<small>💬 {item.feedback}</small>}</span><strong>{item.score}</strong><ChevronRight size={17}/></button>)}</div>}
      </section>
    }
    if (active === 'tujuan') {
      const groupedObjectives = objectives.reduce((groups, item) => {
        const subject = item.subject || 'Umum'
        if (!groups[subject]) groups[subject] = []
        groups[subject].push(item)
        return groups
      }, {})
      const subjectNames = Object.keys(groupedObjectives).sort((a,b) => a.localeCompare(b, 'id'))
      const totalObjectives = objectives.length
      const visibleSubjects = selectedObjectiveSubject ? [selectedObjectiveSubject] : subjectNames
      return <section className="content-panel objectives-page">
        <div className="objectives-hero"><div className="objectives-hero-copy"><span className="eyebrow">PETA CAPAIAN BELAJAR</span><h2>Tujuan pembelajaran <span className="menu-title-icon"><Target size={23}/></span></h2><p>{isAdmin ? 'Pilih menu untuk mengelola tujuan atau jelajahi target berdasarkan mata pelajaran.' : 'Pilih mata pelajaran untuk melihat kemampuan yang akan kamu capai.'}</p><div className="objectives-hero-meta"><span><BookOpen size={15}/> {subjectNames.length} mata pelajaran</span><span><Target size={15}/> {totalObjectives} tujuan belajar</span></div></div><div className="objectives-hero-art"><div className="objectives-orbit orbit-one"/><div className="objectives-orbit orbit-two"/><div className="objectives-target"><Target size={48}/></div><Sparkles className="objectives-spark spark-one" size={20}/><Star className="objectives-spark spark-two" size={16}/></div></div>
        {objectiveView === 'form' && isAdmin ? <div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>{setObjectiveView('menu');cancelObjectiveEdit()})}}><form className="objective-form form-card editor-modal objective-editor-modal" role="dialog" aria-modal="true" aria-label={editingObjectiveId?'Edit tujuan pembelajaran':'Tambah tujuan pembelajaran'} onSubmit={saveObjective} onMouseDown={e=>e.stopPropagation()}><div className="content-editor-hero"><div className="content-editor-icon"><Target size={23}/></div><div><span className="eyebrow">PENGELOLAAN PEMBELAJARAN</span><h3>{editingObjectiveId ? 'Perbarui tujuan pembelajaran' : 'Tambah tujuan pembelajaran'}</h3><p>Tentukan mata pelajaran dan tuliskan target yang ingin dicapai siswa.</p></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>closeAppSubView(()=>{setObjectiveView('menu');cancelObjectiveEdit()})}><X/></button></div><div className="objective-form-fields"><div><label className="field-label">Mata pelajaran</label><input value={objectiveSubject} onChange={e=>setObjectiveSubject(e.target.value)} placeholder="Contoh: Bahasa Indonesia" maxLength={100} required/></div><div className="objective-text-field"><label className="field-label">Tujuan pembelajaran</label><textarea rows="3" value={objectiveText} onChange={e=>setObjectiveText(e.target.value)} placeholder="Tuliskan kemampuan yang diharapkan dikuasai siswa..." maxLength={1000} required/></div></div><div className="objective-form-footer"><span className="muted small">Gunakan kalimat yang jelas dan mudah dipahami.</span><div className="objective-form-actions"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(()=>{setObjectiveView('menu');cancelObjectiveEdit()})}>Batal</button><button className="primary-btn" type="submit" disabled={objectiveSaving}>{objectiveSaving ? 'Menyimpan...' : editingObjectiveId ? 'Simpan perubahan' : 'Simpan tujuan'} <Plus size={15}/></button></div></div></form></div> : objectiveView === 'subject' && selectedObjectiveSubject ? <><button className="plain-link" onClick={()=>closeAppSubView(()=>{setObjectiveView('menu');setSelectedObjectiveSubject('')})}>← Kembali ke daftar mata pelajaran</button><div className="objectives-section-heading"><div><span className="eyebrow">MATA PELAJARAN</span><h3>{selectedObjectiveSubject}</h3></div><span className="objectives-total-pill">{(groupedObjectives[selectedObjectiveSubject]||[]).length} tujuan</span></div><div className="objective-groups">{(groupedObjectives[selectedObjectiveSubject]||[]).map((item,index)=><article className="objective-item" key={item.id}><span className="objective-number">{String(index+1).padStart(2,'0')}</span><div className="objective-item-copy"><span className="objective-item-label">TARGET PEMBELAJARAN</span><p>{item.objective}</p></div>{isAdmin&&<div className="objective-actions"><button className="icon-btn" title="Edit tujuan" onClick={()=>{pushAppHistory({subview:'objective-form',objectiveView:'form'});editObjective(item);setObjectiveView('form')}}><Pencil size={15}/></button><button className="icon-btn danger" title="Hapus tujuan" onClick={()=>deleteObjective(item)}><Trash2 size={15}/></button></div>}</article>)}</div></> : <>
          {isAdmin && <div className="objective-menu-actions"><button className="objective-menu-action" onClick={()=>{pushAppHistory({subview:'objective-form',objectiveView:'form'});setEditingObjectiveId(null);setObjectiveText('');setObjectiveSubject('Bahasa Indonesia');setObjectiveView('form')}}><span className="objective-menu-action-icon"><Plus/></span><span><b>Tambah tujuan</b><small>Buat target pembelajaran baru</small></span><ChevronRight/></button><div className="objective-menu-note"><Target size={18}/><span><b>Kelola tujuan per mata pelajaran</b><small>Pilih salah satu mata pelajaran untuk melihat, mengubah, atau menghapus target.</small></span></div></div>}
          <div className="objectives-section-heading"><div><span className="eyebrow">JELAJAHI MATERI BERDASARKAN MAPEL</span><h3>Pilih mata pelajaran</h3></div><span className="objectives-total-pill">{totalObjectives} tujuan tersedia</span></div>
          <div className="objective-subject-menu">{subjectNames.map((subject,index)=><button className="objective-subject-tile" key={subject} onClick={()=>{pushAppHistory({subview:'objective-subject',objectiveView:'subject',selectedObjectiveSubject:subject});setSelectedObjectiveSubject(subject);setObjectiveView('subject')}}><span className="objective-subject-icon"><BookOpen size={21}/></span><span className="objective-subject-tile-copy"><small>MATA PELAJARAN {String(index+1).padStart(2,'0')}</small><b>{subject}</b><em>{groupedObjectives[subject].length} tujuan pembelajaran</em></span><ChevronRight/></button>)}{subjectNames.length===0&&<div className="objectives-empty"><span><Target size={30}/></span><b>Belum ada tujuan pembelajaran</b><p>{isAdmin?'Tambahkan tujuan pertama melalui menu di atas.':'Guru belum menambahkan tujuan pembelajaran.'}</p></div>}</div>
        </>}
      </section>
    }
    if (active === 'video') {
      const subjects = [...new Set([...videoLessons.map(item => item.subject || 'Umum'), ...materials.filter(item => item.category === 'Video').map(item => item.subject || 'Umum')])].sort((a,b) => a.localeCompare(b, 'id'))
      const legacyVideoMaterials = materials.filter(item => item.category === 'Video')
      const visibleVideos = videoLessons.filter(item => {
        const matchesSearch = `${item.title || ''} ${item.description || ''} ${item.subject || ''}`.toLowerCase().includes(videoSearch.toLowerCase())
        const matchesSubject = (isAdmin && adminSelectedSubject ? (item.subject || 'Umum') === adminSelectedSubject : videoSubjectFilter === 'Semua' || (item.subject || 'Umum') === videoSubjectFilter)
        return matchesSearch && matchesSubject
      })
      const embedUrl = selectedVideo ? (selectedVideo.source_type === 'upload' ? selectedVideo.playback_url : getVideoEmbedUrl(selectedVideo.video_url)) : null
      return <section className="content-panel video-page">
        <div className="panel-head menu-hero menu-hero-video">
          <div><span className="eyebrow">TONTON DAN PELAJARI</span><h2>Video pembelajaran <span className="menu-title-icon"><Video size={23}/></span></h2><p>Temukan penjelasan materi melalui video pilihan guru.</p></div>
          {isAdmin && adminSelectedSubject && !videoFormOpen && !selectedVideo && <div className="video-admin-head-actions"><button className="plain-link" onClick={()=>closeAppSubView(()=>{setAdminSelectedSubject('');setVideoSubjectFilter('Semua')})}>← Mata pelajaran</button><button className="primary-btn compact" onClick={()=>openVideoForm()}><Plus size={16}/> Tambah video</button></div>}
        </div>
        {isAdmin && videoFormOpen && <div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(cancelVideoForm)}}><form className="video-form form-card editor-modal video-editor-modal" role="dialog" aria-modal="true" aria-label={editingVideoId ? 'Perbarui video pembelajaran' : 'Tambah video pembelajaran'} onSubmit={saveVideoLesson} onMouseDown={e=>e.stopPropagation()}>
          <button type="button" className="plain-link video-form-back" onClick={()=>closeAppSubView(cancelVideoForm)}>← Kembali ke daftar video</button>
          <div className="video-form-hero"><span className="video-form-hero-icon"><Video size={24}/></span><div><span className="eyebrow">PERPUSTAKAAN VIDEO EDUSPACE</span><h3>{editingVideoId ? 'Perbarui video pembelajaran' : 'Tambahkan video baru'}</h3><p>Lengkapi informasi video agar siswa mudah menemukan dan mempelajarinya.</p></div></div>
          <div className="video-form-fields">
            <div className="video-field-grid">
              <div className="video-field-group video-field-full"><label className="field-label">Judul video</label><input value={videoTitle} onChange={e=>setVideoTitle(e.target.value)} placeholder="Contoh: Mengenal Teks Deskripsi" required maxLength={160}/></div>
              <div className="video-field-group video-field-full"><label className="field-label">Mata pelajaran</label><input value={videoSubject} onChange={e=>setVideoSubject(e.target.value)} placeholder="Contoh: Bahasa Indonesia" required maxLength={100}/></div>
              <div className="video-field-group video-field-full"><label className="field-label">Deskripsi video</label><textarea value={videoDescription} onChange={e=>setVideoDescription(e.target.value)} placeholder="Tuliskan ringkasan isi dan hal yang akan dipelajari siswa..." rows={3}/></div>
            </div>
            <div className="video-source-section"><div className="video-source-heading"><b>Sumber video</b><span>Pilih cara menambahkan video ke kelas</span></div>
              <div className="video-source-options">
                <label className={`video-source-option ${videoSourceType === 'upload' ? 'active' : ''}`}><input type="radio" name="videoSource" value="upload" checked={videoSourceType === 'upload'} onChange={()=>setVideoSourceType('upload')}/><Upload size={17}/><span><b>Upload file</b><small>MP4, WebM, atau OGG</small></span></label>
                <label className={`video-source-option ${videoSourceType === 'youtube' ? 'active' : ''}`}><input type="radio" name="videoSource" value="youtube" checked={videoSourceType === 'youtube'} onChange={()=>setVideoSourceType('youtube')}/><Video size={17}/><span><b>Link YouTube</b><small>Tempel tautan video</small></span></label>
              </div>
              {videoSourceType === 'upload' ? <div className="video-field-group"><label className="field-label">Pilih file dari perangkat</label><input type="file" accept="video/mp4,video/webm,video/ogg,.mp4,.webm,.ogg" onChange={e=>setVideoFile(e.target.files?.[0] || null)} required={!editingVideoId || !videoLessons.find(item=>item.id===editingVideoId)?.storage_path}/><small className="muted">Format MP4, WebM, atau OGG. Maksimal 100 MB. {videoFile ? `Dipilih: ${videoFile.name}` : (editingVideoId && videoLessons.find(item=>item.id===editingVideoId)?.storage_path ? 'Kosongkan jika tidak ingin mengganti file.' : '')}</small></div> : <div className="video-field-group"><label className="field-label">Tautan YouTube</label><input type="url" value={videoUrl} onChange={e=>setVideoUrl(e.target.value)} placeholder="https://youtu.be/... atau https://youtube.com/watch?v=..." required/><small className="muted">Link Vimeo dan video HTTPS lama juga tetap didukung.</small></div>}
            </div>
          </div>
          <div className="video-form-footer">
            <span className="muted small">Periksa kembali judul dan tautan sebelum menyimpan.</span>
            <div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(cancelVideoForm)}>Kembali</button><button className="primary-btn" type="submit" disabled={videoSaving}>{videoSaving ? 'Menyimpan...' : <><Save size={16}/> Simpan video</>}</button></div>
          </div>
        </form></div>}
        {isAdmin && videoFormOpen ? null : isAdmin && !adminSelectedSubject && !selectedVideo ? <AdminSubjectChooser items={videoLessons} noun="video" addLabel="Tambah video" onSelect={subject=>{openAdminSubject(subject);setVideoSubjectFilter(subject)}} onAdd={()=>openVideoForm()}/> : selectedVideo ? <div className="video-watch">
          <button className="outline-btn video-back" onClick={()=>closeAppSubView(()=>setSelectedVideo(null))}><ChevronRight size={16} className="back-chevron"/> Kembali ke daftar video</button>
          <div className="video-player">
            {selectedVideo.source_type === 'upload' || (embedUrl && /\.(mp4|webm|ogg)(?:$|\/)/i.test(new URL(selectedVideo.video_url).pathname))
              ? <video controls playsInline src={embedUrl || ''}>Browser tidak mendukung pemutar video.</video>
              : <iframe src={embedUrl || ''} title={selectedVideo.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
          </div>
          <div className="video-watch-info"><span className="tag">{selectedVideo.subject || 'Umum'}</span><h3>{selectedVideo.title}</h3><p>{selectedVideo.description || 'Tidak ada deskripsi untuk video ini.'}</p></div>
        </div> : <>{isAdmin && <div className="admin-subject-view-head"><button className="plain-link" onClick={()=>closeAppSubView(()=>{setAdminSelectedSubject('');setVideoSubjectFilter('Semua')})}>← Kembali ke mata pelajaran</button><div><span className="eyebrow">MATA PELAJARAN</span><h3>{adminSelectedSubject}</h3><span className="muted small">{visibleVideos.length} video</span></div></div>}<div className="video-toolbar">
          <div className="searchbox"><Search size={16}/><input placeholder="Cari judul atau deskripsi video..." value={videoSearch} onChange={e=>setVideoSearch(e.target.value)}/></div>
          {!isAdmin && <select value={videoSubjectFilter} onChange={e=>setVideoSubjectFilter(e.target.value)} aria-label="Filter mata pelajaran"><option>Semua</option>{subjects.map(subject=><option key={subject}>{subject}</option>)}</select>}
          <span className="muted small">{visibleVideos.length} video</span>
        </div>
        <div className="video-grid">
          {visibleVideos.map(video => <article className="video-card" key={video.id}>
            <button className="video-thumb" onClick={()=>{pushAppHistory({subview:'video',videoId:video.id,selectedVideo:video});setSelectedVideo(video)}} aria-label={`Tonton ${video.title}`}>
              <span className="video-play"><Play size={25} fill="currentColor"/></span><span className="video-thumb-label">EDUSPACE VIDEO</span>
            </button>
            <div className="video-card-body"><span className="tag">{video.subject || 'Umum'}</span><h3>{video.title}</h3><p>{video.description || 'Video pembelajaran untuk membantu memahami materi.'}</p>
              <div className="video-card-actions"><button className="primary-btn compact" onClick={()=>{pushAppHistory({subview:'video',videoId:video.id,selectedVideo:video});setSelectedVideo(video)}}><Play size={15}/> Tonton</button>
              {isAdmin && <><button className="icon-btn" title="Edit video" onClick={()=>openVideoForm(video)}><Pencil size={16}/></button><button className="icon-btn danger" title="Hapus video" onClick={()=>deleteVideoLesson(video)}><Trash2 size={16}/></button></>}
              </div>
            </div>
          </article>)}
          {visibleVideos.length===0 && <div className="empty-state video-empty"><Video size={30}/><b>{videoLessons.length ? 'Video tidak ditemukan.' : 'Belum ada video pembelajaran.'}</b><span>{isAdmin ? 'Tambahkan video pertama untuk siswa.' : 'Video pembelajaran akan ditampilkan di sini setelah admin menambahkannya.'}</span></div>}
        </div>
        {legacyVideoMaterials.length > 0 && <section className="legacy-video-section">
          <div className="card-heading"><div><span className="eyebrow">ARSIP KONTEN SEBELUM V19</span><h3>Konten video sebelumnya</h3></div><span className="muted small">{legacyVideoMaterials.length} konten</span></div>
          <div className="content-list">{legacyVideoMaterials.map(item=><div className="content-row" key={`legacy-${item.id}`}>
            <div className="row-file"><FileText size={20}/></div><div className="row-info"><b>{item.title}</b><small>{item.subject} · Konten tersimpan sebelumnya</small></div>
            <button className="icon-btn" title="Buka konten lama" onClick={()=>{pushAppHistory({subview:'material',materialId:item.id,selectedMaterial:item});setSelectedMaterial(item)}}><ChevronRight size={18}/></button>
          </div>)}</div>
        </section>}
        </>}
      </section>
    }
    if (active === 'materi' || active === 'lkpd' || active === 'contoh' || active === 'pustaka' || active === 'pembelajaran' || active === 'tugas' || active === 'evaluasi') {
      const categoryMap = {materi:'Materi',lkpd:'LKPD',contoh:'Contoh Teks',pustaka:'Daftar Pustaka',pembelajaran:'Pembelajaran',tugas:'Tugas',evaluasi:'Evaluasi'}
      const titleMap = {materi:'Materi belajar',lkpd:'Lembar kerja peserta didik',contoh:'Contoh teks',pustaka:'Daftar pustaka',pembelajaran:'Kegiatan pembelajaran',tugas:'Tugas menulis',evaluasi:'Evaluasi pembelajaran'}
      const descriptionMap = {materi:'Baca materi, pahami konsep, dan temukan pengetahuan baru.',lkpd:'Kerjakan lembar kerja dan simpan jawabanmu untuk dilihat kembali.',contoh:'Amati contoh, kenali struktur, dan pelajari cara menyusun teks.',pustaka:'Temukan buku, artikel, dan sumber rujukan yang digunakan dalam pembelajaran.',pembelajaran:'Ikuti kegiatan belajar secara bertahap dari awal sampai akhir.',tugas:'Baca instruksi, tuangkan gagasan, dan kumpulkan hasil tulisanmu.',evaluasi:'Gunakan bahan evaluasi untuk memeriksa pemahamanmu setelah belajar.'}
      const category = categoryMap[active]
      const HeroIcon = ({materi:BookOpen,lkpd:ClipboardList,contoh:FileText,pustaka:Library,pembelajaran:GraduationCap,tugas:PenLine,evaluasi:ClipboardCheck})[active] || BookOpen
      const normalizeCategory = value => { const normalized=String(value||'').trim().toLowerCase(); return normalized==='lkpd'||normalized.includes('lembar kerja peserta didik') ? 'lkpd' : normalized }
      const categoryRows = materials.filter(m=>normalizeCategory(m.category)===normalizeCategory(category))
      // Hindari konten LKPD/materi ganda yang memiliki judul, mapel, dan kategori sama.
      const seenContent = new Set()
      const deduplicatedRows = categoryRows.filter(item => {
        const key = `${normalizeCategory(item.category)}|${(item.subject||'').trim().toLowerCase()}|${(item.title||'').trim().toLowerCase()}`
        if (seenContent.has(key)) return false
        seenContent.add(key)
        return true
      })
      // Kiriman siswa ditampilkan di arsip, bukan lagi sebagai LKPD yang masih perlu dikerjakan.
      // Bandingkan ID sebagai string agar UUID/string dari sumber data tetap cocok.
      const submittedWorksheetIds = new Set(
        active === 'lkpd' && !isAdmin
          ? lkpdSubmissions.filter(item => String(item.user_id) === String(currentUserId)).map(item => String(item.worksheet_id))
          : []
      )
      const rows = active === 'lkpd' && !isAdmin
        ? deduplicatedRows.filter(item => !submittedWorksheetIds.has(String(item.id)))
        : deduplicatedRows
      const myLkpdHistory = active === 'lkpd' ? lkpdSubmissions.filter(item=>String(item.user_id)===String(currentUserId)).sort((a,b)=>new Date(b.submitted_at||0)-new Date(a.submitted_at||0)).filter((item,index,array)=>array.findIndex(x=>String(x.worksheet_id)===String(item.worksheet_id))===index) : []
      const visibleRows = rows.filter(r=>(r.title||'').toLowerCase().includes(query.toLowerCase()) && (!isAdmin || !adminSelectedSubject || (r.subject||'Umum')===adminSelectedSubject))
      const allLkpdSubmitted = active === 'lkpd' && !isAdmin && deduplicatedRows.length > 0 && rows.length === 0
      const startMaterialCreate = () => openMaterialEditor(null, category, adminSelectedSubject || 'Bahasa Indonesia')
      if (isAdmin && modal) return <section className="content-panel admin-form-heading-panel"><div className={`panel-head menu-hero menu-hero-${active}`}><div><span className="eyebrow">RUANG KELOLA EDUSPACE</span><h2>{editingMaterialId ? 'Perbarui konten' : `Tambah ${titleMap[active]}`} <span className="menu-title-icon"><HeroIcon size={23}/></span></h2><p>Lengkapi informasi dan isi konten. Setelah disimpan, konten muncul di mata pelajaran yang dipilih.</p></div></div></section>
      return <section className={`content-panel student-menu-panel ${!isAdmin ? 'student-facing-menu' : ''}`}><div className={`panel-head menu-hero menu-hero-${active}`}><div><span className="eyebrow">{active === 'materi' ? 'PETA PENGETAHUAN' : active === 'lkpd' ? 'STUDIO PRAKTIK' : active === 'contoh' ? 'GALERI INSPIRASI' : active === 'pustaka' ? 'RAK REFERENSI' : active === 'pembelajaran' ? 'JALUR BELAJAR' : active === 'tugas' ? 'RUANG KARYA' : 'UJI PEMAHAMAN'}</span><h2>{titleMap[active]} <span className="menu-title-icon"><HeroIcon size={23}/></span></h2><p>{descriptionMap[active]}</p><div className="objectives-hero-meta"><span><BookOpen size={15}/>{active==='lkpd'&&!isAdmin ? `${deduplicatedRows.length} LKPD tersedia` : `${rows.length} konten tersedia`}</span><span><Sparkles size={15}/>{active==='lkpd'&&!isAdmin ? `${myLkpdHistory.length} sudah dikumpulkan` : isAdmin?'Kelola bahan belajar':'Siap untuk dipelajari'}</span></div></div></div>{isAdmin && !adminSelectedSubject ? <AdminSubjectChooser items={rows} noun={active==='lkpd'?'LKPD':'konten'} addLabel={active==='lkpd'?'Tambah LKPD':'Tambah konten'} onSelect={openAdminSubject} onAdd={startMaterialCreate}/> : isAdmin ? <div className="admin-subject-view-head"><button className="plain-link" onClick={()=>closeAppSubView(()=>setAdminSelectedSubject(''))}>← Kembali ke mata pelajaran</button><div><span className="eyebrow">MATA PELAJARAN</span><h3>{adminSelectedSubject}</h3><span className="muted small">{visibleRows.length} konten</span></div><button className="primary-btn" onClick={startMaterialCreate}><Plus size={16}/> Tambah konten</button></div> : null}{(!isAdmin || adminSelectedSubject) && <><div className="toolbar"><div className="searchbox"><Search size={16}/><input placeholder="Cari konten..." value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="muted small">{visibleRows.length} konten</span></div><div className={`content-list ${!isAdmin ? 'student-content-list' : ''}`}>{visibleRows.map(m=><div className="content-row" key={m.id}><div className="row-file"><FileText size={20}/></div><div className="row-info"><b>{m.title}</b><small>{m.subject} · Diperbarui {m.updated}</small></div><span className="tag">{m.category}</span>{isAdmin&&<button className="icon-btn" title="Edit konten" onClick={()=>openMaterialEditor(m)}><Pencil size={16}/></button>}{isAdmin&&<button className="icon-btn danger" title="Hapus konten" onClick={()=>deleteMaterial(m.id)}><Trash2 size={16}/></button>}<button className="icon-btn" title="Buka konten" onClick={()=>{pushAppHistory({ subview: 'material', materialId: m.id, selectedMaterial: m });setSelectedMaterial(m);setLkpdDraft(lkpdSubmissions.find(row=>row.worksheet_id===m.id&&row.user_id===currentUserId)?.answer||'');setSelectedLKPDSubmission(null)}}><ChevronRight size={18}/></button></div>)}{visibleRows.length===0&&<div className="empty-state student-empty-state"><BookOpen size={30}/>{allLkpdSubmitted ? <><b>Semua LKPD sudah kamu kumpulkan!</b><span>Jawabanmu tersimpan di bagian Arsip Pengerjaan di bawah. Tekan tombol Lihat untuk membuka kembali jawaban.</span></> : rows.length===0 && query.trim()==='' ? <><b>Belum ada konten di bagian ini.</b><span>Konten akan muncul setelah admin menambahkannya.</span></> : <><b>Konten tidak ditemukan.</b><span>Coba gunakan kata kunci pencarian yang berbeda.</span></>}</div>}</div></>}{active==='lkpd'&&!isAdmin&&<div className="student-submission-history"><div className="card-heading"><div><span className="eyebrow">ARSIP PENGERJAANMU</span><h3>Jawaban LKPD yang pernah dikirim</h3></div><span className="muted small">{myLkpdHistory.length} kiriman</span></div>{myLkpdHistory.length===0?<p className="muted">Belum ada jawaban LKPD yang dikirim.</p>:<div className="student-submission-history-list">{myLkpdHistory.map(item=>{const worksheet=materials.find(m=>String(m.id)===String(item.worksheet_id));return <button type="button" className="student-submission-history-item" key={item.id} onClick={()=>setStudentSubmissionModal({type:'LKPD',title:worksheet?.title||'Jawaban LKPD',date:item.submitted_at,content:item.answer})}><span className="history-file-icon"><ClipboardList size={19}/></span><span><b>{worksheet?.title||'Lembar kerja'}</b><small>{new Date(item.submitted_at).toLocaleString('id-ID')}</small></span><span className="reflection-open-hint">Lihat <ChevronRight size={15}/></span></button>})}</div>}</div>}</section>
    }
    if (active === 'profil') return <section className="content-panel"><div className="panel-head menu-hero menu-hero-profil"><div><span className="eyebrow">TENTANG PENGEMBANG</span><h2>Profil pembuat <span className="menu-title-icon"><UserCog size={23}/></span></h2><p>Kenalan dengan orang di balik ruang belajar ini.</p></div></div><div className="profile-card creator-public-card"><div className="profile-avatar creator-photo">{creatorProfile.avatar_url ? <img src={creatorProfile.avatar_url} alt={`Foto profil ${creatorProfile.display_name}`} /> : (creatorProfile.display_name || 'E').charAt(0).toUpperCase()}</div><div><span className="tag purple">PENGELOLA EDUSPACE</span><h3>{creatorProfile.display_name}</h3><p>{creatorProfile.bio}</p></div></div>{isAdmin && <div className="creator-manage-entry"><div className="creator-manage-icon"><UserRound size={22}/></div><div><span className="eyebrow">PENGATURAN PROFIL</span><h3>Kelola profil pembuat</h3><p>Atur nama pengembang, deskripsi, dan foto profil yang ditampilkan kepada siswa.</p></div><button type="button" className="primary-btn" onClick={()=>{setCreatorDraft(creatorProfile);setCreatorAvatarFile(null);setCreatorEditorOpen(true)}}><Pencil size={15}/> Kelola profil <ChevronRight size={15}/></button></div>}{creatorEditorOpen && isAdmin && <div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCreatorEditorOpen(false)}}><form className="form-card editor-modal creator-profile-modal" role="dialog" aria-modal="true" aria-labelledby="creator-editor-title" onSubmit={saveCreatorProfile} onMouseDown={e=>e.stopPropagation()}><div className="content-editor-hero"><div className="content-editor-icon"><UserRound size={23}/></div><div><span className="eyebrow">PENGATURAN EDUSPACE</span><h3 id="creator-editor-title">Edit profil pembuat</h3><p>Perbarui informasi yang akan dilihat oleh seluruh siswa.</p></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>setCreatorEditorOpen(false)}><X/></button></div><div className="creator-profile-modal-body"><div className="creator-photo-editor"><div className="profile-avatar creator-photo">{(creatorDraft.avatar_url || creatorProfile.avatar_url) ? <img src={creatorDraft.avatar_url || creatorProfile.avatar_url} alt="Pratinjau foto profil" /> : (creatorDraft.display_name || 'E').charAt(0).toUpperCase()}</div><div className="creator-photo-controls"><label className="field-label" htmlFor="creator-photo-input">Foto profil</label><input id="creator-photo-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>2*1024*1024){setNotice('Pilih foto JPG, PNG, atau WebP maksimal 2 MB.');e.target.value='';return;}setCreatorAvatarFile(file);setCreatorDraft(v=>({...v,avatar_url:URL.createObjectURL(file)}))}}/><small className="muted">JPG, PNG, atau WebP · Maksimal 2 MB.</small>{(creatorProfile.avatar_url || creatorAvatarFile) && <button type="button" className="plain-link" onClick={()=>{setCreatorAvatarFile(null);setCreatorDraft(v=>({...v,avatar_url:''}))}}>Hapus foto profil</button>}</div></div><label className="field-label">Nama / tim pengembang</label><input value={creatorDraft.display_name} onChange={e=>setCreatorDraft(v=>({...v,display_name:e.target.value}))} maxLength={80} required/><label className="field-label">Deskripsi</label><textarea rows="4" value={creatorDraft.bio} onChange={e=>setCreatorDraft(v=>({...v,bio:e.target.value}))} maxLength={600} required/></div><footer className="creator-profile-modal-footer"><button type="button" className="outline-btn" onClick={()=>setCreatorEditorOpen(false)}>Batal</button><button className="primary-btn" type="submit" disabled={creatorSaving}>{creatorSaving?'Menyimpan...':'Simpan profil'}</button></footer></form></div>}</section>
    return <section className="content-panel"><div className="empty-state"><Sparkles size={32}/><h3>Halaman sedang disiapkan!</h3><p>Bagian ini akan segera dilengkapi oleh admin.</p></div></section>
  }

  return <div className={`app-shell ${fantasyTheme ? 'fantasy-theme' : ''}`}>
    {mobileOpen && <div className="mobile-scrim" onClick={()=>setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="sidebar-brand"><a className="logo" href="#" onClick={e=>{e.preventDefault();choosePage('dashboard')}}><span className="logo-icon"><GraduationCap size={23}/></span><span>edu<span>space</span><small>RUANG BELAJAR SERU</small></span></a><button className="close-menu" onClick={()=>setMobileOpen(false)}><X/></button></div><div className="side-scroll">{nav.map((item,i)=>item.section?<div className="nav-section" key={item.section}>{item.section}</div>:<button key={item.id} className={`nav-item ${active===item.id?'active':''}`} onClick={()=>choosePage(item.id)}><item.icon size={17}/><span>{item.label}</span></button>)}</div><div className="sidebar-bottom"><div className="help-card"><div className="help-spark">✦</div><b>Terus semangat!</b><span>Setiap langkah kecil itu berarti.</span></div><button className="nav-item logout" onClick={logout}><LogOut size={17}/><span>Keluar akun</span></button></div></aside>
    <main className="main-area"><header className="topbar"><div className="top-left"><button className="hamburger" onClick={()=>setMobileOpen(true)}><Menu/></button><div><span className="breadcrumb">Ruang Belajar</span><b>{activeLabel}</b></div></div><div className="top-actions"><button className={`theme-toggle ${fantasyTheme ? 'selected' : ''}`} onClick={()=>setFantasyTheme(value=>!value)} title="Ganti tema"><Sparkles size={15}/><span>{fantasyTheme ? 'Fantasi aktif' : 'Tema fantasi'}</span></button><button className="notification" aria-label="Buka notifikasi" onClick={()=>setNotificationOpen(true)}><Bell size={18}/>{unreadNotificationCount>0&&<i/>}</button><div className="user-chip"><div className="user-avatar">{(userName || 'S').trim().charAt(0).toUpperCase()}</div><div><b>{userName}</b><small>{isAdmin?'Administrator':'Siswa kelas'}</small></div></div></div></header>
      <div className={`page-content ${!isAdmin ? 'student-page-content' : ''}`}>{notice&&<div className="notice"><CheckCircle2 size={16}/>{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}{renderContent()}
          {modal&&<div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>setModal(false))}}><form className="form-card editor-modal material-editor-modal" role="dialog" aria-modal="true" aria-label={editingMaterialId?'Edit konten':'Tambah konten'} onSubmit={addMaterial} onMouseDown={e=>e.stopPropagation()}>
      <div className="content-editor-hero"><div className="content-editor-icon"><FileText size={23}/></div><div><span className="eyebrow">STUDIO KONTEN EDUSPACE</span><h3>{editingMaterialId?'Perbarui konten':'Buat konten pembelajaran'}</h3><p>Atur identitas konten, lalu susun isi yang akan dipelajari siswa.</p></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>closeAppSubView(()=>setModal(false))}><X/></button></div>
      <div className="content-editor-section"><div className="content-editor-section-title"><b>01 · Informasi konten</b><span>Judul, kategori, dan mata pelajaran</span></div>
        <label className="field-label" htmlFor="content-title">Nama konten</label><input id="content-title" value={newTitle} onChange={e=>setNewTitle(e.target.value)} placeholder="Contoh: Mengenal teks narasi" required maxLength={160}/>
        <div className="content-editor-meta-grid"><div><label className="field-label" htmlFor="content-category">Jenis konten</label><select id="content-category" value={newCategory} onChange={e=>setNewCategory(e.target.value)}>{['Materi','Video','LKPD','Contoh Teks','Tujuan Pembelajaran','Pembelajaran','Tugas','Evaluasi','Daftar Pustaka'].map(x=><option key={x}>{x}</option>)}</select></div><div><label className="field-label" htmlFor="content-subject">Mata pelajaran</label><input id="content-subject" value={newSubject} onChange={e=>setNewSubject(e.target.value)} placeholder="Bahasa Indonesia"/></div></div>
      </div>
      <div className="content-editor-section content-body-section"><div className="content-editor-section-title"><b>02 · Isi pembelajaran</b><span>Gunakan alat format untuk merapikan materi</span></div>
        <div className="rich-toolbar"><button type="button" title="Tebal" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('bold')}><b>B</b></button><button type="button" title="Miring" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('italic')}><i>I</i></button><button type="button" title="Garis bawah" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('underline')}><u>U</u></button><button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('formatBlock','h2')}>Judul</button><button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('formatBlock','h3')}>Subjudul</button><button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('insertUnorderedList')}>• Daftar</button><button type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>formatEditor('insertOrderedList')}>1. Daftar</button><button type="button" onClick={()=>{const url=window.prompt('Masukkan URL gambar');if(url)formatEditor('insertImage',url)}}>Gambar</button><button type="button" onClick={()=>{const url=window.prompt('Masukkan URL tautan');if(url)formatEditor('createLink',url)}}>Tautan</button></div>
        <div ref={editorRef} className="rich-editor" contentEditable suppressContentEditableWarning onInput={e=>setNewBodyHtml(e.currentTarget.innerHTML)}/>
      </div>
      <div className="content-editor-footer"><small>Konten akan disimpan ke database EduSpace.</small><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>closeAppSubView(()=>setModal(false))}>Batal</button><button className="primary-btn" type="submit"><Save size={16}/> {editingMaterialId?'Simpan perubahan':'Simpan konten'}</button></div></div>
    </form></div>}
      </div>
      <footer className="app-footer">Dibuat dengan 💜 untuk semangat belajar · <b>EduSpace 2026</b></footer>
    </main>
    {notificationOpen&&<div className="student-submission-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setNotificationOpen(false)}}><section className="student-submission-modal notification-center-modal" role="dialog" aria-modal="true" aria-labelledby="notification-center-title"><header className="student-submission-modal-head"><div><span className="eyebrow">PUSAT INFORMASI EDUSPACE</span><h2 id="notification-center-title">Notifikasi <span>🔔</span></h2><small>{isAdmin?`${notificationItems.length} aktivitas terbaru`:`${unreadNotificationCount} pengumuman belum dibaca · ${notificationItems.length} informasi terbaru`}</small></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>setNotificationOpen(false)}><X size={19}/></button></header><div className="notification-center-list">{notificationError?<div className="empty-state"><Bell size={30}/><b>Notifikasi belum tersedia</b><span>{notificationError}</span></div>:notificationItems.length===0?<div className="empty-state"><Bell size={30}/><b>Belum ada notifikasi</b><span>{isAdmin?'Aktivitas siswa akan muncul di sini.':'Pengumuman baru dari guru akan muncul di sini.'}</span></div>:notificationItems.map(item=><button type="button" className={`notification-center-item ${item.read_at?'is-read':''}`} key={item.id} onClick={()=>openNotification(item)}><span className="notification-center-icon"><Bell size={17}/></span><span><b>{item.title}</b><small>{item.detail}</small><small>{new Date(item.date).toLocaleString('id-ID')}{item.persisted?(item.read_at?' · Sudah dibaca':' · Belum dibaca'):item.activity?' · Aktivitas':''}</small></span><ChevronRight size={17}/></button>)}</div><footer><button type="button" className="primary-btn" onClick={()=>setNotificationOpen(false)}>Tutup</button></footer></section></div>}
    {selectedMaterial&&<div className="student-submission-modal-backdrop material-view-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)closeAppSubView(()=>{setSelectedMaterial(null);setSelectedLKPDSubmission(null)})}}><section className="student-submission-modal material-view-modal" role="dialog" aria-modal="true" aria-labelledby="material-view-title"><header className="student-submission-modal-head"><div><span className="eyebrow">{selectedMaterial.category==='LKPD'?'LEMBAR KERJA PESERTA DIDIK':'BAHAN PEMBELAJARAN'} · {selectedMaterial.subject||'Umum'}</span><h2 id="material-view-title">{selectedMaterial.title}</h2><small>{selectedMaterial.updated ? `Diperbarui ${selectedMaterial.updated}` : 'Konten EduSpace'}</small></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>closeAppSubView(()=>{setSelectedMaterial(null);setSelectedLKPDSubmission(null)})}><X size={19}/></button></header><div className="material-view-body" dangerouslySetInnerHTML={{__html:selectedMaterial.body_html||'<p>Belum ada isi konten yang ditambahkan.</p>'}}/>{selectedMaterial.category==='LKPD'&&!isAdmin&&<form className="material-lkpd-response" onSubmit={submitLKPD}><div><span className="eyebrow">JAWABANMU</span><h3>Kumpulkan jawaban LKPD</h3><p>Jawaban tersimpan di riwayat dan bisa kamu buka kembali.</p></div><textarea rows={6} value={lkpdDraft} onChange={e=>setLkpdDraft(e.target.value)} placeholder="Tuliskan jawabanmu di sini..." required/><button className="primary-btn" type="submit" disabled={lkpdSaving}>{lkpdSaving?'Menyimpan...':'Kumpulkan jawaban'}</button></form>}{isAdmin&&<footer><button type="button" className="outline-btn" onClick={()=>{setSelectedMaterial(null);openMaterialEditor(selectedMaterial)}}><Pencil size={15}/> Edit konten</button><button type="button" className="primary-btn" onClick={()=>closeAppSubView(()=>setSelectedMaterial(null))}>Tutup</button></footer>}</section></div>}
    {studentSubmissionModal&&<div className="student-submission-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setStudentSubmissionModal(null)}}><section className="student-submission-modal" role="dialog" aria-modal="true" aria-labelledby="student-submission-title"><header className="student-submission-modal-head"><div><span className="eyebrow">RIWAYAT PENGUMPULAN · {studentSubmissionModal.type}</span><h2 id="student-submission-title">{studentSubmissionModal.title}</h2><small>{studentSubmissionModal.date?new Date(studentSubmissionModal.date).toLocaleString('id-ID'):'Tanggal tidak tersedia'}</small></div><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>setStudentSubmissionModal(null)}><X size={19}/></button></header>{studentSubmissionModal.score!==undefined&&studentSubmissionModal.score!==null&&<div className="student-submission-score"><span>Nilai</span><b>{studentSubmissionModal.score}</b></div>}{studentSubmissionModal.content&&<div className="student-submission-answer">{studentSubmissionModal.content}</div>}{studentSubmissionModal.questions?.length>0&&<div className="student-quiz-answer-list">{studentSubmissionModal.questions.map((question,index)=><article key={index}><b>{index+1}. {question.q}</b><p>{formatAttemptAnswer(question,studentSubmissionModal.answers?.[index]) || 'Tidak ada jawaban'}</p></article>)}</div>}{studentSubmissionModal.feedback&&<div className="student-submission-feedback"><b>Catatan guru</b><p>{studentSubmissionModal.feedback}</p></div>}<footer><button type="button" className="primary-btn" onClick={()=>setStudentSubmissionModal(null)}>Tutup</button></footer></section></div>}

  </div>
}

function Dashboard({ userName = '', isAdmin = false, materials = [], videoLessons = [], quizzes = [], studentProfiles = [], reflections = [], assignments = [], assignmentSubmissions = [], objectives = [], attempts = [], currentUserId = '', onGo = () => {}, onAdd = () => {} }) {
  // Defensive defaults keep Dashboard from crashing if a data prop is temporarily unavailable.
  const firstName = (userName || 'Teman').trim().split(/\s+/)[0] || 'Teman'
  const today = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const tasks = [
    ...(materials.length ? [{title:`Baca ${materials[0].title}`,type:'Materi',time:'Konten tersedia',icon:BookOpen,color:'blue',page:'materi'}] : []),
    ...(videoLessons.length ? [{title:`Tonton ${videoLessons[0].title}`,type:'Video',time:'Video tersedia',icon:Play,color:'pink',page:'video'}] : []),
    ...(quizzes.length ? [{title:`Kerjakan ${quizzes[0].title}`,type:'Latihan',time:'Paket soal tersedia',icon:Brain,color:'yellow',page:'latihan'}] : []),
    ...(assignments.length ? [{title:`Selesaikan ${assignments[0].title}`,type:'Tugas',time:'Periksa tenggat',icon:PenLine,color:'mint',page:'tugas'}] : [])
  ].slice(0, 4)
  const adminStats = [{label:'Materi & konten',value:materials.length + videoLessons.length,icon:BookOpen,color:'lavender',sub:'Materi dan video'},{label:'Paket latihan',value:quizzes.length,icon:ClipboardCheck,color:'mint',sub:'Paket soal tersedia'},{label:'Siswa terdaftar',value:studentProfiles.length,icon:Users,color:'peach',sub:'Data akun siswa'}]
  const studentStats = [{label:'Materi tersedia',value:materials.length,icon:BookOpen,color:'lavender',sub:'Siap dijelajahi'},{label:'Latihan tersedia',value:quizzes.length,icon:Brain,color:'mint',sub:'Paket soal'},{label:'Video pembelajaran',value:videoLessons.length,icon:Play,color:'peach',sub:'Video untuk dipelajari'}]
  const stats = isAdmin ? adminStats : studentStats
  return <div className="dashboard"><section className="welcome-banner" role="img" aria-label="Banner EduSpace: Belajar, berkembang, meraih masa depan"/><div className="dashboard-greeting"><div><span className="eyebrow">SENANG BERTEMU DENGANMU ✨</span><h1>Hai, {firstName}! <span>👋</span></h1><p>{isAdmin?'Kelola ruang belajar dan bantu siswa tumbuh setiap hari.':'Siap untuk petualangan belajar hari ini? Yuk, mulai dengan semangat!'}</p></div><button className="banner-btn" onClick={()=>onGo(isAdmin?'materi':'tujuan')}>{isAdmin?'Kelola pembelajaran':'Mulai belajar'} <ArrowRight size={16}/></button></div>
    <div className="section-title"><div><span className="eyebrow">RINGKASAN HARI INI</span><h2>{isAdmin?'Panel pengelola':'Perjalanan belajarmu'}</h2></div><span className="date-pill">📅 {today}</span></div>
    <div className="stats-grid">{stats.map((s,i)=><div className="stat-card" key={i}><div className={`stat-icon ${s.color}`}><s.icon size={19}/></div><span>{s.label}</span><strong>{s.value}</strong><small>{s.sub}</small></div>)}</div>
    <div className="section-title content-title"><div><span className="eyebrow">{isAdmin?'KELOLA ISI WEBSITE':'MULAI DARI SINI'}</span><h2>{isAdmin?'Konten pembelajaran':'Jelajahi ruang belajar'}</h2></div>{isAdmin&&<button className="outline-btn" onClick={onAdd}><Plus size={16}/> Tambah konten</button>}</div>
    <div className="module-grid">{initialModules.map((m,i)=>{const countByIndex=[objectives.length,materials.filter(x=>x.category==='Materi').length,videoLessons.length,materials.filter(x=>x.category==='Pembelajaran').length,materials.filter(x=>x.category==='Contoh Teks').length,materials.filter(x=>x.category==='LKPD').length,quizzes.length,assignments.length,materials.filter(x=>x.category==='Evaluasi').length,reflections.filter(x=>x.user_id===currentUserId).length,materials.filter(x=>x.category==='Daftar Pustaka').length,attempts.filter(x=>x.final_score!==null&&x.final_score!==undefined).length+assignmentSubmissions.filter(x=>x.user_id===currentUserId&&x.score!==null&&x.score!==undefined).length];const count=countByIndex[i];return <button className="module-card" key={m.id} onClick={()=>onGo(['tujuan','materi','video','pembelajaran','contoh','lkpd','latihan','tugas','evaluasi','refleksi','pustaka','nilai'][i])}><div className={`module-icon ${m.color}`}><m.icon size={20}/></div><span className="module-count">{count} {i===0?'tujuan':i===2?'video':i===6?'paket':i===7?'tugas':'item'}</span><b>{m.title}</b><p>{m.desc}</p><span className="module-link" aria-hidden="true"><ChevronRight size={15}/></span></button>})}</div>
    <div className="bottom-grid"><section className="activity-card"><div className="card-heading"><div><span className="eyebrow">REKOMENDASI</span><h3>Aktivitas untukmu</h3></div><button className="plain-link" onClick={()=>onGo('materi')}>Lihat semua <ArrowRight size={14}/></button></div>{tasks.length===0?<div className="empty-state"><BookOpen size={28}/><b>Belum ada aktivitas</b><span>{isAdmin?'Tambahkan konten atau tugas agar aktivitas muncul.':'Aktivitas belajar akan muncul setelah guru menambahkan konten.'}</span></div>:tasks.map((t,i)=><button className="task-row" key={i} onClick={()=>onGo(t.page)}><div className={`task-icon ${t.color}`}><t.icon size={17}/></div><div><b>{t.title}</b><small>{t.type} · {t.time}</small></div><ChevronRight size={17}/></button>)}</section><section className="motivation-card"><div className="motivation-emoji">🏆</div><span className="eyebrow">KATA HARI INI</span><h3>Belajar sedikit demi sedikit, lama-lama menjadi bukit!</h3><p>Jangan takut salah. Setiap usaha adalah kemajuan.</p><div className="dots"><i/><i/><i/></div></section></div>
  </div>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)
