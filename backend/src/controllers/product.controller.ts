import { Request, Response } from 'express';
import prisma from '../config/prisma';

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, description, price, stock, category } = req.body;
    if (!name || price == null || stock == null) {
      return res.status(400).json({ message: 'name, price and stock are required' });
    }

    const product = await prisma.product.create({
      data: { name, description, price: Number(price), stock: Number(stock), category }
    });

    return res.status(201).json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { name, description, price, stock, category } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: { name, description, price: price !== undefined ? Number(price) : undefined, stock: stock !== undefined ? Number(stock) : undefined, category }
    });

    return res.json(product);
  } catch (err: any) {
    console.error(err);
    if (err.code === 'P2025') return res.status(404).json({ message: 'Product not found' });
    return res.status(500).json({ message: 'Server error' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    return res.json({ message: 'Deleted' });
  } catch (err: any) {
    console.error(err);
    if (err.code === 'P2025') return res.status(404).json({ message: 'Product not found' });
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getProduct = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const listProducts = async (req: Request, res: Response) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
    const search = String(req.query.search || '').trim();
    const category = req.query.category as string | undefined;

    const where: any = {};
    if (search) where.name = { contains: search, mode: 'insensitive' };
    if (category) where.category = category;

    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' }
      }),
      prisma.product.count({ where })
    ]);

    return res.json({ page, limit, total, items });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
