const prisma = require('../config/db');

exports.listActive = async (req, res) => {
  const categories = await prisma.category.findMany({
    where: { status: 'active' },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });
  res.json({ success: true, data: categories });
};
