require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const Task = mongoose.model('Task', new mongoose.Schema({
  title: { type: String, required: true },
  done: { type: Boolean, default: false },
  owner: { type: String, required: true } // whose task it is
}));

// every request must say who is asking
app.use((req, res, next) => {
  req.owner = req.get('x-user-id');
  if (!req.owner) return res.status(400).send('Missing user ID');
  next();
});

app.get('/tasks', async (req, res) => res.json(await Task.find({ owner: req.owner })));
app.post('/tasks', async (req, res) =>
  res.status(201).json(await Task.create({ title: req.body.title, owner: req.owner })));
app.put('/tasks/:id', async (req, res) => {
  const { title, done } = req.body;
  res.json(await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.owner }, { title, done }, { new: true, runValidators: true }));
});
app.delete('/tasks/:id', async (req, res) => {
  await Task.findOneAndDelete({ _id: req.params.id, owner: req.owner });
  res.sendStatus(204);
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server is running')));