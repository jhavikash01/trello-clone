import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { boardAPI, listAPI, cardAPI } from '../utils/api';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Common/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import CardModal from '../components/Card/CardModal';
import {
  Plus, X, MoreHorizontal, Star, Filter,
  Users, Activity, Search, ChevronDown
} from 'lucide-react';


export default function BoardPage() {
  const { boards, setRecentBoards } = useApp();
  const { id } = useParams();
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { currentMember, allMembers } = useApp();
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [allBoards, setAllBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingList, setAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [addingCardTo, setAddingCardTo] = useState(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [editingListId, setEditingListId] = useState(null);
  const [editingListTitle, setEditingListTitle] = useState('');
  const [editingBoardTitle, setEditingBoardTitle] = useState(false);
  const [boardTitle, setBoardTitle] = useState('');
  const [showActivity, setShowActivity] = useState(false);
  const [activities, setActivities] = useState([]);
  const [showMembers, setShowMembers] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [listMenuId, setListMenuId] = useState(null);


  useEffect(() => {
    boardAPI.getAll().then(r => setAllBoards(r.data)).catch(() => {});
  }, []);
//--------------------------
//   useEffect(() => {
//   const board = boards.find(b => b._id === boardId);

//   if (board) {
//     setRecentBoards(prev => {
//       const filtered = prev.filter(x => x._id !== board._id);
//       return [board, ...filtered].slice(0, 5);
//     });
//   }
// }, [boardId, boards]);
//-----------------------------------
  const fetchBoard = useCallback(async () => {
    try {
      const res = await boardAPI.get(id);
      const b = res.data;
      setBoard(b);
      setBoardTitle(b.title);
      const sorted = (b.Lists || [])
        .filter(l => !l.isArchived)
        .sort((a, b) => a.position - b.position)
        .map(l => ({
          ...l,
          Cards: (l.Cards || [])
            .filter(c => !c.isArchived)
            .sort((a, b) => a.position - b.position),
        }));
      setLists(sorted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchBoard(); }, [fetchBoard]);

  // close dropdowns on outside click
  useEffect(() => {
    const handler = () => { setListMenuId(null); };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const onDragEnd = async ({ source, destination, type }) => {
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    if (type === 'LIST') {
      const reordered = Array.from(lists);
      const [moved] = reordered.splice(source.index, 1);
      reordered.splice(destination.index, 0, moved);
      setLists(reordered);
      await listAPI.reorder(reordered.map((l, i) => ({ id: l.id, position: (i + 1) * 1000 })));
      return;
    }

    const srcIdx = lists.findIndex(l => l.id === source.droppableId);
    const dstIdx = lists.findIndex(l => l.id === destination.droppableId);
    const newLists = lists.map(l => ({ ...l, Cards: [...l.Cards] }));
    const [movedCard] = newLists[srcIdx].Cards.splice(source.index, 1);
    movedCard.listId = destination.droppableId;
    newLists[dstIdx].Cards.splice(destination.index, 0, movedCard);
    setLists(newLists);
    await cardAPI.reorder(
      newLists[dstIdx].Cards.map((c, i) => ({ id: c.id, position: (i + 1) * 1000, listId: destination.droppableId }))
    );
  };

  const createList = async (e) => {
    e?.preventDefault();
    if (!newListTitle.trim()) return;
    const res = await listAPI.create({ title: newListTitle, boardId: id });
    setLists(prev => [...prev, { ...res.data, Cards: [] }]);
    setNewListTitle('');
    setAddingList(false);
  };

  const createCard = async (listId) => {
    if (!newCardTitle.trim()) return;
    const res = await cardAPI.create({ title: newCardTitle, listId, boardId: id });
    setLists(prev => prev.map(l => l.id === listId ? { ...l, Cards: [...l.Cards, res.data] } : l));
    setNewCardTitle('');
    setAddingCardTo(null);
  };

  const archiveList = async (listId) => {
    await listAPI.delete(listId);
    setLists(prev => prev.filter(l => l.id !== listId));
    setListMenuId(null);
  };

  const saveListTitle = async (listId) => {
    if (!editingListTitle.trim()) { setEditingListId(null); return; }
    await listAPI.update(listId, { title: editingListTitle });
    setLists(prev => prev.map(l => l.id === listId ? { ...l, title: editingListTitle } : l));
    setEditingListId(null);
  };

  const saveBoardTitle = async () => {
    if (!boardTitle.trim()) { setBoardTitle(board.title); setEditingBoardTitle(false); return; }
    await boardAPI.update(id, { title: boardTitle });
    setBoard(prev => ({ ...prev, title: boardTitle }));
    setEditingBoardTitle(false);
  };

  const toggleStar = async () => {
    const val = !board.isStarred;
    await boardAPI.update(id, { isStarred: val });
    setBoard(prev => ({ ...prev, isStarred: val }));
  };

  const onCardUpdated = (updated) => {
    setLists(prev => prev.map(l => ({
      ...l,
      Cards: l.Cards.map(c => c.id === updated.id ? { ...c, ...updated } : c),
    })));
  };

  const onCardDeleted = (cardId) => {
    setLists(prev => prev.map(l => ({ ...l, Cards: l.Cards.filter(c => c.id !== cardId) })));
    setSelectedCard(null);
  };

  const handleSearch = async (q) => {
    setSearchQ(q);
    if (!q.trim()) { setSearchResults(null); return; }
    const res = await boardAPI.search(id, { q });
    setSearchResults(res.data);
  };

  const loadActivity = async () => {
    const res = await boardAPI.getActivity(id);
    setActivities(res.data);
    setShowActivity(true);
    setShowMembers(false);
  };

  const bg = board?.background || '#0079bf';

  if (loading) return (
    <div style={{ height: '100vh', background: '#1d2125', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#9fadbc', fontSize: 15 }}>Loading board...</div>
    </div>
  );

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: bg, overflow: 'hidden' }}>
      <Navbar onBoardCreated={(b) => setAllBoards(prev => [b, ...prev])} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', paddingTop: 44 }}>
        <Sidebar boards={allBoards} />

        {/* Main board area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: bg }}>
          {/* Board header */}
          <div style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.24)', backdropFilter: 'blur(4px)', flexShrink: 0 }}>
            {/* Board title */}
            {editingBoardTitle ? (
              <input autoFocus value={boardTitle} onChange={e => setBoardTitle(e.target.value)}
                onBlur={saveBoardTitle}
                onKeyDown={e => { if (e.key === 'Enter') saveBoardTitle(); if (e.key === 'Escape') { setBoardTitle(board.title); setEditingBoardTitle(false); } }}
                style={{ background: '#fff', border: 'none', borderRadius: 4, padding: '4px 8px', fontSize: 18, fontWeight: 700, color: '#172b4d', outline: 'none', maxWidth: 300 }} />
            ) : (
              <button onClick={() => setEditingBoardTitle(true)}
                style={{ color: '#fff', fontWeight: 700, fontSize: 18, padding: '4px 10px', borderRadius: 4, background: 'transparent', border: 'none', cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {board?.title}
              </button>
            )}

            {/* Star */}
            <button onClick={toggleStar} title={board?.isStarred ? 'Unstar' : 'Star'} style={{ padding: 6, borderRadius: 4, background: 'transparent', border: 'none', cursor: 'pointer', color: '#fff' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <Star size={16} fill={board?.isStarred ? '#f5a623' : 'none'} color={board?.isStarred ? '#f5a623' : '#fff'} />
            </button>

            <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.3)', margin: '0 4px' }} />

            {/* Members avatars */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {(board?.BoardMembers || []).slice(0, 5).map((bm, i) => (
                <div key={bm.id} title={bm.Member?.name}
                  style={{ width: 28, height: 28, borderRadius: '50%', background: bm.Member?.color || '#0079bf', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700, border: '2px solid rgba(255,255,255,0.3)', marginLeft: i > 0 ? -8 : 0, zIndex: 5 - i, cursor: 'default' }}>
                  {bm.Member?.initials}
                </div>
              ))}
            </div>

            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
              {/* Members panel btn */}
              <button onClick={() => { setShowMembers(!showMembers); setShowActivity(false); }} style={headerBtnStyle}>
                <Users size={14} /> Members
              </button>
              {/* Filter */}
              <button style={headerBtnStyle}><Filter size={14} /> Filter</button>
              {/* Activity */}
              <button onClick={loadActivity} style={headerBtnStyle}><Activity size={14} /> Activity</button>
              {/* Search */}
              <div style={{ position: 'relative' }}>
                <button onClick={() => setShowSearch(!showSearch)} style={headerBtnStyle}><Search size={14} /></button>
                {showSearch && (
                  <div style={{ position: 'absolute', right: 0, top: '120%', background: '#fff', borderRadius: 6, boxShadow: '0 8px 24px rgba(9,30,66,0.25)', padding: 8, width: 300, zIndex: 300, animation: 'fadeIn 0.15s ease'}}>
                    <input autoFocus value={searchQ} onChange={e => handleSearch(e.target.value)} placeholder="Search cards by title..."
                      style={{ width: '100%', border: '2px solid #0079bf', borderRadius: 4, padding: '6px 10px', fontSize: 14, outline: 'none', color: '#172b4d' }} />
                    {searchResults && (
                      <div style={{ marginTop: 8, maxHeight: 300, overflow: 'auto' }}>
                        {searchResults.length === 0 ? (
                          <div style={{ color: '#5e6c84', fontSize: 13, textAlign: 'center', padding: 12 }}>No cards found</div>
                        ) : searchResults.map(card => (
                          <div key={card.id} onClick={() => { setSelectedCard(card); setShowSearch(false); setSearchQ(''); setSearchResults(null); }}
                            style={{ padding: '8px 10px', borderRadius: 4, cursor: 'pointer', borderBottom: '1px solid #f4f5f7' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#f4f5f7'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <div style={{ fontWeight: 500, fontSize: 13, color: '#172b4d' }}>{card.title}</div>
                            {card.description && <div style={{ fontSize: 11, color: '#5e6c84', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{card.description}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Side panels */}
          {showMembers && (
            <MembersPanel board={board} allMembers={allMembers} onClose={() => setShowMembers(false)} onBoardUpdate={fetchBoard} />
          )}
          {showActivity && (
            <ActivityPanel activities={activities} onClose={() => setShowActivity(false)} />
          )}

          {/* Lists container */}
          <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden', padding: '8px 12px 16px' }}>
            <DragDropContext onDragEnd={onDragEnd}>
              <Droppable droppableId="board" type="LIST" direction="horizontal">
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps}
                    style={{ display: 'flex', gap: 12, alignItems: 'flex-start', height: '100%', paddingBottom: 8 }}>
                    {lists.map((list, listIndex) => (
                      <Draggable key={list.id} draggableId={list.id} index={listIndex}>
                        {(provided, snap) => (
                          <div ref={provided.innerRef} {...provided.draggableProps}
                            style={{ ...provided.draggableProps.style, flexShrink: 0, width: 272 }}>
                            <div style={{ background: '#101204', borderRadius: 12, padding: '12px 8px 8px', boxShadow: snap.isDragging ? '0 16px 40px rgba(0,0,0,0.4)' : 'none', maxHeight: 'calc(100vh - 130px)', display: 'flex', flexDirection: 'column' }}>

                              {/* List header */}
                              <div {...provided.dragHandleProps} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px 8px', flexShrink: 0 }}>
                                {editingListId === list.id ? (
                                  <input autoFocus value={editingListTitle}
                                    onChange={e => setEditingListTitle(e.target.value)}
                                    onBlur={() => saveListTitle(list.id)}
                                    onKeyDown={e => { if (e.key === 'Enter') saveListTitle(list.id); if (e.key === 'Escape') setEditingListId(null); }}
                                    style={{ flex: 1, fontWeight: 600, fontSize: 14, color: '#b6c2cf', background: '#22272b', border: '2px solid #579dff', borderRadius: 4, padding: '4px 8px', outline: 'none' }} />
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: 8 }}>
                                    <h3 onClick={() => { setEditingListId(list.id); setEditingListTitle(list.title); }}
                                      style={{ fontWeight: 600, fontSize: 14, color: '#b6c2cf', cursor: 'text', flex: 1, padding: '4px 6px', borderRadius: 4, lineHeight: 1.3 }}
                                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                      {list.title}
                                    </h3>
                                    <span style={{ fontSize: 12, color: '#738496', background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '1px 7px', fontWeight: 500 }}>{list.Cards.length}</span>
                                  </div>
                                )}
                                <div style={{ position: 'relative' }}>
                                  <button onClick={e => { e.stopPropagation(); setListMenuId(listMenuId === list.id ? null : list.id); }}
                                    style={{ padding: 4, borderRadius: 4, color: '#9fadbc', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <MoreHorizontal size={16} />
                                  </button>
                                  {listMenuId === list.id && (
                                    <div onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: '110%', background: '#282e33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, boxShadow: '0 8px 24px rgba(0,0,0,0.4)', width: 200, zIndex: 200, overflow: 'hidden', animation: 'fadeIn 0.15s ease' }}>
                                      <div style={{ padding: '12px 16px 8px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <span style={{ fontSize: 13, fontWeight: 600, color: '#9fadbc' }}>List actions</span>
                                      </div>
                                      {[
                                        { label: 'Add card', action: () => { setAddingCardTo(list.id); setListMenuId(null); } },
                                        { label: 'Edit list name', action: () => { setEditingListId(list.id); setEditingListTitle(list.title); setListMenuId(null); } },
                                        { label: 'Archive this list', action: () => archiveList(list.id), danger: true },
                                      ].map(item => (
                                        <button key={item.label} onClick={item.action}
                                          style={{ width: '100%', padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer', color: item.danger ? '#f87462' : '#b6c2cf', fontSize: 13, textAlign: 'left' }}
                                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                                          onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                                          {item.label}
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Cards */}
                              <Droppable droppableId={list.id} type="CARD">
                                {(provided, snap) => (
                                  <div ref={provided.innerRef} {...provided.droppableProps}
                                    style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', minHeight: 4, background: snap.isDraggingOver ? 'rgba(255,255,255,0.06)' : 'transparent', borderRadius: 6, transition: 'background 0.15s', display: 'flex', flexDirection: 'column', gap: 8, padding: '0 2px' }}>
                                    {list.Cards.map((card, cardIndex) => (
                                      <Draggable key={card.id} draggableId={card.id} index={cardIndex}>
                                        {(provided, snap) => (
                                          <CardItem
                                            provided={provided}
                                            snap={snap}
                                            card={card}
                                            onClick={() => setSelectedCard(card)}
                                          />
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>

                              {/* Add card */}
                              {addingCardTo === list.id ? (
                                <div style={{ marginTop: 8, flexShrink: 0 }}>
                                  <textarea autoFocus value={newCardTitle}
                                    onChange={e => setNewCardTitle(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); createCard(list.id); } if (e.key === 'Escape') { setAddingCardTo(null); setNewCardTitle(''); } }}
                                    placeholder="Enter a title for this card…" rows={3}
                                    style={{ width: '100%', background: '#22272b', border: 'none', borderRadius: 8, padding: '8px 10px', fontSize: 14, resize: 'none', outline: 'none', color: '#b6c2cf', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', lineHeight: 1.4 }} />
                                  <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                                    <button onClick={() => createCard(list.id)} style={{ background: '#579dff', color: '#1d2125', border: 'none', borderRadius: 4, padding: '6px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Add card</button>
                                    <button onClick={() => { setAddingCardTo(null); setNewCardTitle(''); }} style={{ background: 'transparent', border: 'none', color: '#9fadbc', cursor: 'pointer', padding: 6, borderRadius: 4, fontSize: 18 }}>✕</button>
                                  </div>
                                </div>
                              ) : (
                                <button onClick={() => { setAddingCardTo(list.id); setNewCardTitle(''); }}
                                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 6px', marginTop: 6, borderRadius: 6, border: 'none', background: 'transparent', color: '#9fadbc', fontSize: 14, cursor: 'pointer', textAlign: 'left', flexShrink: 0 }}
                                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#b6c2cf'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9fadbc'; }}>
                                  <Plus size={16} /> Add a card
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}

                    {/* Add list */}
                    {addingList ? (
                      <div style={{ width: 272, flexShrink: 0, background: '#101204', borderRadius: 12, padding: 12 }}>
                        <input autoFocus value={newListTitle}
                          onChange={e => setNewListTitle(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') createList(); if (e.key === 'Escape') { setAddingList(false); setNewListTitle(''); } }}
                          placeholder="Enter list name…"
                          style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 6, padding: '8px 10px', fontSize: 14, color: '#b6c2cf', outline: 'none', marginBottom: 8 }} />
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button onClick={createList} style={{ background: '#579dff', color: '#1d2125', border: 'none', borderRadius: 4, padding: '6px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Add list</button>
                          <button onClick={() => { setAddingList(false); setNewListTitle(''); }} style={{ background: 'transparent', border: 'none', color: '#9fadbc', cursor: 'pointer', fontSize: 18, padding: '0 6px' }}>✕</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setAddingList(true)}
                        style={{ width: 272, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.16)', backdropFilter: 'blur(4px)', color: '#fff', fontSize: 14, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap', alignSelf: 'flex-start', transition: 'background 0.15s' ,zIndex:'1'}}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.24)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.16)'}>
                        <Plus size={16} /> Add another list
                      </button>
                    )}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </div>
      </div>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          board={board}
          onClose={() => setSelectedCard(null)}
          onCardUpdated={onCardUpdated}
          onCardDeleted={onCardDeleted}
        />
      )}
    </div>
  );
}

// ── Card Item Component ────────────────────────────────────────────────────────
function CardItem({ provided, snap, card, onClick }) {
  const allItems = card.Checklists?.flatMap(cl => cl.items || cl.ChecklistItems || []) || [];
  const completed = allItems.filter(i => i.isComplete).length;
  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date() && !card.dueDateComplete;
  const isDueSoon = card.dueDate && !isOverdue && (new Date(card.dueDate) - new Date()) < 86400000 * 2;

  return (
    <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}
      onClick={onClick}
      style={{
        ...provided.draggableProps.style,
        background: '#22272b', borderRadius: 8,
        boxShadow: snap.isDragging ? '0 16px 32px rgba(0,0,0,0.5)' : '0 1px 0 rgba(9,30,66,0.25)',
        cursor: 'pointer', userSelect: 'none', overflow: 'hidden',
        transition: snap.isDragging ? 'none' : 'box-shadow 0.15s',
      }}
      onMouseEnter={e => !snap.isDragging && (e.currentTarget.style.outline = '2px solid #579dff')}
      onMouseLeave={e => (e.currentTarget.style.outline = 'none')}>

      {/* Cover */}
      {card.coverColor && (
        <div style={{ height: 32, background: card.coverColor, borderTopLeftRadius: 8, borderTopRightRadius: 8 }} />
      )}

      <div style={{ padding: '8px 10px 10px' }}>
        {/* Labels */}
        {card.Labels?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
            {card.Labels.map(label => (
              <span key={label.id} style={{ height: 8, width: 40, borderRadius: 4, background: label.color, display: 'inline-block' }} title={label.name} />
            ))}
          </div>
        )}

        {/* Title */}
        <p style={{ fontSize: 14, color: '#b6c2cf', lineHeight: 1.4, marginBottom: 6 }}>{card.title}</p>

        {/* Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          {card.dueDate && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, fontWeight: 500, borderRadius: 4, padding: '2px 6px',
              background: card.dueDateComplete ? '#1f845a' : isOverdue ? '#ae2a19' : isDueSoon ? '#943d00' : 'rgba(255,255,255,0.08)',
              color: card.dueDateComplete ? '#4bce97' : isOverdue ? '#fd9891' : isDueSoon ? '#f5cd47' : '#9fadbc',
            }}>
              🕐 {new Date(card.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
          {allItems.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: completed === allItems.length ? '#4bce97' : '#9fadbc', background: 'rgba(255,255,255,0.08)', borderRadius: 4, padding: '2px 6px', fontWeight: 500 }}>
              ☑ {completed}/{allItems.length}
            </span>
          )}
          {card.Attachments?.length > 0 && (
            <span style={{ fontSize: 11, color: '#9fadbc', background: 'rgba(255,255,255,0.08)', borderRadius: 4, padding: '2px 6px' }}>
              📎 {card.Attachments.length}
            </span>
          )}
          {card.description && (
            <span title="Has description" style={{ fontSize: 11, color: '#9fadbc' }}>≡</span>
          )}
          {/* Member avatars */}
          {card.members?.length > 0 && (
            <div style={{ marginLeft: 'auto', display: 'flex' }}>
              {card.members.slice(0, 3).map((m, i) => (
                <div key={m.id} title={m.name}
                  style={{ width: 22, height: 22, borderRadius: '50%', background: m.color || '#0079bf', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff', marginLeft: i > 0 ? -6 : 0, border: '2px solid #22272b' }}>
                  {m.initials}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Members Panel ─────────────────────────────────────────────────────────────
function MembersPanel({ board, allMembers, onClose, onBoardUpdate }) {
  const [adding, setAdding] = useState(false);
  const boardMemberIds = board?.BoardMembers?.map(bm => bm.memberId || bm.Member?.id) || [];
  const available = allMembers.filter(m => !boardMemberIds.includes(m.id));

  const addMember = async (memberId) => {
    await boardAPI.addMember(board.id, memberId);
    onBoardUpdate();
  };

  return (
    <div style={{ position: 'fixed', top: 96, right: 16, background: '#282e33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,0.4)', width: 300, zIndex: 400, animation: 'fadeIn 0.15s ease', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#9fadbc' }}>Board Members</span>
        <button onClick={onClose} style={{ color: '#9fadbc', background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 4 }}><X size={16} /></button>
      </div>
      <div style={{ padding: '8px 0', maxHeight: 300, overflow: 'auto' }}>
        {board?.BoardMembers?.map(bm => (
          <div key={bm.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 16px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: bm.Member?.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{bm.Member?.initials}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#b6c2cf' }}>{bm.Member?.name}</div>
              <div style={{ fontSize: 11, color: '#738496' }}>{bm.role}</div>
            </div>
          </div>
        ))}
      </div>
      {available.length > 0 && (
        <div style={{ padding: '8px 16px 12px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Invite to board</div>
          {available.map(m => (
            <button key={m.id} onClick={() => addMember(m.id)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', borderRadius: 4, background: 'none', border: 'none', cursor: 'pointer', marginBottom: 4 }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: m.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{m.initials}</div>
              <span style={{ fontSize: 13, color: '#b6c2cf' }}>{m.name}</span>
              <Plus size={14} color="#579dff" style={{ marginLeft: 'auto' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Activity Panel ────────────────────────────────────────────────────────────
function ActivityPanel({ activities, onClose }) {
  return (
    <div style={{ position: 'fixed', top: 96, right: 16, background: '#282e33', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, boxShadow: '0 8px 30px rgba(0,0,0,0.4)', width: 340, maxHeight: '70vh', zIndex: 400, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.15s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#9fadbc' }}>Board activity</span>
        <button onClick={onClose} style={{ color: '#9fadbc', background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 4 }}><X size={16} /></button>
      </div>
      <div style={{ overflow: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {activities.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#738496', fontSize: 13, padding: 16 }}>No activity yet</div>
        ) : activities.map(a => (
          <div key={a.id} style={{ display: 'flex', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: a.Member?.color || '#0079bf', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{a.Member?.initials}</div>
            <div>
              <span style={{ fontSize: 13, color: '#b6c2cf' }}><strong>{a.Member?.name}</strong> {formatActivity(a)}</span>
              <div style={{ fontSize: 11, color: '#738496', marginTop: 2 }}>{new Date(a.createdAt).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatActivity(a) {
  switch (a.type) {
    case 'created_board': return `created board`;
    case 'created_list': return `added list "${a.data?.listTitle}"`;
    case 'created_card': return `added card "${a.data?.cardTitle}"`;
    case 'moved_card': return `moved card from ${a.data?.from} to ${a.data?.to}`;
    case 'commented': return `commented on a card`;
    case 'added_checklist': return `added checklist "${a.data?.title}"`;
    default: return a.type.replace(/_/g, ' ');
  }
}

const headerBtnStyle = {
  display: 'flex', alignItems: 'center', gap: 6,
  padding: '5px 10px', borderRadius: 4, border: 'none', cursor: 'pointer',
  background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: 13, fontWeight: 500,
  transition: 'background 0.1s', backdropFilter: 'blur(2px)',
};
