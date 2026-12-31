import { useEffect, useState } from 'react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/tasks';

// give each browser its own ID, created only once
let userId = localStorage.getItem('userId');
if (!userId) {
  userId = crypto.randomUUID();
  localStorage.setItem('userId', userId);
}

export default function App() {
  const [tasks, setTasks] = useState([]); // list of tasks
  const [title, setTitle] = useState(''); // text in the input box

  // get only this user's tasks
  const load = () => fetch(API, { headers: { 'x-user-id': userId } })
    .then(r => r.json()).then(setTasks);
  useEffect(() => { load(); }, []); // load when the page opens

  // send a change to the backend, then refresh the list
  const send = async (url, method, body) => {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify(body)
    });
    load();
  };

  const add = () => {
    if (!title.trim()) return; // ignore an empty task
    send(API, 'POST', { title });
    setTitle('');
  };

  const edit = t => {
    const next = prompt('Edit task', t.title);
    if (next?.trim()) send(`${API}/${t._id}`, 'PUT', { title: next });
  };

  return (
    <main>
      <h1>Student Task Manager</h1>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="New task" />
      <button onClick={add}>Add</button>
      <ul>
        {tasks.map(t => (
          <li key={t._id}>
            <input type="checkbox" checked={t.done}
              onChange={() => send(`${API}/${t._id}`, 'PUT', { done: !t.done })} />
            {t.title}
            <button onClick={() => edit(t)}>Edit</button>
            <button onClick={() => send(`${API}/${t._id}`, 'DELETE')}>Delete</button>
          </li>
        ))}
      </ul>
      <p style={{ position: 'fixed', right: 16, bottom: 10, margin: 0, color: 'white', fontSize: 14 }}>
        Made by Apeksha Malunjkar
      </p>
    </main>
  );
}