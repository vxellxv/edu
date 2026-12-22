import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import { BookOpen, CheckCircle2, ClipboardCheck, ChartNoAxesColumn, Bell, Library, Plus, Trash2, Send, Save, Clock3, BookMarked, ChevronRight, X, Pencil, Users, Award } from 'lucide-react'

const dateText = value => value ? new Date(value).toLocaleString('id-ID') : '—'
const errorText = error => error?.message || 'Terjadi kesalahan. Coba lagi.'

export default function NextFeatures({ active, isAdmin, currentUserId, userName, onNotice, onNotificationsUpdated, sourceMaterials, sourceAssignments = [], sourceAssignmentSubmissions = [], onAddMaterial, materialEditorOpen = false }) {
  const [materials,setMaterials]=useState([]), [progress,setProgress]=useState([])
  const [evaluations,setEvaluations]=useState([]), [evaluationSubmissions,setEvaluationSubmissions]=useState([])
  const [books,setBooks]=useState([]), [notices,setNotices]=useState([]), [students,setStudents]=useState([])
  const [busy,setBusy]=useState(false), [error,setError]=useState('')
  const [evalTitle,setEvalTitle]=useState(''), [evalSubject,setEvalSubject]=useState('Bahasa Indonesia'), [evalDescription,setEvalDescription]=useState(''), [evalDue,setEvalDue]=useState('')
  const [evalDrafts,setEvalDrafts]=useState({}), [gradeDrafts,setGradeDrafts]=useState({})
  const [bookDraft,setBookDraft]=useState({title:'',author:'',year:'',publisher:'',source_url:'',subject:'Umum'})
  const [noticeTitle,setNoticeTitle]=useState(''), [noticeBody,setNoticeBody]=useState('')
  const [editingNotice,setEditingNotice]=useState(null)
  const [expanded,setExpanded]=useState('')
  const [reportStudent,setReportStudent]=useState('')
  const [selectedSubject,setSelectedSubject]=useState('')
  const [evalFormOpen,setEvalFormOpen]=useState(false)
  const [bookFormOpen,setBookFormOpen]=useState(false)
  const [noticeFormOpen,setNoticeFormOpen]=useState(false)

  async function load() {
    setBusy(true); setError('')
    const tasks = await Promise.all([
      supabase.from('materials').select('id,title,category,subject,created_at').order('created_at',{ascending:false}),
      supabase.from('learning_progress').select('*'),
      supabase.from('evaluations').select('*').order('created_at',{ascending:false}),
      supabase.from('evaluation_submissions').select('*').order('submitted_at',{ascending:false}),
      supabase.from('bibliography').select('*').order('created_at',{ascending:false}),
      supabase.from('notifications').select('*').order('created_at',{ascending:false}),
      isAdmin ? supabase.from('profiles').select('id,full_name,role').eq('role','student').order('full_name') : Promise.resolve({data:[],error:null})
    ])
    const [m,p,e,s,b,n,st]=tasks
    const firstError=tasks.find((x,index)=>x.error && (x.error.code!=='42P01' || (active==='notifikasi' && index===5)))?.error
    if(firstError) setError(firstError.code==='42P01' && active==='notifikasi' ? 'Tabel notifikasi belum tersedia. Jalankan migrasi supabase/migrations/016_020_v60_features.sql di Supabase.' : errorText(firstError))
    setMaterials(m.data||[]); setProgress(p.data||[]); setEvaluations(e.data||[]); setEvaluationSubmissions(s.data||[]); setBooks(b.data||[])
    setNotices((n.data||[]).filter(x=>isAdmin || x.user_id===currentUserId || x.user_id===null)); setStudents(st.data||[])
    setBusy(false)
  }
  useEffect(()=>{
    load();setSelectedSubject('');setEvalFormOpen(false);setBookFormOpen(false);setNoticeFormOpen(false);setEditingNotice(null)
    if(active!=='notifikasi')return
    const timer=window.setInterval(load,30000)
    window.addEventListener('focus',load)
    return ()=>{window.clearInterval(timer);window.removeEventListener('focus',load)}
  },[active,currentUserId,isAdmin])
  const learningItems=useMemo(()=>((sourceMaterials || materials).filter(m=>String(m.category||'').toLowerCase().includes('pembelajaran'))),[sourceMaterials,materials])
  const myProgress=progress.filter(p=>p.user_id===currentUserId)
  const myEvaluations=evaluations.filter(e=>isAdmin || e.is_published)
  const visibleEvaluations=myEvaluations.filter(e=>!isAdmin || !selectedSubject || (e.subject||'Umum')===selectedSubject)
  const visibleBooks=books.filter(b=>!isAdmin || !selectedSubject || (b.subject||'Umum')===selectedSubject)
  const myNotices=notices.filter(n=>isAdmin || n.user_id===currentUserId || n.user_id===null)
  const displayedNotices=useMemo(()=>{
    if(!isAdmin) return myNotices
    const groups=new Map()
    myNotices.forEach(item=>{
      const key=[item.created_by,item.title,item.body,item.created_at].join('|')
      const group=groups.get(key)||{...item,ids:[],recipient_count:0,read_count:0}
      group.ids.push(item.id)
      group.recipient_count+=1
      if(item.read_at) group.read_count+=1
      groups.set(key,group)
    })
    return [...groups.values()].sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0)||String(b.id).localeCompare(String(a.id)))
  },[isAdmin,myNotices])
  const reportRows=isAdmin ? students : [{id:currentUserId,full_name:userName}]

  function subjectManager(items,noun,addLabel,onAdd) {
    const groups=items.reduce((all,item)=>{const subject=String(item.subject||'Umum').trim()||'Umum';(all[subject] ||= []).push(item);return all},{})
    const subjects=Object.keys(groups).sort((a,b)=>a.localeCompare(b,'id'))
    return <div className="admin-manager-overview"><div className="objective-menu-actions"><button className="objective-menu-action" onClick={onAdd}><span className="objective-menu-action-icon"><Plus/></span><span><b>{addLabel}</b><small>Buat {noun} baru untuk siswa</small></span><ChevronRight/></button><div className="objective-menu-note"><BookOpen size={18}/><span><b>Kelola berdasarkan mata pelajaran</b><small>Pilih mata pelajaran untuk melihat, mengubah, atau menghapus {noun}.</small></span></div></div><div className="objectives-section-heading"><div><span className="eyebrow">PENGELOLAAN KONTEN</span><h3>Pilih mata pelajaran</h3></div><span className="objectives-total-pill">{items.length} {noun}</span></div><div className="objective-subject-menu">{subjects.map((subject,index)=><button className="objective-subject-tile" key={subject} onClick={()=>setSelectedSubject(subject)}><span className="objective-subject-icon"><BookOpen size={21}/></span><span className="objective-subject-tile-copy"><small>MATA PELAJARAN {String(index+1).padStart(2,'0')}</small><b>{subject}</b><em>{groups[subject].length} {noun}</em></span><ChevronRight/></button>)}{!subjects.length&&<div className="objectives-empty"><span><BookOpen size={30}/></span><b>Belum ada {noun}</b><p>Tambahkan {noun} pertama melalui tombol di atas.</p></div>}</div></div>
  }
  function subjectHeader(noun,addLabel,onAdd) {
    return <div className="admin-subject-view-head"><button className="plain-link" onClick={()=>setSelectedSubject('')}>← Kembali ke mata pelajaran</button><div><span className="eyebrow">MATA PELAJARAN</span><h3>{selectedSubject}</h3></div><span className="muted small">{noun}</span><button className="primary-btn" onClick={onAdd}><Plus size={16}/>{addLabel}</button></div>
  }

  async function markComplete(material) {
    const existing=myProgress.find(p=>String(p.material_id)===String(material.id))
    if(existing) return
    const {data,error}=await supabase.from('learning_progress').insert({user_id:currentUserId,material_id:material.id}).select().single()
    if(error){setError(errorText(error));return}
    setProgress(v=>[...v,data]); onNotice?.('Progres pembelajaran tersimpan.')
  }
  async function saveEvaluation(e) {
    e.preventDefault(); const payload={title:evalTitle.trim(),subject:evalSubject.trim()||'Umum',description:evalDescription.trim(),due_at:evalDue||null,is_published:true,created_by:currentUserId}
    const {data,error}=await supabase.from('evaluations').insert(payload).select().single()
    if(error){setError(errorText(error));return} setEvaluations(v=>[data,...v]);setSelectedSubject(payload.subject);setEvalFormOpen(false);setEvalTitle('');setEvalDescription('');setEvalDue('');onNotice?.('Evaluasi berhasil diterbitkan.')
  }
  async function submitEvaluation(evaluation) {
    const response=(evalDrafts[evaluation.id]||'').trim(); if(!response)return
    const {data,error}=await supabase.from('evaluation_submissions').upsert({evaluation_id:evaluation.id,user_id:currentUserId,response},{onConflict:'evaluation_id,user_id'}).select().single()
    if(error){setError(errorText(error));return}setEvaluationSubmissions(v=>[data,...v.filter(x=>!(x.evaluation_id===data.evaluation_id&&x.user_id===data.user_id))]);onNotice?.('Jawaban evaluasi berhasil dikirim.')
  }
  async function gradeEvaluation(row) {
    const score=Number(gradeDrafts[row.id]); if(!Number.isFinite(score)||score<0||score>100){setError('Nilai harus antara 0 sampai 100.');return}
    const {data,error}=await supabase.from('evaluation_submissions').update({score,graded_at:new Date().toISOString()}).eq('id',row.id).select().single()
    if(error){setError(errorText(error));return}setEvaluationSubmissions(v=>v.map(x=>x.id===row.id?data:x));onNotice?.('Nilai evaluasi tersimpan.')
  }
  async function saveBook(e) {
    e.preventDefault(); const payload={...bookDraft,title:bookDraft.title.trim(),author:bookDraft.author.trim(),year:bookDraft.year?Number(bookDraft.year):null,created_by:currentUserId}
    const {data,error}=await supabase.from('bibliography').insert(payload).select().single()
    if(error){setError(errorText(error));return}setBooks(v=>[data,...v]);setSelectedSubject(payload.subject||'Umum');setBookFormOpen(false);setBookDraft({title:'',author:'',year:'',publisher:'',source_url:'',subject:'Umum'});onNotice?.('Referensi ditambahkan.')
  }
  async function deleteBook(book){if(!window.confirm(`Hapus referensi “${book.title}”?`))return;const {error}=await supabase.from('bibliography').delete().eq('id',book.id);if(error){setError(errorText(error));return}setBooks(v=>v.filter(x=>x.id!==book.id))}
  function startNoticeEdit(item){setEditingNotice(item);setNoticeTitle(item.title||'');setNoticeBody(item.body||'');setNoticeFormOpen(true)}
  async function sendNotice(e) {
    e.preventDefault()
    const title=noticeTitle.trim(), body=noticeBody.trim()
    if(editingNotice){
      const {data,error}=await supabase.from('notifications').update({title,body}).in('id',editingNotice.ids).select()
      if(error){setError(errorText(error));return}
      const changed=new Map((data||[]).map(row=>[row.id,row]))
      setNotices(v=>v.map(row=>changed.get(row.id)||row))
      setNoticeFormOpen(false);setEditingNotice(null);setNoticeTitle('');setNoticeBody('');onNotificationsUpdated?.();onNotice?.('Notifikasi berhasil diperbarui.')
      return
    }
    const recipients=students.map(s=>({user_id:s.id,title,body,created_by:currentUserId}))
    if(!recipients.length){setError('Belum ada akun siswa untuk menerima notifikasi.');return}
    const {data,error}=await supabase.from('notifications').insert(recipients).select()
    if(error){setError(errorText(error));return}setNotices(v=>[...(data||[]),...v]);setNoticeFormOpen(false);setNoticeTitle('');setNoticeBody('');onNotificationsUpdated?.();onNotice?.('Notifikasi berhasil dikirim ke '+recipients.length+' siswa.')
  }
  async function deleteNotice(item){
    if(!window.confirm('Hapus notifikasi “'+item.title+'” untuk '+item.recipient_count+' siswa?'))return
    const {error}=await supabase.from('notifications').delete().in('id',item.ids)
    if(error){setError(errorText(error));return}
    const ids=new Set(item.ids);setNotices(v=>v.filter(row=>!ids.has(row.id)));onNotificationsUpdated?.();onNotice?.('Notifikasi berhasil dihapus.')
  }
  async function markRead(item){if(item.read_at)return;const {data,error}=await supabase.from('notifications').update({read_at:new Date().toISOString()}).eq('id',item.id).eq('user_id',currentUserId).select().single();if(error){setError(errorText(error));return}setNotices(v=>v.map(x=>x.id===item.id?data:x));onNotificationsUpdated?.()}
  const heading={pembelajaran:['Pembelajaran Bertahap','Ikuti kegiatan belajar dan tandai setiap materi yang sudah selesai.'],evaluasi:['Evaluasi Pembelajaran','Kerjakan evaluasi setelah mempelajari materi.'],laporan:['Laporan Kemajuan','Pantau aktivitas, pengumpulan, dan hasil belajar siswa.'],notifikasi:['Pusat Notifikasi','Pengumuman dan informasi penting dari EduSpace.'],pustaka:['Daftar Pustaka','Kelola sumber belajar dengan informasi bibliografi yang rapi.']}[active]||['EduSpace','']
  return <section className="content-panel nf-panel"><div className={`panel-head menu-hero menu-hero-${active}`}><div><span className="eyebrow">RUANG BELAJAR EDUSPACE</span><h2>{heading[0]}</h2><p>{heading[1]}</p></div><button className="outline-btn" type="button" onClick={load}>Muat ulang</button></div>
    {error&&<div className="nf-error" role="alert">{error}</div>}{busy&&<p className="muted">Memuat data...</p>}
    {active==='pembelajaran'&&<>{isAdmin ? (materialEditorOpen ? null : !selectedSubject ? subjectManager(learningItems,'kegiatan','Tambah kegiatan',()=>onAddMaterial?.('Bahasa Indonesia')) : <>{subjectHeader('kegiatan','Tambah kegiatan',()=>onAddMaterial?.(selectedSubject))}<div className="nf-list">{learningItems.filter(m=>(m.subject||'Umum')===selectedSubject).map((m,i)=><article className="nf-card" key={m.id}><div className="nf-step">{i+1}</div><div className="nf-card-main"><b>{m.title}</b><small>{m.subject||'Umum'}</small></div></article>)}</div></>) : <><div className="nf-stat"><BookOpen/><b>{learningItems.length?Math.round(myProgress.filter(p=>learningItems.some(m=>String(m.id)===String(p.material_id))).length/learningItems.length*100):0}%</b><span>progres pembelajaranmu</span></div><div className="nf-list">{learningItems.map((m,i)=>{const done=myProgress.some(p=>String(p.material_id)===String(m.id));return <article className="nf-card" key={m.id}><div className="nf-step">{done?<CheckCircle2/>:i+1}</div><div className="nf-card-main"><b>{m.title}</b><small>{m.subject||'Umum'} · {done?'Selesai':'Belum selesai'}</small></div><button className="primary-btn" disabled={done} onClick={()=>markComplete(m)}>{done?'Selesai':'Tandai selesai'}</button></article>})}{!learningItems.length&&<p className="muted">Belum ada kegiatan pembelajaran.</p>}</div></>}</>}
    {active==='evaluasi'&&<>{isAdmin&&!selectedSubject&&!evalFormOpen&&subjectManager(myEvaluations,'evaluasi','Buat evaluasi',()=>{setEvalSubject('Bahasa Indonesia');setEvalFormOpen(true)})}{isAdmin&&selectedSubject&&!evalFormOpen&&subjectHeader(`${visibleEvaluations.length} evaluasi`,'Buat evaluasi',()=>{setEvalSubject(selectedSubject);setEvalFormOpen(true)})}{isAdmin&&evalFormOpen&&<div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setEvalFormOpen(false)}}><form className="form-card editor-modal nf-popup-form" role="dialog" aria-modal="true" aria-label="Buat evaluasi" onSubmit={saveEvaluation} onMouseDown={e=>e.stopPropagation()}><div className="nf-popup-title"><h3><Plus size={18}/> Buat evaluasi</h3><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>setEvalFormOpen(false)}><X size={18}/></button></div><label>Judul evaluasi</label><input value={evalTitle} onChange={e=>setEvalTitle(e.target.value)} required/><label>Mata pelajaran</label><input value={evalSubject} onChange={e=>setEvalSubject(e.target.value)}/><label>Petunjuk / pertanyaan evaluasi</label><textarea rows="3" value={evalDescription} onChange={e=>setEvalDescription(e.target.value)} required/><label>Batas waktu (opsional)</label><input type="datetime-local" value={evalDue} onChange={e=>setEvalDue(e.target.value)}/><button className="primary-btn" type="submit">Terbitkan evaluasi</button></form></div>}{(!isAdmin||Boolean(selectedSubject&&!evalFormOpen))&&<div className="nf-list">{visibleEvaluations.map(ev=>{const mine=evaluationSubmissions.find(s=>s.evaluation_id===ev.id&&s.user_id===currentUserId);const responses=evaluationSubmissions.filter(s=>s.evaluation_id===ev.id);return <article className="nf-card nf-evaluation" key={ev.id}><div className="nf-card-main"><span className="tag purple">{ev.subject}</span><b>{ev.title}</b><p>{ev.description}</p><small>{ev.due_at?`Batas: ${dateText(ev.due_at)}`:'Tanpa batas waktu'}</small>{!isAdmin&&<>{mine?<p className="nf-submitted">Sudah dikirim · {mine.score==null?'Menunggu penilaian':`Nilai ${mine.score}`}</p>:<><textarea rows="4" placeholder="Tuliskan jawaban evaluasimu..." value={evalDrafts[ev.id]||''} onChange={e=>setEvalDrafts(v=>({...v,[ev.id]:e.target.value}))}/><button className="primary-btn" onClick={()=>submitEvaluation(ev)}>Kirim jawaban</button></>}</>}</div>{isAdmin&&<div className="nf-responses"><b>{responses.length} jawaban siswa</b>{responses.map(r=><div className="nf-response" key={r.id}><p>{students.find(s=>s.id===r.user_id)?.full_name||'Siswa'}</p><blockquote>{r.response}</blockquote><div className="nf-grade"><input type="number" min="0" max="100" placeholder="Nilai" value={gradeDrafts[r.id]??r.score??''} onChange={e=>setGradeDrafts(v=>({...v,[r.id]:e.target.value}))}/><button className="outline-btn" onClick={()=>gradeEvaluation(r)}>Simpan nilai</button></div></div>)}</div>}</article>})}{!visibleEvaluations.length&&<p className="muted">Belum ada evaluasi untuk mata pelajaran ini.</p>}</div>}</>}
    {active==='laporan'&&<>
      <div className="report-overview"><div className="report-overview-icon"><ChartNoAxesColumn size={25}/></div><div><span className="eyebrow">RINGKASAN BELAJAR</span><h3>{isAdmin?'Pantau kemajuan siswa':'Perjalanan belajarmu'}</h3><p>{isAdmin?'Lihat progres kegiatan, pengumpulan tugas, dan evaluasi setiap siswa.':'Ringkasan progres kegiatan, tugas, dan evaluasimu.'}</p></div><span className="report-student-count"><Users size={15}/>{isAdmin?students.length:1} siswa</span></div>
      {isAdmin&&<div className="nf-toolbar report-toolbar"><label htmlFor="report-student">Pilih siswa</label><select id="report-student" value={reportStudent} onChange={e=>setReportStudent(e.target.value)}><option value="">Semua siswa</option>{students.map(s=><option key={s.id} value={s.id}>{s.full_name||'Siswa'}</option>)}</select></div>}
      <div className="nf-report-grid">{reportRows.filter(s=>!reportStudent||s.id===reportStudent).map(student=>{
        const sid=student.id
        const studentProgress=progress.filter(x=>String(x.user_id)===String(sid))
        const studentEvaluations=evaluationSubmissions.filter(x=>String(x.user_id)===String(sid))
        const studentAssignments=sourceAssignmentSubmissions.filter(x=>String(x.user_id)===String(sid))
        const submittedTaskIds=new Set(studentAssignments.map(x=>String(x.assignment_id)))
        const assignedCount=sourceAssignments.length
        const outstandingTasks=Math.max(0,assignedCount-submittedTaskIds.size)
        const waitingGrades=studentAssignments.filter(x=>x.score==null).length
        const learningTotal=learningItems.length
        const learningPercent=learningTotal?Math.min(100,Math.round(studentProgress.length/learningTotal*100)):0
        const gradedEvaluations=studentEvaluations.filter(x=>x.score!=null)
        const average=gradedEvaluations.length?Math.round(gradedEvaluations.reduce((total,item)=>total+Number(item.score),0)/gradedEvaluations.length):null
        return <article className="nf-card nf-report" key={sid}>
          <div className="nf-report-head"><span className="report-avatar">{(student.full_name||userName||'S').trim().charAt(0).toUpperCase()}</span><div><b>{student.full_name||userName||'Siswa'}</b><small>{isAdmin?'Ringkasan kemajuan belajar':'Ringkasan belajarmu'}</small></div>{average!==null&&<span className="report-average"><Award size={15}/>{average}</span>}</div>
          <div className="report-progress-label"><span>Progres kegiatan</span><b>{learningPercent}%</b></div><div className="report-progress-track"><i style={{width:learningPercent+'%'}}/></div>
          <div className="nf-report-metrics"><div><strong>{studentProgress.length}<small>/{learningTotal}</small></strong><span>Kegiatan selesai</span></div><div><strong>{submittedTaskIds.size}<small>/{assignedCount}</small></strong><span>Tugas dikumpulkan</span></div><div><strong>{waitingGrades}</strong><span>Menunggu nilai</span></div><div><strong>{gradedEvaluations.length}</strong><span>Evaluasi dinilai</span></div></div>
          <small className="nf-report-foot">{outstandingTasks?outstandingTasks+' tugas belum dikumpulkan':assignedCount?'Semua tugas sudah dikumpulkan':'Belum ada tugas aktif'} · {studentEvaluations.length} jawaban evaluasi</small>
        </article>
      })}{!reportRows.filter(s=>!reportStudent||s.id===reportStudent).length&&<div className="objectives-empty report-empty"><span><Users size={28}/></span><b>Belum ada data siswa</b><p>Ringkasan akan muncul saat akun siswa dan aktivitas belajar tersedia.</p></div>}</div>
    </>}
    {active==='notifikasi'&&<>{isAdmin&&!noticeFormOpen&&<div className="admin-manager-overview"><div className="objective-menu-actions"><button className="objective-menu-action" onClick={()=>setNoticeFormOpen(true)}><span className="objective-menu-action-icon"><Send/></span><span><b>Kirim pengumuman</b><small>Buat informasi untuk seluruh siswa</small></span><ChevronRight/></button><div className="objective-menu-note"><Bell size={18}/><span><b>Pengumuman untuk semua mata pelajaran</b><small>Notifikasi ini akan dikirim ke seluruh akun siswa.</small></span></div></div><div className="objectives-section-heading"><div><span className="eyebrow">PENGELOLAAN INFORMASI</span><h3>Notifikasi terkirim</h3></div><span className="objectives-total-pill">{displayedNotices.length} pengumuman</span></div></div>}{isAdmin&&noticeFormOpen&&<div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setNoticeFormOpen(false)}}><form className="form-card editor-modal nf-popup-form" role="dialog" aria-modal="true" aria-label={editingNotice?"Edit notifikasi":"Kirim pengumuman"} onSubmit={sendNotice} onMouseDown={e=>e.stopPropagation()}><div className="nf-popup-title"><h3>{editingNotice?<Pencil size={18}/>:<Send size={18}/>} {editingNotice?"Edit notifikasi":"Kirim pengumuman ke semua siswa"}</h3><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>{setNoticeFormOpen(false);setEditingNotice(null);setNoticeTitle('');setNoticeBody('')}}><X size={18}/></button></div><label>Judul</label><input value={noticeTitle} onChange={e=>setNoticeTitle(e.target.value)} required/><label>Pesan</label><textarea rows="3" value={noticeBody} onChange={e=>setNoticeBody(e.target.value)} required/><button className="primary-btn" type="submit">{editingNotice?"Simpan perubahan":"Kirim notifikasi"}</button></form></div>}{!noticeFormOpen&&<div className="nf-list">{displayedNotices.map(n=>isAdmin?<article className="nf-card nf-notice" key={`${n.created_by}-${n.created_at}-${n.title}`}><Bell/><span className="nf-card-main"><b>{n.title}</b><span>{n.body}</span><small>{dateText(n.created_at)} · {n.read_count} dari {n.recipient_count} siswa sudah membaca</small></span>{n.created_by===currentUserId&&<div className="nf-notice-actions"><button type="button" className="icon-btn" aria-label="Edit notifikasi" title="Edit notifikasi" onClick={()=>startNoticeEdit(n)}><Pencil size={16}/></button><button type="button" className="icon-btn danger" aria-label="Hapus notifikasi" title="Hapus notifikasi" onClick={()=>deleteNotice(n)}><Trash2 size={16}/></button></div>}</article>:<button className={`nf-card nf-notice ${n.read_at?'is-read':''}`} key={n.id} onClick={()=>markRead(n)}><Bell/><span className="nf-card-main"><b>{n.title}</b><span>{n.body}</span><small>{dateText(n.created_at)} · {n.read_at?'Sudah dibaca':'Tekan untuk tandai sudah dibaca'}</small></span></button>)}{!displayedNotices.length&&<p className="muted">{isAdmin?'Belum ada pengumuman terkirim.':'Belum ada notifikasi.'}</p>}</div>}</>}
    {active==='pustaka'&&<>{isAdmin&&!selectedSubject&&!bookFormOpen&&subjectManager(books,'referensi','Tambah referensi',()=>{setBookDraft(v=>({...v,subject:'Umum'}));setBookFormOpen(true)})}{isAdmin&&selectedSubject&&!bookFormOpen&&subjectHeader(`${visibleBooks.length} referensi`,'Tambah referensi',()=>{setBookDraft(v=>({...v,subject:selectedSubject}));setBookFormOpen(true)})}{isAdmin&&bookFormOpen&&<div className="editor-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setBookFormOpen(false)}}><form className="form-card editor-modal nf-popup-form nf-book-form" role="dialog" aria-modal="true" aria-label="Tambah referensi" onSubmit={saveBook} onMouseDown={e=>e.stopPropagation()}><div className="nf-popup-title"><h3><Plus size={18}/> Tambah referensi</h3><button type="button" className="icon-btn" aria-label="Tutup" onClick={()=>setBookFormOpen(false)}><X size={18}/></button></div><label>Judul sumber</label><input value={bookDraft.title} onChange={e=>setBookDraft(v=>({...v,title:e.target.value}))} required/><label>Penulis</label><input value={bookDraft.author} onChange={e=>setBookDraft(v=>({...v,author:e.target.value}))}/><label>Tahun terbit</label><input type="number" min="1000" max="2200" value={bookDraft.year} onChange={e=>setBookDraft(v=>({...v,year:e.target.value}))}/><label>Penerbit</label><input value={bookDraft.publisher} onChange={e=>setBookDraft(v=>({...v,publisher:e.target.value}))}/><label>Mata pelajaran</label><input value={bookDraft.subject} onChange={e=>setBookDraft(v=>({...v,subject:e.target.value}))}/><label>URL sumber (opsional)</label><input type="url" value={bookDraft.source_url} onChange={e=>setBookDraft(v=>({...v,source_url:e.target.value}))}/><button className="primary-btn" type="submit"><Save size={16}/> Simpan referensi</button></form></div>}{(!isAdmin||Boolean(selectedSubject&&!bookFormOpen))&&<div className="nf-list">{visibleBooks.map(b=><article className="nf-card" key={b.id}><BookMarked/><div className="nf-card-main"><b>{b.title}</b><span>{[b.author,b.year,b.publisher].filter(Boolean).join(' · ')||'Informasi penulis belum tersedia'}</span><small>{b.subject||'Umum'}</small>{b.source_url&&<a href={b.source_url} target="_blank" rel="noreferrer">Buka sumber</a>}</div>{isAdmin&&<button className="icon-btn danger" onClick={()=>deleteBook(b)} aria-label="Hapus referensi"><Trash2/></button>}</article>)}{!visibleBooks.length&&<p className="muted">Belum ada referensi untuk mata pelajaran ini.</p>}</div>}</>}
  </section>
}

