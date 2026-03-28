const { Card, Label, CardLabel, CardMember, Member, Checklist, ChecklistItem, Comment, Activity, Attachment } = require('../models');

const fullCardInclude = [
  { model: Label, through: { attributes: [] } },
  { model: Member, as: 'members', through: { attributes: [] }, attributes: ['id', 'name', 'initials', 'color'] },
  {
    model: Checklist, order: [['position', 'ASC']],
    include: [{ model: ChecklistItem, as: 'items', order: [['position', 'ASC']] }],
  },
  { model: Comment, include: [{ model: Member, attributes: ['id', 'name', 'initials', 'color'] }], order: [['createdAt', 'DESC']] },
  { model: Attachment, include: [{ model: Member, attributes: ['id', 'name', 'initials'] }] },
];

exports.createCard = async (req, res) => {
  try {
    const { title, listId, boardId } = req.body;
    const maxPos = await Card.max('position', { where: { listId } }) || 0;
    const card = await Card.create({ title, listId, boardId, position: maxPos + 1000 });
    await Activity.create({ type: 'created_card', boardId, cardId: card.id, memberId: req.member.id, data: { cardTitle: title } });
    res.status(201).json({ ...card.toJSON(), Labels: [], members: [], Checklists: [], Attachments: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCard = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id, { include: fullCardInclude });
    if (!card) return res.status(404).json({ message: 'Card not found' });
    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCard = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    await card.update(req.body);
    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.archiveCard = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id);
    if (!card) return res.status(404).json({ message: 'Card not found' });
    await card.update({ isArchived: true });
    res.json({ message: 'Card archived' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.reorderCards = async (req, res) => {
  try {
    const { cards } = req.body;
    await Promise.all(cards.map(c => Card.update({ position: c.position, listId: c.listId }, { where: { id: c.id } })));
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Labels
exports.addLabel = async (req, res) => {
  try {
    const { labelId } = req.body;
    const [, created] = await CardLabel.findOrCreate({ where: { cardId: req.params.id, labelId } });
    res.json({ message: created ? 'Label added' : 'Already exists' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeLabel = async (req, res) => {
  try {
    await CardLabel.destroy({ where: { cardId: req.params.id, labelId: req.params.labelId } });
    res.json({ message: 'Label removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Members
exports.addMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    await CardMember.findOrCreate({ where: { cardId: req.params.id, memberId } });
    const member = await Member.findByPk(memberId, { attributes: ['id', 'name', 'initials', 'color'] });
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    await CardMember.destroy({ where: { cardId: req.params.id, memberId: req.params.memberId } });
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Checklists
exports.createChecklist = async (req, res) => {
  try {
    const { title } = req.body;
    const card = await Card.findByPk(req.params.id);
    const maxPos = await Checklist.max('position', { where: { cardId: req.params.id } }) || 0;
    const cl = await Checklist.create({ title, cardId: req.params.id, position: maxPos + 1000 });
    await Activity.create({ type: 'added_checklist', boardId: card.boardId, cardId: card.id, memberId: req.member.id, data: { title } });
    res.status(201).json({ ...cl.toJSON(), items: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteChecklist = async (req, res) => {
  try {
    await ChecklistItem.destroy({ where: { checklistId: req.params.checklistId } });
    await Checklist.destroy({ where: { id: req.params.checklistId } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addChecklistItem = async (req, res) => {
  try {
    const { text } = req.body;
    const maxPos = await ChecklistItem.max('position', { where: { checklistId: req.params.checklistId } }) || 0;
    const item = await ChecklistItem.create({ text, checklistId: req.params.checklistId, position: maxPos + 1000 });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateChecklistItem = async (req, res) => {
  try {
    const item = await ChecklistItem.findByPk(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    await item.update(req.body);
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteChecklistItem = async (req, res) => {
  try {
    await ChecklistItem.destroy({ where: { id: req.params.itemId } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Comments
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const card = await Card.findByPk(req.params.id);
    const comment = await Comment.create({ text, cardId: req.params.id, memberId: req.member.id });
    await Activity.create({ type: 'commented', boardId: card.boardId, cardId: card.id, memberId: req.member.id, data: { text: text.slice(0, 50) } });
    const full = await Comment.findByPk(comment.id, { include: [{ model: Member, attributes: ['id', 'name', 'initials', 'color'] }] });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateComment = async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    await comment.update({ text: req.body.text });
    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    await Comment.destroy({ where: { id: req.params.commentId } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
