import { useEffect, useRef, useState } from 'react'
import { Bot, ChevronDown, CornerDownLeft, LoaderCircle, MessageCircle, Send, Sparkles, X } from 'lucide-react'

const API_URL = `${(import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')}/api/v1/assistant/chat/`
const suggestions = ['What backend API work has Ankit done?', 'What technologies does Ankit use?', 'Tell me about Ankit’s experience']

function responseText(data) {
  if (typeof data === 'string') return data
  return data?.answer || data?.response || data?.message || data?.reply || data?.data?.answer || 'I couldn’t find an answer just now. Please try again.'
}

export default function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy, error])

  async function ask(rawQuestion) {
    const cleanQuestion = rawQuestion.trim()
    if (!cleanQuestion || busy) return
    setQuestion('')
    setError('')
    setMessages((current) => [...current, { role: 'user', text: cleanQuestion }])
    setBusy(true)
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: cleanQuestion }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data?.detail || data?.message || `Request failed (${response.status})`)
      setMessages((current) => [...current, { role: 'assistant', text: responseText(data) }])
    } catch (requestError) {
      setError(requestError.message === 'Failed to fetch' ? 'The assistant is unavailable right now. Please try again in a moment.' : requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="assistant-widget" aria-label="AI portfolio assistant">
      {open && <section className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title">
        <header className="assistant-header">
          <span className="assistant-avatar"><Bot size={19} strokeWidth={1.8} /></span>
          <div className="assistant-heading"><h2 id="assistant-title">Ankit’s AI assistant</h2><span><i /> Here to help you explore</span></div>
          <button className="assistant-icon-button" type="button" aria-label="Close assistant" onClick={() => setOpen(false)}><X size={19} /></button>
        </header>
        <div className="assistant-conversation" ref={listRef} aria-live="polite">
          <div className="assistant-welcome"><span className="assistant-sparkle"><Sparkles size={16} /></span><h3>Curious about Ankit’s work?</h3><p>Ask me about projects, experience, or the tech behind them.</p></div>
          {messages.length === 0 && <div className="assistant-suggestions">{suggestions.map((item) => <button type="button" key={item} onClick={() => ask(item)}>{item}<CornerDownLeft size={13} /></button>)}</div>}
          {messages.map((message, index) => <div className={`assistant-message assistant-message-${message.role}`} key={`${index}-${message.role}`}><span>{message.role === 'assistant' ? 'AI' : 'You'}</span><p>{message.text}</p></div>)}
          {busy && <div className="assistant-typing"><span>AI</span><p><i /><i /><i /></p><small>Thinking</small></div>}
          {error && <div className="assistant-error" role="alert">{error} <button type="button" onClick={() => ask(messages.at(-1)?.text || '')}>Try again</button></div>}
        </div>
        <form className="assistant-compose" onSubmit={(event) => { event.preventDefault(); ask(question) }}>
          <label className="sr-only" htmlFor="assistant-question">Ask a question</label>
          <input id="assistant-question" ref={inputRef} value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask about Ankit’s work…" disabled={busy} />
          <button type="submit" disabled={!question.trim() || busy} aria-label="Send question">{busy ? <LoaderCircle size={17} className="assistant-spinner" /> : <Send size={17} />}</button>
        </form>
        <p className="assistant-footnote">Answers are generated from Ankit’s portfolio</p>
      </section>}
      <button className={`assistant-launcher${open ? ' is-open' : ''}`} type="button" aria-expanded={open} aria-label={open ? 'Close AI assistant' : 'Chat with Ankit’s AI assistant'} onClick={() => setOpen((value) => !value)}>
        <span className="assistant-launcher-icon">{open ? <ChevronDown size={23} /> : <MessageCircle size={22} />}</span>
        {!open && <><span className="assistant-launcher-copy"><b>Ask AI</b><small>About Ankit</small></span><span className="assistant-online" /></>}
      </button>
    </aside>
  )
}
