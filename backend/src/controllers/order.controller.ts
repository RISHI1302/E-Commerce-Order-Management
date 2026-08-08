import { Request, Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

// Payload: { items: [{ productId, quantity }] }
export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Order items required' });

    // Load products and validate stock
    const productIds = items.map((i: any) => Number(i.productId));
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

    const productMap = new Map<number, any>();
    products.forEach(p => productMap.set(p.id, p));

    for (const it of items) {
      const pid = Number(it.productId);
      const qty = Number(it.quantity);
      const p = productMap.get(pid);
      if (!p) return res.status(400).json({ message: `Product ${pid} not found` });
      if (p.stock < qty) return res.status(400).json({ message: `Insufficient stock for product ${p.id}` });
    }

    // Calculate total
    let total = 0;
    const orderItemsData = items.map((it: any) => {
      const p = productMap.get(Number(it.productId));
      const qty = Number(it.quantity);
      const priceAtPurchase = p.price;
      total += priceAtPurchase * qty;
      return { productId: p.id, quantity: qty, priceAtPurchase };
    });

    // Create order and decrement stocks in transaction
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          total,
          items: {
            create: orderItemsData.map((oi) => ({ productId: oi.productId, quantity: oi.quantity, priceAtPurchase: oi.priceAtPurchase }))
          }
        },
        include: { items: true }
      });

      // decrement product stock
      for (const oi of orderItemsData) {
        await tx.product.update({ where: { id: oi.productId }, data: { stock: { decrement: oi.quantity } } as any });
      }

      return order;
    });

    return res.status(201).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getOrderDetails = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } }, user: { select: { id: true, email: true } } }
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    // Allow only owner to view
    if (order.userId !== userId) return res.status(403).json({ message: 'Forbidden' });

    return res.json(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getMyOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const orders = await prisma.order.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, include: { items: { include: { product: true } } } });
    return res.json(orders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.userId !== userId) return res.status(403).json({ message: 'Forbidden' });
    if (order.status === 'CANCELLED') return res.status(400).json({ message: 'Order already cancelled' });

    // Restore stock and set order status in transaction
    await prisma.$transaction(async (tx) => {
      for (const it of order.items) {
        await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity } } as any });
      }

      await tx.order.update({ where: { id }, data: { status: 'CANCELLED' } as any });
    });

    return res.json({ message: 'Order cancelled' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
