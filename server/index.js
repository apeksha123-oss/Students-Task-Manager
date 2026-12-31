require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const Task = mongoose.model('Task', new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false }
}));

app.get('/tasks', async (req, res) => res.json(await Task.find()));
app.post('/tasks', async (req, res) => res.status(201).json(await Task.create(req.body)));
app.put('/tasks/:id', async (req, res) =>
  res.json(await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })));
app.delete('/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.sendStatus(204);
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server is running')));