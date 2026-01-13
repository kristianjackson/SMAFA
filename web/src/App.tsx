import React, { useState } from 'react';
import Feed from './components/Feed';
import AddAnimal from './components/AddAnimal';

function App() {
  const [view, setView] = useState<'feed' | 'add'>('feed');
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId] = useState("user_" + Math.random().toString(36).substr(2, 9));

  return (
    <div className="app-container">
      <nav className="fade-in">
        <div className="logo">SMAFA ✨</div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={() => setView('feed')}>Feed</button>
          {isAdmin && (
            <button className="btn" onClick={() => setView('add')}>+ Add Animal</button>
          )}
          <button
            className="btn btn-secondary"
            onClick={() => {
              setIsAdmin(!isAdmin);
              if (view === 'add') setView('feed');
            }}
          >
            {isAdmin ? 'Logout' : 'Foster Parent Login'}
          </button>
        </div>
      </nav>

      <main>
        {view === 'feed' ? (
          <section>
            <h1 style={{ marginBottom: '2rem' }}>Foster Animal Feed</h1>
            <Feed />
          </section>
        ) : (
          <AddAnimal userId={userId} onSuccess={() => setView('feed')} />
        )}
      </main>

      <footer style={{ marginTop: '5rem', textAlign: 'center', opacity: 0.5, fontSize: '0.8rem' }}>
        Built with SST Ion & Bedrock AI • 2026
      </footer>
    </div>
  );
}

export default App;
