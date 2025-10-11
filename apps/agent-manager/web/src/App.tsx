import './App.css'
import { PromptManagerView } from './components/PromptManagerView'

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Agent Manager</h1>
        <p className="tagline">Delegate your daily coding tasks to an autonomous assistant.</p>
      </header>
      <main className="app-main">
        <PromptManagerView />
      </main>
    </div>
  )
}

export default App
