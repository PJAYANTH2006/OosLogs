const Log = require('../models/Log');

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const createLog = asyncHandler(async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400);
    throw new Error('Log data is required');
  }

  const log = await Log.create(req.body);
  res.status(201).json(log);
});

const getLogs = asyncHandler(async (req, res) => {
  const filter = {};
  const { search, environment, status } = req.query;

  if (environment !== undefined && environment !== '') {
    if (typeof environment !== 'string' || !['dev', 'staging', 'prod'].includes(environment)) {
      res.status(400);
      throw new Error('Invalid environment filter');
    }

    filter.environment = environment;
  }

  if (status !== undefined && status !== '') {
    if (typeof status !== 'string' || !['healthy', 'degraded', 'down'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status filter');
    }

    filter.status = status;
  }

  if (search !== undefined) {
    if (typeof search !== 'string') {
      res.status(400);
      throw new Error('Invalid search filter');
    }

    const term = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (term) {
      const searchRegex = new RegExp(term, 'i');
      filter.$or = [
        { serviceName: searchRegex },
        { version: searchRegex },
      ];
    }
  }

  const logs = await Log.find(filter).sort({ createdAt: -1 }).limit(200);
  res.status(200).json(logs);
});

const getLogById = asyncHandler(async (req, res) => {
  const log = await Log.findById(req.params.id);

  if (!log) {
    res.status(404);
    throw new Error('Log not found');
  }

  res.status(200).json(log);
});

const updateLog = asyncHandler(async (req, res) => {
  const log = await Log.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!log) {
    res.status(404);
    throw new Error('Log not found');
  }

  res.status(200).json(log);
});

const deleteLog = asyncHandler(async (req, res) => {
  const log = await Log.findByIdAndDelete(req.params.id);

  if (!log) {
    res.status(404);
    throw new Error('Log not found');
  }

  res.status(200).json({ message: 'Log deleted successfully' });
});

module.exports = {
  createLog,
  getLogs,
  getLogById,
  updateLog,
  deleteLog,
};
