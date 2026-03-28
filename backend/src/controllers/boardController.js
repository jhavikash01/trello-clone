const { Board, BoardMember, List, Card, Label, Member, Activity, Checklist, ChecklistItem, Attachment } = require('../models');
const { Op } = require('sequelize');

const cardIncludes = [
  { model: Label, through: { attributes: [] } },
  { model: Member, as: 'members', through: { attributes: [] }, attributes: ['id', 'name', 'initials', 'color'] },
  { model: Checklist, include: [{ model: ChecklistItem, as: 'items', order: [['position', 'ASC']] }], order: [['position', 'ASC']] },
  { model: Attachment, attributes: ['id', 'name', 'url', 'mimeType', 'size'] },
];

exports.getBoards = async (req, res) => {
  try {
    const memberships = await BoardMember.findAll({ where: { memberId: req.member.id } });
    const boardIds = memberships.map(m => m.boardId);
    const boards = await Board.findAll({
      where: { id: boardIds, closedAt: null },
      include: [
        { model: BoardMember, include: [{ model: Member, attributes: ['id', 'name', 'initials', 'color'] }] },
      ],
      order: [['updatedAt', 'DESC']],
    });
    res.json(boards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllMembers = async (req, res) => {
  try {
    const members = await Member.findAll({ attributes: ['id', 'name', 'initials', 'color', 'isDefault'] });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createBoard = async (req, res) => {
  try {
    const { title, background, backgroundType } = req.body;
    const board = await Board.create({ title, background, backgroundType });
    await BoardMember.create({ boardId: board.id, memberId: req.member.id, role: 'admin' });
    const defaultLabels = [
      { color: '#61bd4f', name: 'Green' }, { color: '#f2d600', name: 'Yellow' },
      { color: '#ff9f1a', name: 'Orange' }, { color: '#eb5a46', name: 'Red' },
      { color: '#c377e0', name: 'Purple' }, { color: '#0079bf', name: 'Blue' },
    ];
    await Promise.all(defaultLabels.map(l => Label.create({ ...l, boardId: board.id })));
    await Activity.create({ type: 'created_board', boardId: board.id, memberId: req.member.id, data: { boardTitle: title } });
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id, {
      include: [
        { model: BoardMember, include: [{ model: Member, attributes: ['id', 'name', 'initials', 'color'] }] },
        { model: Label },
        {
          model: List,
          where: { isArchived: false },
          required: false,
          include: [{ model: Card, where: { isArchived: false }, required: false, include: cardIncludes }],
        },
      ],
    });
    if (!board) return res.status(404).json({ message: 'Board not found' });
    res.json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });
    await board.update(req.body);
    res.json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });
    await board.update({ closedAt: new Date() });
    res.json({ message: 'Board closed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { memberId } = req.body;
    const member = await Member.findByPk(memberId);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    const existing = await BoardMember.findOne({ where: { boardId: req.params.id, memberId } });
    if (existing) return res.status(409).json({ message: 'Already a member' });
    await BoardMember.create({ boardId: req.params.id, memberId });
    res.json({ message: 'Member added', member });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    await BoardMember.destroy({ where: { boardId: req.params.id, memberId: req.params.memberId } });
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getActivity = async (req, res) => {
  try {
    const activities = await Activity.findAll({
      where: { boardId: req.params.id },
      include: [{ model: Member, attributes: ['id', 'name', 'initials', 'color'] }],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.searchCards = async (req, res) => {
  try {
    const { q, label, member, due } = req.query;
    const where = { boardId: req.params.id, isArchived: false };
    if (q) where.title = { [Op.like]: `%${q}%` };
    if (due === 'overdue') where.dueDate = { [Op.lt]: new Date() };
    if (due === 'no_dates') where.dueDate = null;
    const cards = await Card.findAll({ where, include: cardIncludes });
    let result = cards;
    if (label) result = result.filter(c => c.Labels?.some(l => l.id === label));
    if (member) result = result.filter(c => c.members?.some(m => m.id === member));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
