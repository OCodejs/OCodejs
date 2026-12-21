'use client'

import { useMemo, useState } from 'react'
import {
  Activity, Bot, Braces, ChevronDown, ChevronRight, CircleHelp, Cloud,
  Code2, Command, Database, FileCode2, FilePlus2, Folder, Github,
  LayoutTemplate, Mic, Monitor, Play, Plus, Search, Settings2, Smartphone,
  Sparkles, Terminal, Upload, WandSparkles, Workflow
} from 'lucide-react'

type FileEntry = { name: string; kind: 'folder' | 'file'; depth: number }
const files: FileEntry[] = [
  { name: 'app', kind: 'folder', depth: 0 },
  { name: 'page.tsx', kind: 'file', depth: 1 },
  { name: 'layout.tsx', kind: 'file', depth: 1 },
  { name: 'globals.css', kind: 'file', depth: 1 },
  { name: 'components', kind: 'folder', depth: 0 },
  { name: 'button.tsx', kind: 'file', depth: 1 },
  { name: 'lib', kind: 'folder', depth: 0 },
  { name: 'utils.ts', kind: 'file', depth: 1 },
  { name: 'package.json', kind: 'file', depth: 0 },
]

const starterCode = `export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      <section className="mx-auto max-w-5xl px-8 py-24">
        <p className="text-sm text-cyan-300">YOUR NEXT IDEA</p>
        <h1 className="mt-5 text-5xl font-semibold tracking-tight">
          Build something remarkable.
        </h1>
        <p className="mt-5 max-w-xl text-neutral-400">
          Your workspace is ready. Describe what you want to create.
        </p>
        <button className="mt-8 border border-white/30 px-5 py-3">
          Get started
        </button>
      </section>
    </main>
  )
}`

