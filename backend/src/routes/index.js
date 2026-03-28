const express = require('express');
const router = express.Router();
const dm = require('../middleware/defaultMember');
const boardCtrl = require('../controllers/boardController');
const listCtrl = require('../controllers/listController');
const cardCtrl = require('../controllers/cardController');
const multer = require('multer');
const path = require('path');
const { Attachment } = require('../models');

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Members (no auth)
router.get('/members', dm, boardCtrl.getAllMembers);
router.get('/me', dm, (req, res) => res.json(req.member));

// Boards
router.get('/boards', dm, boardCtrl.getBoards);
router.post('/boards', dm, boardCtrl.createBoard);
router.get('/boards/:id', dm, boardCtrl.getBoard);
router.put('/boards/:id', dm, boardCtrl.updateBoard);
router.delete('/boards/:id', dm, boardCtrl.deleteBoard);
router.post('/boards/:id/members', dm, boardCtrl.addMember);
router.delete('/boards/:id/members/:memberId', dm, boardCtrl.removeMember);
router.get('/boards/:id/activity', dm, boardCtrl.getActivity);
router.get('/boards/:id/search', dm, boardCtrl.searchCards);

// Lists
router.post('/lists', dm, listCtrl.createList);
router.put('/lists/:id', dm, listCtrl.updateList);
router.delete('/lists/:id', dm, listCtrl.archiveList);
router.post('/lists/reorder', dm, listCtrl.reorderLists);

// Cards
router.post('/cards', dm, cardCtrl.createCard);
router.get('/cards/:id', dm, cardCtrl.getCard);
router.put('/cards/:id', dm, cardCtrl.updateCard);
router.delete('/cards/:id', dm, cardCtrl.archiveCard);
router.post('/cards/reorder', dm, cardCtrl.reorderCards);

// Card labels
router.post('/cards/:id/labels', dm, cardCtrl.addLabel);
router.delete('/cards/:id/labels/:labelId', dm, cardCtrl.removeLabel);

// Card members
router.post('/cards/:id/members', dm, cardCtrl.addMember);
router.delete('/cards/:id/members/:memberId', dm, cardCtrl.removeMember);

// Checklists
router.post('/cards/:id/checklists', dm, cardCtrl.createChecklist);
router.delete('/cards/:id/checklists/:checklistId', dm, cardCtrl.deleteChecklist);
router.post('/cards/:id/checklists/:checklistId/items', dm, cardCtrl.addChecklistItem);
router.put('/cards/:id/checklists/:checklistId/items/:itemId', dm, cardCtrl.updateChecklistItem);
router.delete('/cards/:id/checklists/:checklistId/items/:itemId', dm, cardCtrl.deleteChecklistItem);

// Comments
router.post('/cards/:id/comments', dm, cardCtrl.addComment);
router.put('/cards/:id/comments/:commentId', dm, cardCtrl.updateComment);
router.delete('/cards/:id/comments/:commentId', dm, cardCtrl.deleteComment);

// Attachments
router.post('/cards/:id/attachments', dm, upload.single('file'), async (req, res) => {
  try {
    const att = await Attachment.create({
      name: req.file.originalname, url: `/uploads/${req.file.filename}`,
      mimeType: req.file.mimetype, size: req.file.size,
      cardId: req.params.id, memberId: req.member.id,
    });
    res.status(201).json(att);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/cards/:id/attachments/:attId', dm, async (req, res) => {
  try {
    await Attachment.destroy({ where: { id: req.params.attId } });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
