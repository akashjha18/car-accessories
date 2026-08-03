const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

exports.list = async (req, res) => {
  const addresses = await prisma.address.findMany({
    where: { userId: req.customer.id, status: 'active' },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ success: true, data: addresses });
};

exports.create = async (req, res) => {
  const { fullName, phone, addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault } = req.body;

  if (!fullName || !phone || !addressLine1 || !city || !state || !pincode) {
    throw new ApiError(422, 'Full name, phone, address, city, state, and pincode are required.');
  }

  // If this address is being set as default, clear the flag on any existing default first
  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: req.customer.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: req.customer.id,
      fullName,
      phone,
      addressLine1,
      addressLine2: addressLine2 || null,
      city,
      state,
      pincode,
      country: country || 'India',
      addressType: addressType || 'home',
      isDefault: !!isDefault,
    },
  });

  res.status(201).json({ success: true, data: address });
};

exports.update = async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.address.findFirst({ where: { id, userId: req.customer.id } });
  if (!existing) throw new ApiError(404, 'Address not found.');

  const { fullName, phone, addressLine1, addressLine2, city, state, pincode, country, addressType, isDefault } = req.body;

  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: req.customer.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  const updated = await prisma.address.update({
    where: { id },
    data: {
      fullName: fullName ?? existing.fullName,
      phone: phone ?? existing.phone,
      addressLine1: addressLine1 ?? existing.addressLine1,
      addressLine2: addressLine2 ?? existing.addressLine2,
      city: city ?? existing.city,
      state: state ?? existing.state,
      pincode: pincode ?? existing.pincode,
      country: country ?? existing.country,
      addressType: addressType ?? existing.addressType,
      isDefault: isDefault !== undefined ? !!isDefault : existing.isDefault,
    },
  });

  res.json({ success: true, data: updated });
};

exports.remove = async (req, res) => {
  const id = parseInt(req.params.id);
  const existing = await prisma.address.findFirst({ where: { id, userId: req.customer.id } });
  if (!existing) throw new ApiError(404, 'Address not found.');

  // Soft delete — keeps the row around in case it's referenced by a past order
  await prisma.address.update({ where: { id }, data: { status: 'inactive' } });

  res.json({ success: true, message: 'Address removed.' });
};
