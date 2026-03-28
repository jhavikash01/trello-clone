const { Member } = require('../models');

// No login required - automatically use the default member
const defaultMember = async (req, res, next) => {
  try {
    const member = await Member.findOne({ where: { isDefault: true } });
    if (!member) return res.status(500).json({ message: 'Default member not found. Please seed the database.' });
    req.member = member;
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = defaultMember;
