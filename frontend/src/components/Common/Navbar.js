import React, { useState, useContext, useEffect } from "react";
import { AppContext } from "../../context/AppContext";

import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Search, Bell, HelpCircle, Grid3X3, ChevronDown, X, Plus } from 'lucide-react';
import { boardAPI } from '../../utils/api';

const BG_OPTIONS = [
  { label: 'Sky', value: 'linear-gradient(135deg,#4facfe,#00f2fe)', type: 'gradient' },
  { label: 'Ocean', value: 'linear-gradient(135deg,#667eea,#764ba2)', type: 'gradient' },
  { label: 'Sunset', value: 'linear-gradient(135deg,#f093fb,#f5576c)', type: 'gradient' },
  { label: 'Forest', value: 'linear-gradient(135deg,#43e97b,#38f9d7)', type: 'gradient' },
  { label: 'Fire', value: 'linear-gradient(135deg,#fa709a,#fee140)', type: 'gradient' },
  { label: 'Night', value: 'linear-gradient(135deg,#2d3561,#0f3460)', type: 'gradient' },
  { label: 'Blue', value: '#0079bf', type: 'color' },
  { label: 'Green', value: '#519839', type: 'color' },
  { label: 'Red', value: '#b04632', type: 'color' },
  { label: 'Purple', value: '#89609e', type: 'color' },
  { label: 'Teal', value: '#00aecc', type: 'color' },
  { label: 'Olive', value: '#838c00', type: 'color' },
];

