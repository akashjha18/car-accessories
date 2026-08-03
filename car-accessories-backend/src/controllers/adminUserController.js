const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      orders: {
        select: {
          id: true,
          orderNumber: true,
          orderStatus: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  });

  res.json({ success: true, data: users });
};

exports.getById = async (req, res) => {
  const id = parseInt(req.params.id);
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: {
        include: {
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!user) throw new ApiError(404, 'User not found.');

  res.json({ success: true, data: user });
};

exports.blockUser = async (req, res) => {
  const id = parseInt(req.params.id);
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new ApiError(404, 'User not found.');

  const updated = await prisma.user.update({
    where: { id },
    data: { status: user.status === 'active' ? 'blocked' : 'active' },
  });

  res.json({ success: true, data: updated });
};
