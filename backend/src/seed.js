const { Member, Board, BoardMember, List, Card, Label, CardLabel, CardMember, Checklist, ChecklistItem, Comment, Activity } = require('./models');

const DEFAULT_MEMBERS = [
  { name: 'Vikash Kumar', initials: 'VK', color: '#0052cc', isDefault: true },
  { name: 'Priya Sharma', initials: 'PS', color: '#00875a' },
  { name: 'Rahul Singh', initials: 'RS', color: '#b04632' },
  { name: 'Anita Patel', initials: 'AP', color: '#89609e' },
  { name: 'Dev Mehta', initials: 'DM', color: '#d29034' },
];

const LABEL_PRESETS = [
  { name: 'Bug', color: '#eb5a46' },
  { name: 'Feature', color: '#61bd4f' },
  { name: 'Design', color: '#c377e0' },
  { name: 'Urgent', color: '#f2d600' },
  { name: 'Review', color: '#0079bf' },
  { name: 'Blocked', color: '#ff9f1a' },
];

async function seed() {
  try {
    // Check if already seeded
    const existing = await Member.count();
    if (existing > 0) {
      console.log('✅ Database already seeded');
      return;
    }

    console.log('🌱 Seeding database...');

    // Create members
    const members = await Promise.all(DEFAULT_MEMBERS.map(m => Member.create(m)));
    const [vikash, priya, rahul, anita, dev] = members;

    // ── Board 1: My Trello Board ──────────────────────────────────────────────
    const board1 = await Board.create({
      title: 'My Trello Board',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      backgroundType: 'gradient',
    });
    await Promise.all(members.map(m => BoardMember.create({ boardId: board1.id, memberId: m.id, role: m.isDefault ? 'admin' : 'member' })));
    const labels1 = await Promise.all(LABEL_PRESETS.map(l => Label.create({ ...l, boardId: board1.id })));

    // Lists for board 1
    const todo = await List.create({ title: 'To Do', boardId: board1.id, position: 1000 });
    const inProg = await List.create({ title: 'In Progress', boardId: board1.id, position: 2000 });
    const review = await List.create({ title: 'In Review', boardId: board1.id, position: 3000 });
    const done = await List.create({ title: 'Done', boardId: board1.id, position: 4000 });

    // Cards - To Do
    const card1 = await Card.create({ title: 'Design new landing page', listId: todo.id, boardId: board1.id, position: 1000, description: 'Create a modern, responsive landing page design with hero section, features, and CTA.', dueDate: new Date(Date.now() + 3 * 86400000), coverColor: '#0079bf' });
    await CardLabel.create({ cardId: card1.id, labelId: labels1[0].id }); // Bug
    await CardLabel.create({ cardId: card1.id, labelId: labels1[2].id }); // Design
    await CardMember.create({ cardId: card1.id, memberId: anita.id });
    await CardMember.create({ cardId: card1.id, memberId: priya.id });

    const card2 = await Card.create({ title: 'Set up CI/CD pipeline', listId: todo.id, boardId: board1.id, position: 2000, description: 'Configure GitHub Actions for automated testing and deployment.' });
    await CardLabel.create({ cardId: card2.id, labelId: labels1[1].id }); // Feature
    await CardMember.create({ cardId: card2.id, memberId: rahul.id });

    const card3 = await Card.create({ title: 'Write unit tests for API', listId: todo.id, boardId: board1.id, position: 3000, dueDate: new Date(Date.now() - 86400000) }); // overdue
    await CardLabel.create({ cardId: card3.id, labelId: labels1[3].id }); // Urgent

    // Cards - In Progress
    const card4 = await Card.create({ title: 'Implement drag-and-drop', listId: inProg.id, boardId: board1.id, position: 1000, description: 'Use @hello-pangea/dnd for smooth drag and drop across lists and within lists.', coverColor: '#61bd4f' });
    await CardLabel.create({ cardId: card4.id, labelId: labels1[1].id });
    await CardMember.create({ cardId: card4.id, memberId: vikash.id });
    await CardMember.create({ cardId: card4.id, memberId: dev.id });

    const cl1 = await Checklist.create({ title: 'Implementation Steps', cardId: card4.id, position: 1000 });
    await ChecklistItem.create({ text: 'Install @hello-pangea/dnd', checklistId: cl1.id, position: 1000, isComplete: true });
    await ChecklistItem.create({ text: 'Implement list drag-drop', checklistId: cl1.id, position: 2000, isComplete: true });
    await ChecklistItem.create({ text: 'Implement card drag-drop', checklistId: cl1.id, position: 3000, isComplete: false });
    await ChecklistItem.create({ text: 'Persist order to backend', checklistId: cl1.id, position: 4000, isComplete: false });

    const card5 = await Card.create({ title: 'Database schema design', listId: inProg.id, boardId: board1.id, position: 2000, description: 'Design MySQL schema for boards, lists, cards and relations.' });
    await CardLabel.create({ cardId: card5.id, labelId: labels1[4].id });
    await CardMember.create({ cardId: card5.id, memberId: rahul.id });

    // Cards - In Review
    const card6 = await Card.create({ title: 'User authentication flow', listId: review.id, boardId: board1.id, position: 1000, description: 'JWT-based auth with login, register, and token refresh.' });
    await CardLabel.create({ cardId: card6.id, labelId: labels1[4].id }); // Review
    await CardMember.create({ cardId: card6.id, memberId: vikash.id });

    const card7 = await Card.create({ title: 'Responsive mobile layout', listId: review.id, boardId: board1.id, position: 2000, coverColor: '#c377e0' });
    await CardLabel.create({ cardId: card7.id, labelId: labels1[2].id }); // Design
    await CardMember.create({ cardId: card7.id, memberId: priya.id });

    // Cards - Done
    const card8 = await Card.create({ title: 'Project setup & scaffolding', listId: done.id, boardId: board1.id, position: 1000, dueDateComplete: true, dueDate: new Date(Date.now() - 5 * 86400000) });
    await CardLabel.create({ cardId: card8.id, labelId: labels1[1].id });
    await CardMember.create({ cardId: card8.id, memberId: vikash.id });

    const card9 = await Card.create({ title: 'Design system & color palette', listId: done.id, boardId: board1.id, position: 2000, dueDateComplete: true });
    await CardLabel.create({ cardId: card9.id, labelId: labels1[2].id });
    await CardMember.create({ cardId: card9.id, memberId: anita.id });

    // Comments
    await Comment.create({ cardId: card4.id, memberId: vikash.id, text: 'Started working on this. Using @hello-pangea/dnd — much better than react-beautiful-dnd.' });
    await Comment.create({ cardId: card4.id, memberId: dev.id, text: 'Make sure to handle the reorder API call after drop ends.' });
    await Comment.create({ cardId: card1.id, memberId: priya.id, text: 'I will handle the design mockups in Figma first before coding.' });

    // Activity
    await Activity.create({ type: 'created_board', boardId: board1.id, memberId: vikash.id, data: { boardTitle: board1.title } });
    await Activity.create({ type: 'created_card', boardId: board1.id, memberId: vikash.id, cardId: card1.id, data: { cardTitle: card1.title, listTitle: todo.title } });
    await Activity.create({ type: 'moved_card', boardId: board1.id, memberId: vikash.id, cardId: card4.id, data: { cardTitle: card4.title, from: 'To Do', to: 'In Progress' } });

    // ── Board 2: Sprint Planning ──────────────────────────────────────────────
    const board2 = await Board.create({ title: 'Sprint Planning', background: '#00875a', backgroundType: 'color' });
    await BoardMember.create({ boardId: board2.id, memberId: vikash.id, role: 'admin' });
    await BoardMember.create({ boardId: board2.id, memberId: rahul.id });
    await BoardMember.create({ boardId: board2.id, memberId: dev.id });

    const sprintLabels = await Promise.all(LABEL_PRESETS.map(l => Label.create({ ...l, boardId: board2.id })));
    const backlog = await List.create({ title: 'Backlog', boardId: board2.id, position: 1000 });
    const sprint = await List.create({ title: 'Sprint 1', boardId: board2.id, position: 2000 });
    const sprintDone = await List.create({ title: 'Completed', boardId: board2.id, position: 3000 });

    const sc1 = await Card.create({ title: 'API rate limiting', listId: backlog.id, boardId: board2.id, position: 1000 });
    await CardLabel.create({ cardId: sc1.id, labelId: sprintLabels[0].id });
    const sc2 = await Card.create({ title: 'Email notifications', listId: backlog.id, boardId: board2.id, position: 2000 });
    await CardLabel.create({ cardId: sc2.id, labelId: sprintLabels[1].id });
    const sc3 = await Card.create({ title: 'Search functionality', listId: sprint.id, boardId: board2.id, position: 1000 });
    await CardMember.create({ cardId: sc3.id, memberId: dev.id });
    const sc4 = await Card.create({ title: 'Dashboard analytics', listId: sprint.id, boardId: board2.id, position: 2000, coverColor: '#d29034' });
    await CardMember.create({ cardId: sc4.id, memberId: rahul.id });
    const sc5 = await Card.create({ title: 'Initial project setup', listId: sprintDone.id, boardId: board2.id, position: 1000, dueDateComplete: true });
    await CardMember.create({ cardId: sc5.id, memberId: vikash.id });

    // ── Board 3: Daily Routine ────────────────────────────────────────────────
    const board3 = await Board.create({
      title: 'Daily Routine',
      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      backgroundType: 'gradient',
    });
    await BoardMember.create({ boardId: board3.id, memberId: vikash.id, role: 'admin' });
    const drLabels = await Promise.all(LABEL_PRESETS.map(l => Label.create({ ...l, boardId: board3.id })));
    const morning = await List.create({ title: 'Morning', boardId: board3.id, position: 1000 });
    const afternoon = await List.create({ title: 'Afternoon', boardId: board3.id, position: 2000 });
    const evening = await List.create({ title: 'Evening', boardId: board3.id, position: 3000 });

    await Card.create({ title: 'Morning workout', listId: morning.id, boardId: board3.id, position: 1000 });
    await Card.create({ title: 'Review daily goals', listId: morning.id, boardId: board3.id, position: 2000 });
    await Card.create({ title: 'Team standup', listId: afternoon.id, boardId: board3.id, position: 1000 });
    await Card.create({ title: 'Deep work session', listId: afternoon.id, boardId: board3.id, position: 2000 });
    await Card.create({ title: 'Read & learn', listId: evening.id, boardId: board3.id, position: 1000 });
    await Card.create({ title: 'Plan tomorrow', listId: evening.id, boardId: board3.id, position: 2000 });

    console.log('✅ Database seeded successfully!');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  }
}

module.exports = seed;
