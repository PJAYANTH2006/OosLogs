const express = require('express');
const {
  createLog,
  getLogs,
  getLogById,
  updateLog,
  deleteLog,
} = require('../controllers/logController');

const router = express.Router();

router.route('/')
  .post(createLog)
  .get(getLogs);

router.route('/:id')
  .get(getLogById)
  .put(updateLog)
  .patch(updateLog)
  .delete(deleteLog);

module.exports = router;
