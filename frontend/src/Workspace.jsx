import React from 'react'

const icons = {
  inbox: 'M3 13l3-8h12l3 8v6H3z M3 13h5l2 3h4l2-3h5',
  list: 'M4 4v16M8 4v16M12 6v14M16 5l5 14M3 20h10',
  reading: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  analysis: 'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M10.5 8l-4 7m7-7 4 7M8 18h8',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  refresh: 'M20 10a8 8 0 0 0-14-3L3 10m0-6v6h6m-5 4a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  sliders: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  activity: 'M2 12h5l3-8 4 16 3-8h5',
}

export function Icon({ name, size = 19 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  )
}

const sections = {
  inbox: ['追踪收件箱', '收件箱', 'Paper tracking'],
  list: ['论文工作台', '工作台', 'Reading workspace'],
  reading: ['单篇精读', '精读', 'Close reading'],
  analysis: ['多论文分析', '分析', 'Literature analysis'],
}

export function Navigation({ current, onNavigate, count, pulse }) {
  return (
    <>
      <div className="brand">
        <span className="brand-mark"><Icon name="reading" size={26} /></span>
        <div><h1>论文阅读助手</h1><span>Paper Reading Assistant</span></div>
      </div>
      <nav aria-label="主要功能" className="primary-nav">
        {Object.entries(sections).map(([id, [label, short]]) => (
          <button key={id} aria-label={label} aria-current={current === id ? 'page' : undefined}
            onClick={() => onNavigate(id)}>
            <Icon name={id} />
            <span className="nav-label">{label}</span>
            <span className="nav-short">{short}</span>
            {id === 'list' && <span className={pulse ? 'nav-count pulse' : 'nav-count'}>{count}</span>}
          </button>
        ))}
      </nav>
    </>
  )
}

export function ServiceStatus({ health, error }) {
  const ready = health?.status === 'ok'
  const state = ready ? '已连接' : error ? '连接异常' : '连接中'
  return (
    <details className="health" open={window.matchMedia("(min-width: 901px)").matches}>
      <summary><Icon name="activity" size={17} />服务状态
        <span className={ready ? 'connected' : ''}>{state}</span>
      </summary>
      <div>向量模型<span>{!health ? '—' : health.embedding_model_loaded ? '已加载' : '加载中'}</span></div>
      <div>语言模型<span>{!health ? '—' : health.llm_configured ? '已配置' : '未配置'}</span></div>
      <div>Semantic Scholar<span>{!health ? '—' : health.semantic_scholar_configured ? '已配置' : '未配置'}</span></div>
    </details>
  )
}

export function PageHeading({ current, busy, stats, paperCount, selectedCount, onUpload }) {
  const [title, , subtitle] = sections[current]
  const inbox = current === 'inbox'
  return (
    <header className={inbox ? 'topbar masthead' : 'topbar'}>
      <div>
        <p className="eyebrow">{subtitle}</p>
        <h2>{inbox ? '论文追踪收件箱' : title}</h2>
        {inbox ? (
          <div className="watch-summary">
            {stats.map(([label, value]) => <span key={label}><b>{value}</b>{label}</span>)}
          </div>
        ) : current !== 'reading' && (
          <p className="selection-note">工作台共 {paperCount} 篇论文 · 已选 {selectedCount} 篇</p>
        )}
      </div>
      <div className="topbar-actions" role="status">
        {busy && <span className="status-pill">{busy}</span>}
        {!inbox && <button onClick={onUpload}><Icon name="upload" size={17} />上传 PDF</button>}
      </div>
    </header>
  )
}
