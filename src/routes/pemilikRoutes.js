const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/pemilikController');
const { no_wa, id } = require('./schema');

