import React, { useState, useEffect, useRef } from 'react';
import { cardAPI } from '../../utils/api';
import { useApp } from '../../context/AppContext';
import { X, AlignLeft, Tag, Clock, CheckSquare, Users, Paperclip, MessageSquare, Trash2, Plus, Check, Edit2, Archive } from 'lucide-react';
import { format, isPast, differenceInCalendarDays } from 'date-fns';

const COVER_COLORS = ['#0079bf', '#d29034', '#519839', '#b04632', '#89609e', '#cd5a91', '#00aecc', '#172b4d', '#61bd4f', '#f2d600', '#ff9f1a', '#eb5a46'];

export default function CardModal({ card: initialCard, board, onClose, onCardUpdated, onCardDeleted }) {
  const { currentMember, allMembers } = useApp();
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(initialCard.title);
  const [editingDesc, setEditingDesc] = useState(false);
  const [description, setDescription] = useState('');
  const [comment, setComment] = useState('');
  const [addingChecklist, setAddingChecklist] = useState(false);
  const [newClTitle, setNewClTitle] = useState('Checklist');
  const [addingItemTo, setAddingItemTo] = useState(null);
  const [newItemText, setNewItemText] = useState('');
  const [activePanel, setActivePanel] = useState(null);
  const [dueDate, setDueDate] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    cardAPI.get(initialCard.id).then(res => {
      setCard(res.data);
      setDescription(res.data.description || '');
      setTitle(res.data.title);
      setDueDate(res.data.dueDate ? res.data.dueDate.split('T')[0] : '');
    }).finally(() => setLoading(false));
  }, [initialCard.id]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const update = async (data) => {
    const res = await cardAPI.update(card.id, data);
    const updated = { ...card, ...res.data };
    setCard(updated);
    onCardUpdated(updated);
    return updated;
  };

  const saveTitle = async () => {
    if (!title.trim() || title === card.title) { setEditingTitle(false); setTitle(card.title); return; }
    await update({ title: title.trim() });
    setEditingTitle(false);
  };

  const saveDescription = async () => {
    await update({ description });
    setEditingDesc(false);
  };

  const saveDueDate = async (val) => {
    setDueDate(val);
    await update({ dueDate: val || null });
  };

  const toggleDueComplete = async () => {
    await update({ dueDateComplete: !card.dueDateComplete });
  };

  const toggleLabel = async (label) => {
    const has = card.Labels?.some(l => l.id === label.id);
    if (has) {
      await cardAPI.removeLabel(card.id, label.id);
      setCard(c => ({ ...c, Labels: c.Labels.filter(l => l.id !== label.id) }));
    } else {
      await cardAPI.addLabel(card.id, label.id);
      setCard(c => ({ ...c, Labels: [...(c.Labels || []), label] }));
    }
    onCardUpdated({ ...card, Labels: card.Labels });
  };

  const toggleMember = async (member) => {
    const has = card.members?.some(m => m.id === member.id);
    if (has) {
      await cardAPI.removeMember(card.id, member.id);
      setCard(c => ({ ...c, members: c.members.filter(m => m.id !== member.id) }));
    } else {
      await cardAPI.addMember(card.id, member.id);
      setCard(c => ({ ...c, members: [...(c.members || []), member] }));
    }
  };

  const createChecklist = async (e) => {
    e.preventDefault();
    if (!newClTitle.trim()) return;
    const res = await cardAPI.createChecklist(card.id, newClTitle);
    setCard(c => ({ ...c, Checklists: [...(c.Checklists || []), { ...res.data, items: [] }] }));
    setNewClTitle('Checklist');
    setAddingChecklist(false);
  };

  const deleteChecklist = async (clId) => {
    await cardAPI.deleteChecklist(card.id, clId);
    setCard(c => ({ ...c, Checklists: c.Checklists.filter(cl => cl.id !== clId) }));
  };

  const addItem = async (clId) => {
    if (!newItemText.trim()) return;
    const res = await cardAPI.addItem(card.id, clId, newItemText);
    setCard(c => ({ ...c, Checklists: c.Checklists.map(cl => cl.id === clId ? { ...cl, items: [...(cl.items || []), res.data] } : cl) }));
    setNewItemText('');
    setAddingItemTo(null);
  };

  const toggleItem = async (clId, item) => {
    const res = await cardAPI.updateItem(card.id, clId, item.id, { isComplete: !item.isComplete });
    setCard(c => ({ ...c, Checklists: c.Checklists.map(cl => cl.id === clId ? { ...cl, items: cl.items.map(i => i.id === item.id ? res.data : i) } : cl) }));
  };

  const deleteItem = async (clId, itemId) => {
    await cardAPI.deleteItem(card.id, clId, itemId);
    setCard(c => ({ ...c, Checklists: c.Checklists.map(cl => cl.id === clId ? { ...cl, items: cl.items.filter(i => i.id !== itemId) } : cl) }));
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    const res = await cardAPI.addComment(card.id, comment);
    setCard(c => ({ ...c, Comments: [res.data, ...(c.Comments || [])] }));
    setComment('');
  };

  const saveComment = async (cId) => {
    await cardAPI.updateComment(card.id, cId, editingCommentText);
    setCard(c => ({ ...c, Comments: c.Comments.map(cm => cm.id === cId ? { ...cm, text: editingCommentText } : cm) }));
    setEditingCommentId(null);
  };

  const deleteComment = async (cId) => {
    await cardAPI.deleteComment(card.id, cId);
    setCard(c => ({ ...c, Comments: c.Comments.filter(cm => cm.id !== cId) }));
  };

  const handleAttachment = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await cardAPI.addAttachment(card.id, fd);
    setCard(c => ({ ...c, Attachments: [...(c.Attachments || []), res.data] }));
  };

  const setCover = async (color) => {
    await update({ coverColor: color });
    setActivePanel(null);
  };

  const removeCover = async () => {
    await update({ coverColor: null });
    setActivePanel(null);
  };

  const archiveCard = async () => {
    await cardAPI.delete(card.id);
    onCardDeleted(card.id);
  };

  if (loading) return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={{ ...modalStyle, display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
        <div style={{ color: '#9fadbc' }}>Loading card...</div>
      </div>
    </div>
  );

  const allItems = card.Checklists?.flatMap(cl => cl.items || []) || [];
  const doneItems = allItems.filter(i => i.isComplete).length;
  const progress = allItems.length ? Math.round((doneItems / allItems.length) * 100) : 0;
  const isOverdue = card.dueDate && isPast(new Date(card.dueDate)) && !card.dueDateComplete;
  const boardMembers = board?.BoardMembers?.map(bm => bm.Member).filter(Boolean) || [];

  return (
    <div style={overlayStyle} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={modalStyle} className="modal-in">
        {/* Cover */}
        {card.coverColor && (
          <div style={{ height: 112, background: card.coverColor, borderTopLeftRadius: 12, borderTopRightRadius: 12, flexShrink: 0 }} />
        )}

        {/* Close button */}
        <button onClick={onClose} style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#9fadbc', zIndex: 2 }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
          <X size={18} />
        </button>

        <div style={{ display: 'flex', gap: 0, overflow: 'hidden', flex: 1 }}>
          {/* Main column */}
          <div style={{ flex: 1, padding: '20px 8px 20px 20px', overflow: 'auto', minWidth: 0 }}>

            {/* Title */}
            <div style={{ marginBottom: 16, paddingRight: 40 }}>
              {editingTitle ? (
                <textarea autoFocus value={title} rows={2}
                  onChange={e => setTitle(e.target.value)}
                  onBlur={saveTitle}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveTitle(); } if (e.key === 'Escape') { setTitle(card.title); setEditingTitle(false); } }}
                  style={{ width: '100%', fontSize: 20, fontWeight: 600, color: '#b6c2cf', background: '#22272b', border: '2px solid #579dff', borderRadius: 6, padding: '8px 10px', resize: 'none', outline: 'none', lineHeight: 1.3 }} />
              ) : (
                <h2 onClick={() => setEditingTitle(true)}
                  style={{ fontSize: 20, fontWeight: 600, color: '#b6c2cf', cursor: 'text', padding: '6px 8px', borderRadius: 6, lineHeight: 1.3 }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  {card.title}
                </h2>
              )}
              <div style={{ fontSize: 12, color: '#738496', marginTop: 4, paddingLeft: 8 }}>
                in list <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>{card.List?.title || ''}</span>
              </div>
            </div>

            {/* Labels + Members + Due inline row */}
            {(card.Labels?.length > 0 || card.members?.length > 0 || card.dueDate) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 20, paddingLeft: 8 }}>
                {card.Labels?.length > 0 && (
                  <div>
                    <div style={metaLabel}>Labels</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                      {card.Labels.map(l => (
                        <span key={l.id} style={{ background: l.color, color: '#fff', borderRadius: 4, padding: '4px 10px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }} title={l.name}>{l.name || '​'}</span>
                      ))}
                    </div>
                  </div>
                )}
                {card.members?.length > 0 && (
                  <div>
                    <div style={metaLabel}>Members</div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                      {card.members.map(m => (
                        <div key={m.id} title={m.name} style={{ width: 32, height: 32, borderRadius: '50%', background: m.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>{m.initials}</div>
                      ))}
                    </div>
                  </div>
                )}
                {card.dueDate && (
                  <div>
                    <div style={metaLabel}>Due date</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <input type="checkbox" checked={card.dueDateComplete} onChange={toggleDueComplete} style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#579dff' }} />
                      <span onClick={toggleDueComplete} style={{
                        fontSize: 13, fontWeight: 500, borderRadius: 4, padding: '4px 8px', cursor: 'pointer',
                        background: card.dueDateComplete ? '#1f845a' : isOverdue ? '#ae2a19' : 'rgba(255,255,255,0.08)',
                        color: card.dueDateComplete ? '#4bce97' : isOverdue ? '#fd9891' : '#9fadbc',
                      }}>
                        {format(new Date(card.dueDate), 'MMM d, yyyy')}
                        {card.dueDateComplete ? ' ✓' : isOverdue ? ' (Overdue)' : ''}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <Section icon={<AlignLeft size={18} />} title="Description">
              {editingDesc ? (
                <div>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} rows={6} autoFocus
                    placeholder="Add a more detailed description…"
                    style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 6, padding: '10px 12px', fontSize: 14, resize: 'vertical', outline: 'none', color: '#b6c2cf', lineHeight: 1.6 }} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button onClick={saveDescription} style={saveBtnStyle}>Save</button>
                    <button onClick={() => setEditingDesc(false)} style={cancelBtnStyle}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div onClick={() => setEditingDesc(true)}
                  style={{ minHeight: 56, background: 'rgba(255,255,255,0.06)', borderRadius: 6, padding: '10px 12px', fontSize: 14, color: description ? '#b6c2cf' : '#738496', cursor: 'text', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
                  {description || 'Add a more detailed description…'}
                </div>
              )}
            </Section>

            {/* Attachments */}
            {card.Attachments?.length > 0 && (
              <Section icon={<Paperclip size={18} />} title="Attachments">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {card.Attachments.map(a => (
                    <div key={a.id} style={{ display: 'flex', gap: 10, background: 'rgba(255,255,255,0.06)', borderRadius: 6, padding: 8, alignItems: 'center' }}>
                      <div style={{ width: 60, height: 40, background: '#1d2125', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#738496', fontWeight: 700, flexShrink: 0 }}>
                        {a.mimeType?.split('/')[1]?.toUpperCase().slice(0, 4) || 'FILE'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <a href={`http://localhost:5000${a.url}`} target="_blank" rel="noreferrer" style={{ fontWeight: 500, fontSize: 13, color: '#579dff', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</a>
                        <span style={{ fontSize: 11, color: '#738496' }}>{(a.size / 1024).toFixed(1)} KB</span>
                      </div>
                      <button onClick={() => cardAPI.deleteAttachment(card.id, a.id).then(() => setCard(c => ({ ...c, Attachments: c.Attachments.filter(x => x.id !== a.id) })))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#738496', padding: 4, borderRadius: 4 }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Checklists */}
            {card.Checklists?.map(cl => {
              const items = cl.items || [];
              const done = items.filter(i => i.isComplete).length;
              const pct = items.length ? Math.round((done / items.length) * 100) : 0;
              return (
                <Section key={cl.id} icon={<CheckSquare size={18} />} title={cl.title}
                  action={<button onClick={() => deleteChecklist(cl.id)} style={cancelBtnStyle}>Delete</button>}>
                  {/* Progress bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{ fontSize: 11, color: pct === 100 ? '#4bce97' : '#9fadbc', width: 32, textAlign: 'right', fontWeight: 500 }}>{pct}%</span>
                    <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: pct === 100 ? '#1f845a' : '#579dff', borderRadius: 3, transition: 'width 0.3s ease' }} />
                    </div>
                  </div>
                  {/* Items */}
                  {items.map(item => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '4px 6px', borderRadius: 4, marginBottom: 2 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <input type="checkbox" checked={item.isComplete} onChange={() => toggleItem(cl.id, item)} style={{ cursor: 'pointer', marginTop: 3, width: 15, height: 15, accentColor: '#579dff' }} />
                      <span style={{ flex: 1, fontSize: 14, color: item.isComplete ? '#738496' : '#b6c2cf', textDecoration: item.isComplete ? 'line-through' : 'none', lineHeight: 1.4 }}>{item.text}</span>
                      <button onClick={() => deleteItem(cl.id, item.id)} style={{ opacity: 0, background: 'none', border: 'none', cursor: 'pointer', color: '#9fadbc', padding: '2px 4px', borderRadius: 3 }}
                        onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                        onMouseLeave={e => { e.currentTarget.style.opacity = '0'; }}>
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  {/* Add item */}
                  {addingItemTo === cl.id ? (
                    <div style={{ marginTop: 6, paddingLeft: 24 }}>
                      <input autoFocus value={newItemText} onChange={e => setNewItemText(e.target.value)} placeholder="Add an item…"
                        onKeyDown={e => { if (e.key === 'Enter') addItem(cl.id); if (e.key === 'Escape') { setAddingItemTo(null); setNewItemText(''); } }}
                        style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 6, padding: '6px 8px', fontSize: 14, color: '#b6c2cf', outline: 'none', marginBottom: 6 }} />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => addItem(cl.id)} style={saveBtnStyle}>Add</button>
                        <button onClick={() => { setAddingItemTo(null); setNewItemText(''); }} style={cancelBtnStyle}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setAddingItemTo(cl.id)} style={{ marginTop: 4, marginLeft: 24, ...cancelBtnStyle, fontSize: 13 }}>
                      <Plus size={13} style={{ marginRight: 4 }} /> Add an item
                    </button>
                  )}
                </Section>
              );
            })}

            {/* Activity / Comments */}
            <Section icon={<MessageSquare size={18} />} title="Activity">
              {/* Comment input */}
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: currentMember?.color || '#0052cc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{currentMember?.initials}</div>
                <form onSubmit={postComment} style={{ flex: 1 }}>
                  <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Write a comment…" rows={comment ? 3 : 1}
                    style={{ width: '100%', background: '#22272b', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 8, padding: '8px 12px', fontSize: 14, resize: 'none', outline: 'none', color: '#b6c2cf', lineHeight: 1.5, transition: 'border-color 0.15s' }}
                    onFocus={e => e.target.style.borderColor = '#579dff'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'} />
                  {comment && <button type="submit" style={{ ...saveBtnStyle, marginTop: 6 }}>Save</button>}
                </form>
              </div>
              {/* Comments list */}
              {card.Comments?.map(c => (
                <div key={c.id} style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: c.Member?.color || '#0079bf', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{c.Member?.initials}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 600, fontSize: 13, color: '#b6c2cf' }}>{c.Member?.name}</span>
                      <span style={{ fontSize: 11, color: '#738496' }}>{format(new Date(c.createdAt), 'MMM d, h:mm a')}</span>
                    </div>
                    {editingCommentId === c.id ? (
                      <div>
                        <textarea value={editingCommentText} onChange={e => setEditingCommentText(e.target.value)} rows={3} autoFocus
                          style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 6, padding: '8px 10px', fontSize: 14, resize: 'none', outline: 'none', color: '#b6c2cf' }} />
                        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                          <button onClick={() => saveComment(c.id)} style={saveBtnStyle}>Save</button>
                          <button onClick={() => setEditingCommentId(null)} style={cancelBtnStyle}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 6, padding: '8px 12px', fontSize: 14, color: '#b6c2cf', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{c.text}</div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                          <button onClick={() => { setEditingCommentId(c.id); setEditingCommentText(c.text); }} style={{ fontSize: 12, color: '#738496', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Edit</button>
                          <button onClick={() => deleteComment(c.id)} style={{ fontSize: 12, color: '#738496', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Delete</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </Section>
          </div>

          {/* Sidebar actions */}
          <div style={{ width: 196, flexShrink: 0, padding: '20px 16px 20px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 }}>Add to card</div>

            {[
              { icon: <Users size={14} />, label: 'Members', panel: 'members' },
              { icon: <Tag size={14} />, label: 'Labels', panel: 'labels' },
              { icon: <CheckSquare size={14} />, label: 'Checklist', panel: 'checklist' },
              { icon: <Clock size={14} />, label: 'Dates', panel: 'dates' },
              { icon: <Paperclip size={14} />, label: 'Attachment', panel: 'attachment' },
              { icon: <span style={{ fontSize: 14 }}>🎨</span>, label: 'Cover', panel: 'cover' },
            ].map(({ icon, label, panel }) => (
              <button key={panel} onClick={() => { if (panel === 'attachment') { fileRef.current?.click(); return; } setActivePanel(activePanel === panel ? null : panel); }}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 4, fontSize: 13, color: '#b6c2cf', cursor: 'pointer', textAlign: 'left', marginBottom: 2 }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.16)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}>
                {icon} {label}
              </button>
            ))}
            <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleAttachment} />

            {/* Panels */}
            {activePanel === 'members' && (
              <Panel title="Members" onClose={() => setActivePanel(null)}>
                {boardMembers.map(m => {
                  const active = card.members?.some(cm => cm.id === m.id);
                  return (
                    <div key={m.id} onClick={() => toggleMember(m)}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 4, cursor: 'pointer', marginBottom: 2, background: active ? 'rgba(87,157,255,0.15)' : 'transparent' }}
                      onMouseEnter={e => !active && (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
                      onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: m.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700 }}>{m.initials}</div>
                      <span style={{ fontSize: 13, flex: 1, color: '#b6c2cf' }}>{m.name}</span>
                      {active && <Check size={14} color="#579dff" />}
                    </div>
                  );
                })}
              </Panel>
            )}

            {activePanel === 'labels' && (
              <Panel title="Labels" onClose={() => setActivePanel(null)}>
                {board?.Labels?.map(label => {
                  const active = card.Labels?.some(l => l.id === label.id);
                  return (
                    <div key={label.id} onClick={() => toggleLabel(label)}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 6px', borderRadius: 4, cursor: 'pointer', marginBottom: 4 }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ height: 28, flex: 1, borderRadius: 4, background: label.color, display: 'flex', alignItems: 'center', paddingLeft: 10 }}>
                        <span style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>{label.name}</span>
                      </div>
                      {active && <Check size={14} color="#579dff" />}
                    </div>
                  );
                })}
              </Panel>
            )}

            {activePanel === 'checklist' && (
              <Panel title="Add checklist" onClose={() => setActivePanel(null)}>
                <form onSubmit={createChecklist}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', marginBottom: 4 }}>Title</div>
                  <input autoFocus value={newClTitle} onChange={e => setNewClTitle(e.target.value)}
                    style={{ width: '100%', background: '#22272b', border: '2px solid #579dff', borderRadius: 4, padding: '6px 8px', fontSize: 13, color: '#b6c2cf', outline: 'none', marginBottom: 8 }} />
                  <button type="submit" style={saveBtnStyle}>Add</button>
                </form>
              </Panel>
            )}

            {activePanel === 'dates' && (
              <Panel title="Dates" onClose={() => setActivePanel(null)}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', marginBottom: 4 }}>Due date</div>
                <input type="date" value={dueDate} onChange={e => saveDueDate(e.target.value)}
                  style={{ width: '100%', background: '#22272b', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 4, padding: '6px 8px', fontSize: 13, color: '#b6c2cf', outline: 'none', marginBottom: 8, colorScheme: 'dark' }} />
                {dueDate && <button onClick={() => saveDueDate('')} style={cancelBtnStyle}>Remove date</button>}
              </Panel>
            )}

            {activePanel === 'cover' && (
              <Panel title="Cover" onClose={() => setActivePanel(null)}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', marginBottom: 6 }}>Colors</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                  {COVER_COLORS.map(c => (
                    <button key={c} onClick={() => setCover(c)}
                      style={{ height: 32, borderRadius: 4, background: c, border: card.coverColor === c ? '3px solid #fff' : 'none', cursor: 'pointer', boxShadow: card.coverColor === c ? `0 0 0 2px ${c}` : 'none' }} />
                  ))}
                </div>
                {card.coverColor && <button onClick={removeCover} style={cancelBtnStyle}>Remove cover</button>}
              </Panel>
            )}

            {/* Actions section */}
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#738496', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 6 }}>Actions</div>
              <button onClick={archiveCard}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'rgba(253,100,90,0.08)', border: 'none', borderRadius: 4, fontSize: 13, color: '#f87462', cursor: 'pointer', textAlign: 'left' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(253,100,90,0.18)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(253,100,90,0.08)'}>
                <Archive size={14} /> Archive
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, action, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9fadbc' }}>
          {icon}
          <span style={{ fontWeight: 600, fontSize: 16, color: '#b6c2cf' }}>{title}</span>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Panel({ title, onClose, children }) {
  return (
    <div style={{ background: '#282e33', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 8, padding: 12, marginTop: 4, marginBottom: 4, boxShadow: '0 8px 24px rgba(0,0,0,0.4)', animation: 'fadeIn 0.15s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#9fadbc' }}>{title}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9fadbc', padding: 2, borderRadius: 4 }}><X size={14} /></button>
      </div>
      {children}
    </div>
  );
}

const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)', zIndex: 2000, overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '48px 16px 32px', backdropFilter: 'blur(2px)' };
const modalStyle = { background: '#282e33', borderRadius: 12, width: '100%', maxWidth: 768, position: 'relative', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', alignSelf: 'flex-start', maxHeight: 'calc(100vh - 80px)', overflow: 'hidden' };
const metaLabel = { fontSize: 11, fontWeight: 600, color: '#9fadbc', textTransform: 'uppercase', letterSpacing: 0.5 };
const saveBtnStyle = { background: '#579dff', color: '#1d2125', border: 'none', borderRadius: 4, padding: '6px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 };
const cancelBtnStyle = { background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 4, padding: '6px 12px', fontSize: 13, color: '#b6c2cf', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 };
