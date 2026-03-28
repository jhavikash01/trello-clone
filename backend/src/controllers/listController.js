const { List, Activity } = require('../models');

exports.createList = async (req, res) => {
  try {
    const { title, boardId } = req.body;
    const maxPos = await List.max('position', { where: { boardId } }) || 0;
    const list = await List.create({ title, boardId, position: maxPos + 1000 });
    await Activity.create({ type: 'created_list', boardId, memberId: req.member.id, data: { listTitle: title } });
    res.status(201).json({ ...list.toJSON(), Cards: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateList = async (req, res) => {
  try {
    const list = await List.findByPk(req.params.id);
    if (!list) return res.status(404).json({ message: 'List not found' });
    await list.update(req.body);
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.archiveList = async (req, res) => {
  try {
    const list = await List.findByPk(req.params.id);
    if (!list) return res.status(404).json({ message: 'List not found' });
    await list.update({ isArchived: true });
    res.json({ message: 'List archived' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.reorderLists = async (req, res) => {
  try {
    const { lists } = req.body;
    await Promise.all(lists.map(l => List.update({ position: l.position }, { where: { id: l.id } })));
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
