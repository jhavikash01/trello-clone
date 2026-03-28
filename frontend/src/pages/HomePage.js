import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { boardAPI } from '../utils/api';
import Navbar from '../components/Common/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import { Star, Clock, Layout, Plus } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { boardAPI.getAll().then(r => setBoards(r.data)).finally(() => setLoading(false)); }, []);

  const onBoardCreated = (board) => setBoards(prev => [board, ...prev]);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#1d2125' }}>
      <Navbar onBoardCreated={onBoardCreated} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', paddingTop: 44 }}>
        <Sidebar boards={boards} />
        <main style={{ flex: 1, overflow: 'auto', background: '#1d2125', padding: '32px 40px' }}>
          {/* Recently viewed */}
          <section style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Clock size={16} color="#9fadbc" />
              <h2 style={{ color: '#9fadbc', fontSize: 16, fontWeight: 600 }}>Recently viewed</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {loading ? (
                Array(4).fill(0).map((_, i) => <div key={i} style={{ height: 96, borderRadius: 8, background: '#282e33', animation: 'fadeIn 1s infinite alternate' }} />)
              ) : boards.slice(0, 4).map(board => (
                <BoardTile key={board.id} board={board} onClick={() => navigate(`/board/${board.id}`)} />
              ))}
            </div>
          </section>

          {/* Starred */}
          {boards.filter(b => b.isStarred).length > 0 && (
            <section style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <Star size={16} color="#9fadbc" />
                <h2 style={{ color: '#9fadbc', fontSize: 16, fontWeight: 600 }}>Starred boards</h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                {boards.filter(b => b.isStarred).map(board => (
                  <BoardTile key={board.id} board={board} onClick={() => navigate(`/board/${board.id}`)} />
                ))}
              </div>
            </section>
          )}

          {/* All boards */}
          <section>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Layout size={16} color="#9fadbc" />
              <h2 style={{ color: '#9fadbc', fontSize: 16, fontWeight: 600 }}>Your boards</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {loading ? (
                Array(3).fill(0).map((_, i) => <div key={i} style={{ height: 96, borderRadius: 8, background: '#282e33' }} />)
              ) : (
                <>
                  {boards.map(board => (
                    <BoardTile key={board.id} board={board} onClick={() => navigate(`/board/${board.id}`)} />
                  ))}
                  <button onClick={() => {}} style={{ height: 96, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9fadbc', fontSize: 14, gap: 6, transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
                    <Plus size={20} />
                    Create new board
                  </button>
                </>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function BoardTile({ board, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ height: 96, borderRadius: 8, cursor: 'pointer', position: 'relative', overflow: 'hidden', background: board.background, transition: 'filter 0.15s' }}>
      {hovered && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.16)' }} />}
      <div style={{ position: 'absolute', bottom: 10, left: 12, right: 12 }}>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, textShadow: '0 1px 3px rgba(0,0,0,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{board.title}</div>
      </div>
    </div>
  );
}