export default function BuilderPage() {
  const [activeFile, setActiveFile] = useState('page.tsx')
  const [code, setCode] = useState(starterCode)
  const [panel, setPanel] = useState<'preview' | 'terminal'>('preview')
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [prompt, setPrompt] = useState('')
  const [showFiles, setShowFiles] = useState(true)
  const [showAssistant, setShowAssistant] = useState(true)
  const [previewVersion, setPreviewVersion] = useState(1)
  const preview = useMemo(() => `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-neutral-950 text-white"><main class="mx-auto max-w-5xl px-8 py-24"><p class="text-sm text-cyan-300">YOUR NEXT IDEA</p><h1 class="mt-5 text-5xl font-semibold tracking-tight">Build something remarkable.</h1><p class="mt-5 max-w-xl text-neutral-400">Your workspace is ready. Describe what you want to create.</p><button class="mt-8 border border-white/30 px-5 py-3">Get started</button></main></body></html>`, [previewVersion])
  const sendPrompt = () => {
    if (!prompt.trim()) return
    setPrompt('')
  }

  return (
    <main className="builder-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="OCodejs home"><span className="brand-mark">O</span><span>OCODEJS</span><span className="brand-divider">/</span><span className="brand-muted">BUILDER</span></a>
        <div className="project-switch"><span className="project-dot" /> Untitled project <ChevronDown size={14} /></div>
        <div className="top-actions"><span className="save-state"><span /> Local workspace</span><button className="icon-button" aria-label="Settings"><Settings2 size={16}/></button><button className="deploy-button" disabled><Cloud size={15}/> Deploy <span className="soon">SOON</span></button></div>
      </header>

      <div className="workspace">
        <aside className="rail">
          <button className="rail-item active" aria-label="Code"><Code2 size={19}/></button>
          <button className="rail-item" aria-label="Templates" disabled><LayoutTemplate size={19}/></button>
          <button className="rail-item" aria-label="Database" disabled><Database size={19}/></button>
          <button className="rail-item" aria-label="Workflows" disabled><Workflow size={19}/></button>
          <div className="rail-spacer"/>
          <button className="rail-item" aria-label="Help"><CircleHelp size={18}/></button>
        </aside>

        <section className="file-panel">
          <div className="panel-heading"><span>EXPLORER</span><div><button className="tiny-icon" aria-label="New file" disabled><FilePlus2 size={14}/></button><button className="tiny-icon" aria-label="Collapse files" onClick={() => setShowFiles(!showFiles)}><ChevronDown size={14}/></button></div></div>
          {showFiles && <><div className="workspace-label"><Folder size={13}/> UNTITLED-PROJECT <ChevronDown size={13}/></div><div className="file-list">{files.map(file => <button key={file.name} onClick={() => file.kind === 'file' && setActiveFile(file.name)} className={'file-row ' + (activeFile === file.name ? 'selected' : '')} style={{ paddingLeft: 12 + file.depth * 16 }}><span className="file-symbol">{file.kind === 'folder' ? <Folder size={14}/> : <FileCode2 size={14}/>}</span>{file.name}</button>)}</div></>}
          <div className="import-block"><div className="import-title">Bring your work</div><button disabled><Github size={15}/> Import from GitHub <span>SOON</span></button><button disabled><Upload size={15}/> Import from Figma <span>SOON</span></button></div>
          <div className="connection-note"><span className="status-dot"/> Preview shell active<br/><small>External services not connected</small></div>
        </section>

        <section className="editor-area">
          <div className="editor-tabs"><div className="active-tab"><FileCode2 size={14}/>{activeFile}<span className="unsaved-dot"/></div><div className="editor-spacer"/><span className="branch-label">main*</span><button className="tiny-icon" aria-label="More options"><ChevronDown size={14}/></button></div>
          <div className="editor-toolbar"><span>apps / web-app / {activeFile}</span><span className="language-label">TSX</span></div>
          <div className="code-wrap"><div className="line-numbers">{code.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}</div><textarea aria-label="Code editor" spellCheck={false} value={code} onChange={e => setCode(e.target.value)}/></div>
          <div className="bottom-panel">
            <div className="bottom-tabs"><button className={panel === 'preview' ? 'chosen' : ''} onClick={() => setPanel('preview')}><Monitor size={14}/> Preview</button><button className={panel === 'terminal' ? 'chosen' : ''} onClick={() => setPanel('terminal')}><Terminal size={14}/> Terminal</button><div className="bottom-spacer"/><button className="run-button" onClick={() => {setPanel('preview');setPreviewVersion(v => v + 1)}}><Play size={12}/> Run preview</button></div>
            {panel === 'preview' ? <div className="preview-area"><div className="preview-toolbar"><span className="preview-url">localhost /</span><div className="device-switch"><button className={device === 'desktop' ? 'chosen' : ''} onClick={() => setDevice('desktop')} aria-label="Desktop preview"><Monitor size={14}/></button><button className={device === 'mobile' ? 'chosen' : ''} onClick={() => setDevice('mobile')} aria-label="Mobile preview"><Smartphone size={14}/></button></div></div><div className="preview-frame-wrap"><iframe title="Live preview" sandbox="allow-scripts" srcDoc={preview} className={device === 'mobile' ? 'preview-frame mobile-frame' : 'preview-frame'}/></div></div> : <div className="terminal-empty"><Terminal size={18}/><span>Runtime is not connected yet.</span><small>A secure isolated execution service will appear here.</small></div>}
          </div>
        </section>

        {showAssistant && <aside className="assistant-panel"><div className="assistant-heading"><div><Sparkles size={16}/> <span>AI ASSISTANT</span></div><button className="tiny-icon" aria-label="Close assistant" onClick={() => setShowAssistant(false)}>×</button></div><div className="assistant-content"><div className="assistant-status"><span className="status-dot muted"/> AI connection pending</div><div className="assistant-welcome"><div className="assistant-orb"><WandSparkles size={22}/></div><h2>What are we building?</h2><p>Describe an app, ask for an implementation plan, or get help understanding your code.</p></div><div className="suggestions"><button onClick={() => setPrompt('Create a responsive landing page for my product')}> <Plus size={13}/> Create a landing page</button><button onClick={() => setPrompt('Plan a PWA with offline support and install flow')}><Plus size={13}/> Plan a PWA</button><button onClick={() => setPrompt('Explain the current project structure')}><Plus size={13}/> Explain this project</button></div></div><div className="assistant-composer"><textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Ask OCodejs to build something..." rows={3}/><div className="composer-footer"><span><Mic size={13}/> Voice via ElevenLabs · not connected</span><button disabled={!prompt.trim()} onClick={sendPrompt} aria-label="Send prompt"><Sparkles size={15}/></button></div><small>AI execution is disabled until Morphic service authentication is configured.</small></div></aside>}
        {!showAssistant && <button className="reopen-assistant" onClick={() => setShowAssistant(true)}><Bot size={16}/> Assistant</button>}
      </div>
      <footer className="statusbar"><span><Activity size={12}/> Workspace ready</span><span>UTF-8</span><span>TypeScript</span><span>OCodejs Web App Builder · Preview scaffold</span></footer>
    </main>
  )
}
