import express, { type Request, type Response } from 'express';
import { ObjectId } from 'mongodb';

import { Sounding, logger } from '@zephyr/shared';
import { authenticateAdmin } from '../lib/adminAuth';

const router = express.Router();

type IdParams = { id: string };

type CreateSoundingBody = {
  name: string;
  coordinates: [number, number]; // [lng, lat]
  raspRegion: string;
  raspId: string;
};

type PatchSoundingBody = {
  __v?: number;
  name?: string;
  coordinates?: [number, number];
  raspRegion?: string;
  raspId?: string;
};

router.get('/', async (req: Request<Record<string, never>>, res: Response) => {
  const soundings = await Sounding.find().lean();
  res.json(soundings);
});

router.post(
  '/',
  async (req: Request<Record<string, never>, unknown, CreateSoundingBody>, res: Response) => {
    const user = authenticateAdmin(req);
    if (!user) {
      res.sendStatus(401);
      return;
    }

    const { name, coordinates, raspRegion, raspId } = req.body;

    logger.info(`Sounding added by ${user.username}: ${name} - ${raspRegion} - ${raspId}`, {
      service: 'admin'
    });

    const sounding = new Sounding({
      name,
      location: {
        type: 'Point',
        coordinates
      },
      raspRegion,
      raspId
    });

    try {
      await sounding.save();
      res.header('Location', `${req.protocol}://${req.get('host')}/soundings/${sounding._id}`);
      res.sendStatus(201);
    } catch (err) {
      res.status(500).json(err);
    }
  }
);

router.patch('/:id', async (req: Request<IdParams, unknown, PatchSoundingBody>, res: Response) => {
  const user = authenticateAdmin(req);
  if (!user) {
    res.sendStatus(401);
    return;
  }

  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    res.sendStatus(404);
    return;
  }

  const sounding = await Sounding.findOne({ _id: new ObjectId(id) });
  if (!sounding) {
    res.sendStatus(404);
    return;
  }

  const { __v, name, coordinates, raspRegion, raspId } = req.body;
  if (__v == null) {
    res.sendStatus(400);
    return;
  }
  if (sounding.__v !== __v) {
    res.sendStatus(409);
    return;
  }

  logger.info(`Sounding ${id} patched by ${user.username}: ${sounding.name}`, {
    service: 'admin'
  });

  if (name !== undefined) {
    sounding.name = name;
  }
  if (coordinates !== undefined) {
    sounding.location = { type: 'Point', coordinates };
  }
  if (raspRegion !== undefined) {
    sounding.raspRegion = raspRegion;
  }
  if (raspId !== undefined) {
    sounding.raspId = raspId;
  }

  try {
    await sounding.save();
    res.json(sounding.toObject());
  } catch (err) {
    res.status(500).json(err);
  }
});

router.delete('/:id', async (req: Request<IdParams, unknown, unknown>, res: Response) => {
  const user = authenticateAdmin(req);
  if (!user) {
    res.sendStatus(401);
    return;
  }

  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    res.sendStatus(404);
    return;
  }

  const sounding = await Sounding.findOne({ _id: new ObjectId(id) }).lean();
  if (!sounding) {
    res.sendStatus(404);
    return;
  }

  logger.info(`Sounding deleted by ${user.username}: ${sounding.name} - ${id}`, {
    service: 'admin'
  });

  await Sounding.deleteOne({ _id: new ObjectId(id) });
  res.sendStatus(204);
});

router.get('/:id', async (req: Request<IdParams>, res: Response) => {
  const { id } = req.params;

  if (!ObjectId.isValid(id)) {
    res.sendStatus(404);
    return;
  }

  const sounding = await Sounding.findOne({ _id: new ObjectId(id) }).lean();
  if (!sounding) {
    res.sendStatus(404);
    return;
  }

  res.json(sounding);
});

export default router;
