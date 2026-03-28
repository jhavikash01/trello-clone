const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// ─── Member (no auth, sample users) ──────────────────────────────────────────
const Member = sequelize.define('Member', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  initials: { type: DataTypes.STRING(4), allowNull: false },
  color: { type: DataTypes.STRING, defaultValue: '#0079bf' },
  isDefault: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

// ─── Board ────────────────────────────────────────────────────────────────────
const Board = sequelize.define('Board', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  background: { type: DataTypes.STRING, defaultValue: '#0079bf' },
  backgroundType: { type: DataTypes.ENUM('color', 'gradient', 'image'), defaultValue: 'color' },
  isStarred: { type: DataTypes.BOOLEAN, defaultValue: false },
  closedAt: { type: DataTypes.DATE, defaultValue: null },
}, { timestamps: true });

// ─── BoardMember ──────────────────────────────────────────────────────────────
const BoardMember = sequelize.define('BoardMember', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  boardId: { type: DataTypes.UUID, allowNull: false },
  memberId: { type: DataTypes.UUID, allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'member'), defaultValue: 'member' },
}, { timestamps: false });

// ─── List ─────────────────────────────────────────────────────────────────────
const List = sequelize.define('List', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  position: { type: DataTypes.FLOAT, defaultValue: 0 },
  boardId: { type: DataTypes.UUID, allowNull: false },
  isArchived: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

// ─── Card ─────────────────────────────────────────────────────────────────────
const Card = sequelize.define('Card', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, defaultValue: null },
  position: { type: DataTypes.FLOAT, defaultValue: 0 },
  listId: { type: DataTypes.UUID, allowNull: false },
  boardId: { type: DataTypes.UUID, allowNull: false },
  dueDate: { type: DataTypes.DATE, defaultValue: null },
  dueDateComplete: { type: DataTypes.BOOLEAN, defaultValue: false },
  coverColor: { type: DataTypes.STRING, defaultValue: null },
  coverImage: { type: DataTypes.STRING, defaultValue: null },
  isArchived: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { timestamps: true });

// ─── Label ────────────────────────────────────────────────────────────────────
const Label = sequelize.define('Label', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, defaultValue: '' },
  color: { type: DataTypes.STRING, allowNull: false },
  boardId: { type: DataTypes.UUID, allowNull: false },
}, { timestamps: false });

// ─── CardLabel ────────────────────────────────────────────────────────────────
const CardLabel = sequelize.define('CardLabel', {
  cardId: { 
    type: DataTypes.UUID, 
    primaryKey: true 
  },
  labelId: { 
    type: DataTypes.UUID, 
    primaryKey: true 
  },
}, { timestamps: false });

// ─── CardMember ───────────────────────────────────────────────────────────────
const CardMember = sequelize.define('CardMember', {
  cardId: { 
    type: DataTypes.UUID, 
    primaryKey: true 
  },
  memberId: { 
    type: DataTypes.UUID, 
    primaryKey: true 
  },
}, { timestamps: false });

// ─── Checklist ────────────────────────────────────────────────────────────────
const Checklist = sequelize.define('Checklist', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING, allowNull: false },
  cardId: { type: DataTypes.UUID, allowNull: false },
  position: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { timestamps: true });

// ─── ChecklistItem ────────────────────────────────────────────────────────────
const ChecklistItem = sequelize.define('ChecklistItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  text: { type: DataTypes.STRING, allowNull: false },
  isComplete: { type: DataTypes.BOOLEAN, defaultValue: false },
  checklistId: { type: DataTypes.UUID, allowNull: false },
  position: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { timestamps: false });

// ─── Comment ──────────────────────────────────────────────────────────────────
const Comment = sequelize.define('Comment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  text: { type: DataTypes.TEXT, allowNull: false },
  cardId: { type: DataTypes.UUID, allowNull: false },
  memberId: { type: DataTypes.UUID, allowNull: false },
}, { timestamps: true });

// ─── Activity ─────────────────────────────────────────────────────────────────
const Activity = sequelize.define('Activity', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.STRING, allowNull: false },
  data: { type: DataTypes.JSON, defaultValue: {} },
  cardId: { type: DataTypes.UUID, defaultValue: null },
  boardId: { type: DataTypes.UUID, allowNull: false },
  memberId: { type: DataTypes.UUID, allowNull: false },
}, { timestamps: true });

// ─── Attachment ───────────────────────────────────────────────────────────────
const Attachment = sequelize.define('Attachment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  mimeType: { type: DataTypes.STRING },
  size: { type: DataTypes.INTEGER },
  cardId: { type: DataTypes.UUID, allowNull: false },
  memberId: { type: DataTypes.UUID, allowNull: false },
}, { timestamps: true });

// ─── Associations ─────────────────────────────────────────────────────────────
Board.hasMany(BoardMember, { foreignKey: 'boardId' });
BoardMember.belongsTo(Board, { foreignKey: 'boardId' });
BoardMember.belongsTo(Member, { foreignKey: 'memberId' });
Member.hasMany(BoardMember, { foreignKey: 'memberId' });

Board.hasMany(List, { foreignKey: 'boardId' });
List.belongsTo(Board, { foreignKey: 'boardId' });

List.hasMany(Card, { foreignKey: 'listId' });
Card.belongsTo(List, { foreignKey: 'listId' });
Board.hasMany(Card, { foreignKey: 'boardId' });
Card.belongsTo(Board, { foreignKey: 'boardId' });

Board.hasMany(Label, { foreignKey: 'boardId' });
Label.belongsTo(Board, { foreignKey: 'boardId' });

Card.belongsToMany(Label, { through: CardLabel, foreignKey: 'cardId' });
Label.belongsToMany(Card, { through: CardLabel, foreignKey: 'labelId' });

Card.belongsToMany(Member, { through: CardMember, foreignKey: 'cardId', as: 'members' });
Member.belongsToMany(Card, { through: CardMember, foreignKey: 'memberId' });

Card.hasMany(Checklist, { foreignKey: 'cardId' });
Checklist.belongsTo(Card, { foreignKey: 'cardId' });
Checklist.hasMany(ChecklistItem, { foreignKey: 'checklistId', as: 'items' });
ChecklistItem.belongsTo(Checklist, { foreignKey: 'checklistId' });

Card.hasMany(Comment, { foreignKey: 'cardId' });
Comment.belongsTo(Card, { foreignKey: 'cardId' });
Comment.belongsTo(Member, { foreignKey: 'memberId' });

Board.hasMany(Activity, { foreignKey: 'boardId' });
Activity.belongsTo(Member, { foreignKey: 'memberId' });

Card.hasMany(Attachment, { foreignKey: 'cardId' });
Attachment.belongsTo(Card, { foreignKey: 'cardId' });
Attachment.belongsTo(Member, { foreignKey: 'memberId' });

module.exports = {
  sequelize, Member, Board, BoardMember, List, Card,
  Label, CardLabel, CardMember, Checklist, ChecklistItem,
  Comment, Activity, Attachment,
};
