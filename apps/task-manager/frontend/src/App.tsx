import './App.css';
import { useUiStore } from './state/uiStore';
import { PromptManagerView } from './views/PromptManagerView';
import { TaskManagerView } from './views/TaskManagerView';

const tabs = [
  { id: 'prompt' as const, label: 'Prompt Manager' },
  { id: 'tasks' as const, label: 'Task Manager' },
];

function App() {
  const activeTab = useUiStore((state) => state.activeTab);
  const setTab = useUiStore((state) => state.setTab);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Agent Manager</h1>
          <p>Coordinate automation runs, manual tasks, and progress snapshots.</p>
        </div>
      </header>
      <nav className="tab-bar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? 'tab active' : 'tab'}
            onClick={() => setTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <main>
        {activeTab === 'prompt' && <PromptManagerView />}
        {activeTab === 'tasks' && <TaskManagerView />}
      </main>
    </div>
  );
}

export default App;
