import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Layout, Users, Settings, Activity, ChevronDown, ChevronRight, Star, Plus, BarChart2 } from 'lucide-react';

export default function Sidebar({ boards, onBoardSelect }) {
  const navigate = useNavigate();
  const { id: activeBoardId } = useParams();
  const { currentMember } = useApp();
  const [boardsExpanded, setBoardsExpanded] = useState(true);

  return (
    <aside style={{
      width: 260, minWidth: 260, background: '#1d2125',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      borderRight: '1px solid rgba(255,255,255,0.08)',
      height: '100%',
    }}>
      {/* Workspace header */}
      <div style={{ padding: '16px 12px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 6, cursor: 'pointer', marginBottom: 2 }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <div style={{ width: 32, height: 32, borderRadius: 6, background: 'linear-gradient(135deg,#0052cc,#00b8d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
            {currentMember?.initials?.[0]}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#b6c2cf', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentMember?.name?.split(' ')[0]}'s workspace
            </div>
            <div style={{ fontSize: 11, color: '#738496' }}>Free</div>
          </div>
          <ChevronDown size={14} color="#738496" />
        </div>
      </div>

      {/* Nav links */}
      <div style={{ padding: '0 8px 8px' }}>
        {[
          { icon: <Layout size={16} />, label: 'Boards', path: '/' },
          { icon: <Users size={16} />, label: 'Members', badge: boards.length > 0 ? boards[0]?.BoardMembers?.length : null },
          { icon: <Settings size={16} />, label: 'Workspace settings' },
        ].map(item => (
          <button key={item.label} onClick={() => item.path && navigate(item.path)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 10px', borderRadius: 4, color: '#b6c2cf', fontSize: 14, border: 'none', cursor: 'pointer', background: 'transparent', textAlign: 'left', marginBottom: 1 }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {item.icon}
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '0 6px', fontSize: 11, color: '#9fadbc' }}>{item.badge}</span>}
          </button>
        ))}
      </div>

      <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '0 12px 8px' }} />

      {/* Boards list */}
      <div style={{ flex: 1, overflow: 'auto', padding: '0 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 8px 4px 10px', marginBottom: 2 }}>
          <button onClick={() => setBoardsExpanded(!boardsExpanded)} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#9fadbc', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, background: 'none', border: 'none', cursor: 'pointer' }}>
            {boardsExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Your boards
          </button>
          <button onClick={() => navigate('/')} style={{ width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9fadbc', borderRadius: 4, background: 'none', border: 'none', cursor: 'pointer' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
            title="Create new board">
            <Plus size={14} />
          </button>
        </div>

        {boardsExpanded && boards.map(board => (
          <button key={board.id} onClick={() => { navigate(`/board/${board.id}`); onBoardSelect?.(); }}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 4, background: activeBoardId === board.id ? 'rgba(255,255,255,0.15)' : 'transparent', color: activeBoardId === board.id ? '#579dff' : '#b6c2cf', fontSize: 14, border: 'none', cursor: 'pointer', textAlign: 'left', marginBottom: 1, transition: 'background 0.1s' }}
            onMouseEnter={e => activeBoardId !== board.id && (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
            onMouseLeave={e => activeBoardId !== board.id && (e.currentTarget.style.background = 'transparent')}>
            <div style={{ width: 20, height: 20, borderRadius: 4, flexShrink: 0, background: board.backgroundType === 'gradient' ? board.background : board.background }} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: activeBoardId === board.id ? 600 : 400 }}>{board.title}</span>
            {board.isStarred && <Star size={12} color="#f5a623" fill="#f5a623" />}
          </button>
        ))}
      </div>
    </aside>
  );
}