export default function Navbar({ onBoardCreated }) {
  const navigate = useNavigate();
  const { currentMember } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [title, setTitle] = useState('');
  const [selectedBg, setSelectedBg] = useState(BG_OPTIONS[0]);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await boardAPI.create({ title, background: selectedBg.value, backgroundType: selectedBg.type });
      onBoardCreated?.(res.data);
      setShowCreate(false);
      setTitle('');
      navigate(`/board/${res.data.id}`);
    } catch (err) { console.error(err); }
    finally { setCreating(false); }
  };

  return (
    <>
      <nav style={{
        height: 44, background: 'rgba(0,0,0,0.32)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', gap: 4, padding: '0 8px',
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 500, flexShrink: 0,
      }}>
        {/* Logo */}
        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 4, color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: -0.3 }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <svg width="24" height="24" viewBox="0 0 24 24">
            <rect width="24" height="24" rx="4" fill="rgba(255,255,255,0.25)" />
            <rect x="4" y="4" width="6" height="13" rx="1.5" fill="white" />
            <rect x="14" y="4" width="6" height="8" rx="1.5" fill="white" />
          </svg>
          Trello
        </button>

        {/* Workspace */}
        {/* <button style={navBtnStyle}>Workspaces <ChevronDown size={14} /></button>
        <button style={navBtnStyle}>Recent <ChevronDown size={14} /></button>
        <button style={navBtnStyle}>Starred <ChevronDown size={14} /></button> */}

        {/* Create */}
        <button onClick={() => setShowCreate(true)} style={{ ...navBtnStyle, background: '#579dff', color: '#1d2125', fontWeight: 600, padding: '6px 14px', borderRadius: 4 }}
          onMouseEnter={e => e.currentTarget.style.background = '#85b8ff'}
          onMouseLeave={e => e.currentTarget.style.background = '#579dff'}>
          Create
        </button>

        <div style={{ flex: 1 }} />

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.6)', pointerEvents: 'none' }} />
          <input placeholder="Search" style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 4, padding: '5px 10px 5px 30px', color: '#fff', fontSize: 13, outline: 'none', width: 200, transition: 'all 0.2s' }}
            onFocus={e => { e.target.style.background = '#fff'; e.target.style.color = '#172b4d'; e.target.style.width = '280px'; }}
            onBlur={e => { e.target.style.background = 'rgba(255,255,255,0.2)'; e.target.style.color = '#fff'; e.target.style.width = '200px'; }} />
        </div>

        <button style={iconBtnStyle}><Bell size={16} color="#fff" /></button>
        <button style={iconBtnStyle}><HelpCircle size={16} color="#fff" /></button>

        {/* Avatar */}
        <button onClick={() => setShowProfile(!showProfile)} style={{ width: 32, height: 32, borderRadius: '50%', background: currentMember?.color || '#0052cc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', flexShrink: 0 }}>
          {currentMember?.initials}
        </button>

        {showProfile && (
          <div style={{ position: 'absolute', top: 52, right: 8, background: '#fff', borderRadius: 8, boxShadow: '0 8px 30px rgba(9,30,66,0.25)', width: 260, zIndex: 600, overflow: 'hidden', animation: 'fadeIn 0.15s ease' }}>
            <div style={{ padding: '16px 16px 12px', textAlign: 'center', borderBottom: '1px solid #dfe1e6' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: currentMember?.color || '#0052cc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 700, margin: '0 auto 8px' }}>{currentMember?.initials}</div>
              <div style={{ fontWeight: 600, color: '#172b4d' }}>{currentMember?.name}</div>
              <div style={{ fontSize: 12, color: '#5e6c84' }}>Default Workspace</div>
            </div>
            <div style={{ padding: 8 }}>
              {[{ label: 'Profile & Visibility' }, { label: 'Activity' }, { label: 'Cards' }, { label: 'Settings' }, { label: 'Log out', danger: true }].map(item => (
                <button key={item.label} onClick={() => setShowProfile(false)} style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '8px 10px', borderRadius: 4, fontSize: 14, color: item.danger ? '#ae2a19' : '#172b4d', fontWeight: item.danger ? 500 : 400 }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f4f5f7'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Create Board Modal */}
      {showCreate && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 60 }}
          onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div style={{ background: '#282e33', borderRadius: 12, width: 360, boxShadow: '0 16px 48px rgba(0,0,0,0.5)', overflow: 'hidden', animation: 'fadeIn 0.2s ease' }}>
            <div style={{ padding: '16px 16px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ color: '#b6c2cf', fontSize: 14, fontWeight: 600 }}>Create board</span>
              <button onClick={() => setShowCreate(false)} style={{ color: '#9fadbc', padding: 4, borderRadius: 4 }}><X size={16} /></button>
            </div>

            {/* Preview */}
            <div style={{ margin: '0 16px 12px', height: 100, borderRadius: 8, background: selectedBg.value, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <div style={{ display: 'flex', gap: 8, opacity: 0.9 }}>
                {[60, 60, 60].map((w, i) => <div key={i} style={{ width: w, height: 72, background: 'rgba(255,255,255,0.25)', borderRadius: 6 }} />)}
              </div>
            </div>

            {/* Background picker */}
            <div style={{ padding: '0 16px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#9fadbc', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>Background</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
                {BG_OPTIONS.map((bg, i) => (
                  <button key={i} onClick={() => setSelectedBg(bg)}
                    style={{ height: 32, borderRadius: 6, background: bg.value, border: selectedBg === bg ? '2px solid #579dff' : '2px solid transparent', cursor: 'pointer', outline: 'none', transition: 'transform 0.1s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                ))}
              </div>
            </div>

            <form onSubmit={handleCreate} style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: '#9fadbc', display: 'block', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Board title <span style={{ color: '#f87462' }}>*</span>
                </label>
                <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter board title"
                  style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 4, padding: '8px 10px', fontSize: 14, color: '#b6c2cf', outline: 'none' }} />
              </div>
              <button type="submit" disabled={!title.trim() || creating}
                style={{ padding: '8px', background: title.trim() ? '#579dff' : '#1d2125', color: title.trim() ? '#1d2125' : '#444c56', borderRadius: 4, fontWeight: 600, fontSize: 14, border: 'none', cursor: title.trim() ? 'pointer' : 'not-allowed', transition: 'background 0.15s' }}>
                {creating ? 'Creating...' : 'Create'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


// export default function Navbar() {
//   const navigate = useNavigate();

//   const { boards, setBoards, recentBoards } = useApp();

//   const [openMenu, setOpenMenu] = useState(null);

//   const toggleMenu = (menu) => {
//     setOpenMenu(openMenu === menu ? null : menu);
//   };

//   // 🔥 load boards once
//   useEffect(() => {
//     if (boards.length === 0) {
//       boardAPI.getAll().then(res => setBoards(res.data));
//     }
//   }, []);

//   return (
//     <div className="bg-[#1d2125] text-white px-4 py-2 flex items-center justify-between relative">

//       {/* LEFT */}
//       <div className="flex items-center gap-6">

//         <div
//           className="font-bold text-lg cursor-pointer"
//           onClick={() => navigate("/")}
//         >
//           Trello
//         </div>

//         {/* WORKSPACES */}
//         <div className="relative">
//           <div
//             className="cursor-pointer"
//             onClick={() => toggleMenu("workspace")}
//           >
//             Workspaces
//           </div>

//           {openMenu === "workspace" && (
//             <div className="absolute top-10 left-0 bg-[#1d2125] border border-gray-600 p-3 rounded shadow-lg z-50 w-56">
//               {boards.length === 0 ? (
//                 <p className="text-gray-400">No boards</p>
//               ) : (
//                 boards.map((b) => (
//                   <div
//                     key={b._id}
//                     onClick={() => navigate(`/board/${b._id}`)}
//                     className="p-2 hover:bg-gray-700 cursor-pointer"
//                   >
//                     {b.title}
//                   </div>
//                 ))
//               )}
//             </div>
//           )}
//         </div>

//         {/* RECENT */}
//         <div className="relative">
//           <div
//             className="cursor-pointer"
//             onClick={() => toggleMenu("recent")}
//           >
//             Recent
//           </div>

//           {openMenu === "recent" && (
//             <div className="absolute top-10 left-0 bg-[#1d2125] border border-gray-600 p-3 rounded shadow-lg z-50 w-56">
//               {recentBoards.length === 0 ? (
//                 <p className="text-gray-400">No recent boards</p>
//               ) : (
//                 recentBoards.map((b) => (
//                   <div
//                     key={b._id}
//                     onClick={() => navigate(`/board/${b._id}`)}
//                     className="p-2 hover:bg-gray-700 cursor-pointer"
//                   >
//                     {b.title}
//                   </div>
//                 ))
//               )}
//             </div>
//           )}
//         </div>

//         {/* STARRED */}
//         <div className="relative">
//           <div
//             className="cursor-pointer"
//             onClick={() => toggleMenu("starred")}
//           >
//             Starred
//           </div>

//           {openMenu === "starred" && (
//             <div className="absolute top-10 left-0 bg-[#1d2125] border border-gray-600 p-3 rounded shadow-lg z-50 w-56">
//               <p className="text-gray-400">No starred boards</p>
//             </div>
//           )}
//         </div>

//         <button className="bg-blue-500 px-3 py-1 rounded hover:bg-blue-600">
//           Create
//         </button>
//       </div>

//       {/* RIGHT */}
//       <div className="flex items-center gap-4">
//         <input
//           type="text"
//           placeholder="Search"
//           className="bg-[#2c2f33] px-3 py-1 rounded outline-none"
//         />
//         <div className="bg-blue-500 w-8 h-8 flex items-center justify-center rounded-full">
//           VK
//         </div>
//       </div>
//     </div>
//   );
// }
const navBtnStyle = { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 4, color: '#fff', fontSize: 14, border: 'none', cursor: 'pointer', background: 'transparent', fontWeight: 500, transition: 'background 0.1s', whiteSpace: 'nowrap' };
const iconBtnStyle = { width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', border: 'none', cursor: 'pointer', background: 'transparent' };
