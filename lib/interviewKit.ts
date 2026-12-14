// Ready-to-copy interview code. Every snippet fetches from the practice API on this site (/json/...).
export const API_BASE = "https://toolbox.otaga.in/json";

export interface Snippet { id: string; title: string; note: string; where: string; code: string }

export const SNIPPETS: Snippet[] = [
  {
    id: "master", title: "Master app: claims list (React Native)", where: "Paste into App.js on snack.expo.dev",
    note: "Covers useState, useEffect, API with error handling, debounce, filter, useMemo, reduce, add/delete/update, memo, useCallback, FlatList and StyleSheet. Numbers ① to ⑪ mark each concept.",
    code: String.raw`import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { View, Text, TextInput, Pressable, FlatList,
         ActivityIndicator, StyleSheet } from 'react-native';

const API = 'https://toolbox.otaga.in/json/claims';
const STATUSES = ['paid', 'denied', 'pending'];

// ① CUSTOM HOOK + DEBOUNCE + CLEANUP + CLOSURE
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay); // wait until typing stops
    return () => clearTimeout(t);                           // new key → cancel old timer
  }, [value, delay]);
  return debounced;
}

// ② PROPS + REACT.MEMO (row skips re-render if its props are the same)
const ClaimRow = memo(function ClaimRow({ claim, onToggle, onDelete }) {
  return (
    <View style={styles.row}>
      <Pressable style={{ flex: 1 }} onPress={() => onToggle(claim.id)}>
        <Text style={styles.name}>{claim.patient}</Text>
        <Text style={styles.sub}>₹{claim.amount} · tap to change status</Text>
      </Pressable>
      <Text style={[styles.badge, styles[claim.status]]}>{claim.status}</Text>
      <Pressable onPress={() => onDelete(claim.id)} hitSlop={10}>
        <Text style={styles.del}>✕</Text>
      </Pressable>
    </View>
  );
});

export default function App() {
  // ③ STATE (useState)
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');          // controlled input
  const [status, setStatus] = useState('all');
  const [newName, setNewName] = useState('');
  const search = useDebounce(query);

  // ④ API CALL: async/await + try/catch/finally + useCallback
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(API);
      if (!res.ok) throw new Error('Server error ' + res.status); // fetch doesn't throw on 404/500
      const data = await res.json();
      setClaims(data.map(c => ({ ...c, id: String(c.id) })));   // map → new array
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);                               // runs on success AND error
    }
  }, []);

  // ⑤ useEffect: load once when the screen opens
  useEffect(() => { load(); }, [load]);

  // ⑥ DERIVED STATE with useMemo: filter + search (not stored in state)
  const visible = useMemo(() => claims
      .filter(c => status === 'all' || c.status === status)
      .filter(c => c.patient.toLowerCase().includes(search.toLowerCase())),
    [claims, status, search]);

  // ⑦ REDUCE: total of denied claims
  const deniedTotal = useMemo(
    () => claims.filter(c => c.status === 'denied').reduce((sum, c) => sum + c.amount, 0),
    [claims]);

  // ⑧ CRUD with IMMUTABILITY (never push, always a new array/object)
  const addClaim = () => {
    const name = newName.trim();
    if (!name) return;                                  // validation
    setClaims(prev => [{ id: String(Date.now()), patient: name, amount: 1000, status: 'pending' }, ...prev]);
    setNewName('');
  };
  const deleteClaim = useCallback(id =>
    setClaims(prev => prev.filter(c => c.id !== id)), []);
  const toggleStatus = useCallback(id =>
    setClaims(prev => prev.map(c => c.id === id
      ? { ...c, status: STATUSES[(STATUSES.indexOf(c.status) + 1) % 3] }   // spread → new object
      : c)), []);

  // ⑨ CONDITIONAL RENDERING: loading / error / list
  if (loading && claims.length === 0)
    return <ActivityIndicator style={{ marginTop: 80 }} size="large" />;
  if (error)
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
        <Pressable onPress={load} style={styles.btn}><Text style={styles.btnText}>Retry</Text></Pressable>
      </View>
    );

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>My claims</Text>
      <Text style={styles.sub}>Denied amount: ₹{deniedTotal}</Text>

      <TextInput style={styles.input} value={query} onChangeText={setQuery}
                 placeholder="Search patient" />

      <View style={styles.chips}>
        {['all', ...STATUSES].map(s => (
          <Pressable key={s} onPress={() => setStatus(s)}
                     style={[styles.chip, status === s && styles.chipOn]}>
            <Text style={status === s ? { color: '#fff' } : null}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.addRow}>
        <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={newName}
                   onChangeText={setNewName} placeholder="New patient name" />
        <Pressable onPress={addClaim} style={styles.btn}><Text style={styles.btnText}>Add</Text></Pressable>
      </View>

      {/* ⑩ FLATLIST: virtualized list + stable keys + pull to refresh */}
      <FlatList
        data={visible}
        keyExtractor={c => c.id}
        renderItem={({ item }) =>
          <ClaimRow claim={item} onToggle={toggleStatus} onDelete={deleteClaim} />}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={<Text style={styles.sub}>No claims found</Text>}
      />
    </View>
  );
}

// ⑪ STYLESHEET + FLEXBOX (default direction is column)
const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, paddingTop: 50, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  sub: { color: '#666', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 10 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: '#ccc', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  chipOn: { backgroundColor: '#222', borderColor: '#222' },
  addRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  btn: { backgroundColor: '#222', borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center', paddingVertical: 10 },
  btnText: { color: '#fff', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
         borderBottomWidth: 1, borderBottomColor: '#eee' },
  name: { fontSize: 16, fontWeight: '600' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden', fontSize: 12 },
  paid: { backgroundColor: '#c8f2d9' }, denied: { backgroundColor: '#ffd1c7' }, pending: { backgroundColor: '#ffe7a8' },
  del: { fontSize: 18, color: '#999' },
});`,
  },
  {
    id: "template", title: "Template: fetch and show a list (S-E-L-S)", where: "React Native · snack.expo.dev",
    note: "State → Effect → Loading → Show. The answer to \"fetch data and show it in a list\".",
    code: String.raw`import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';

export default function App() {
  const [users, setUsers] = useState([]);          // S: state
  const [loading, setLoading] = useState(true);

  useEffect(() => {                                // E: effect, once
    fetch('https://toolbox.otaga.in/json/users')
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(err => console.log(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} />;   // L: loading

  return (                                         // S: show
    <View style={{ flex: 1, paddingTop: 50, paddingHorizontal: 16 }}>
      <FlatList
        data={users}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <Text style={{ padding: 10 }}>{item.name}</Text>}
      />
    </View>
  );
}`,
  },
  {
    id: "web", title: "Same list in React.js (web)", where: "React · any React project or stackblitz.com",
    note: "For a web question. Swap View, Text and FlatList for div, p and map.",
    code: String.raw`import { useState, useEffect } from 'react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('https://toolbox.otaga.in/json/users')
      .then(res => { if (!res.ok) throw new Error('Error ' + res.status); return res.json(); })
      .then(setUsers)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading…</p>;
  if (error) return <p>{error}</p>;
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name} – {u.email}</li>)}
    </ul>
  );
}`,
  },
  {
    id: "todo", title: "Todo: add, delete, toggle (CRUD + immutability)", where: "React Native · snack.expo.dev",
    note: "Never push. Always create a new array or object. Tap a task to tick it, long-press to delete it.",
    code: String.raw`import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, Pressable } from 'react-native';

export default function Todo() {
  const [text, setText] = useState('');
  const [todos, setTodos] = useState([]);

  const add = () => {
    if (!text.trim()) return;
    setTodos(prev => [...prev, { id: Date.now().toString(), text, done: false }]); // new array
    setText('');
  };
  const remove = id => setTodos(prev => prev.filter(t => t.id !== id));
  const toggle = id => setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));

  return (
    <View style={{ flex: 1, padding: 16, paddingTop: 50 }}>
      <TextInput value={text} onChangeText={setText} placeholder="New task"
                 style={{ borderWidth: 1, padding: 8, marginBottom: 8 }} />
      <Button title="Add" onPress={add} />
      <FlatList
        data={todos}
        keyExtractor={t => t.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => toggle(item.id)} onLongPress={() => remove(item.id)}>
            <Text style={{ padding: 10, textDecorationLine: item.done ? 'line-through' : 'none' }}>
              {item.text}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}`,
  },
  {
    id: "counter", title: "Counter (useState basics)", where: "React Native · snack.expo.dev",
    note: "Use the function form when the new value depends on the old one.",
    code: String.raw`import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 40 }}>{count}</Text>
      <Button title="+1" onPress={() => setCount(c => c + 1)} />
      <Button title="-1" onPress={() => setCount(c => c - 1)} />
      <Button title="Reset" onPress={() => setCount(0)} />
    </View>
  );
}`,
  },
  {
    id: "login", title: "Login form (controlled inputs, validation, loading)", where: "React Native · snack.expo.dev",
    note: "Type → Check → Wait → Token → Go. Posts to the practice login on this site: any valid email and a 6+ character password returns a demo token.",
    code: String.raw`import React, { useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  const onLogin = async () => {
    if (!email.includes('@')) return setError('Enter a valid email');
    if (password.length < 6) return setError('Password must be 6+ characters');
    try {
      setLoading(true); setError('');
      const res = await fetch('https://toolbox.otaga.in/json/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      // real app: save data.token in SecureStore, then router.replace('/home')
      setUser(data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Text style={{ marginTop: 80, textAlign: 'center' }}>Welcome, {user.email}!</Text>;
  return (
    <View style={{ flex: 1, padding: 16, paddingTop: 80, gap: 8 }}>
      <TextInput value={email} onChangeText={setEmail} placeholder="Email"
                 autoCapitalize="none" keyboardType="email-address" style={{ borderWidth: 1, padding: 8 }} />
      <TextInput value={password} onChangeText={setPassword} placeholder="Password"
                 secureTextEntry style={{ borderWidth: 1, padding: 8 }} />
      {error ? <Text style={{ color: 'red' }}>{error}</Text> : null}
      <Button title={loading ? 'Signing in…' : 'Login'} onPress={onLogin} disabled={loading} />
    </View>
  );
}`,
  },
  {
    id: "crud-api", title: "POST, PUT, DELETE with fetch", where: "JavaScript · browser console or programiz.com/javascript/online-compiler",
    note: "Create, update and delete calls. The practice API answers like a real one, but nothing is saved.",
    code: String.raw`const API = 'https://toolbox.otaga.in/json/posts';

async function demo() {
  // CREATE → 201 with a new id
  const created = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Hello', body: 'My first post', userId: 1 }),
  }).then(r => r.json());
  console.log('created', created);

  // UPDATE part of post 1 → PATCH (PUT replaces the whole post)
  const updated = await fetch(API + '/1', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'New title' }),
  }).then(r => r.json());
  console.log('updated', updated);

  // DELETE post 1
  const deleted = await fetch(API + '/1', { method: 'DELETE' }).then(r => r.json());
  console.log('deleted', deleted);
}
demo();`,
  },
  {
    id: "query", title: "Search, filter and pages with query params", where: "JavaScript · browser console or online compiler",
    note: "?q= searches every field, ?userId=1 filters, ?_limit= and ?_page= split the list into pages.",
    code: String.raw`const base = 'https://toolbox.otaga.in/json';

async function run() {
  const search = await fetch(base + '/users?q=kochi').then(r => r.json());
  console.log('in Kochi:', search.map(u => u.name));            // Anu Thomas, Joseph Mathew

  const mine = await fetch(base + '/todos?userId=1').then(r => r.json());
  console.log('todos of user 1:', mine.length);                 // 2

  const page2 = await fetch(base + '/posts?_limit=5&_page=2').then(r => r.json());
  console.log('page 2 ids:', page2.map(p => p.id));             // [6, 7, 8, 9, 10]
}
run();`,
  },
  {
    id: "js", title: "JavaScript coding questions", where: "JavaScript · programiz.com/javascript/online-compiler or the browser console",
    note: "Say your plan first, then write. The expected output is in the comment on each line.",
    code: String.raw`// 1. Reverse a string           → split, reverse, join
const reverse = s => s.split('').reverse().join('');
console.log(reverse('alan'));                 // 'nala'

// 2. Palindrome
const isPal = s => { const c = s.toLowerCase(); return c === c.split('').reverse().join(''); };
console.log(isPal('Madam'));                  // true

// 3. Remove duplicates           → a Set keeps only unique values
const unique = arr => [...new Set(arr)];
console.log(unique([1, 2, 2, 3, 3]));          // [1, 2, 3]

// 4. Largest number
const max = arr => arr.reduce((big, n) => (n > big ? n : big), arr[0]);
console.log(max([4, 9, 2]));                  // 9

// 5. Count each character
const countChars = s => {
  const map = {};
  for (const ch of s) map[ch] = (map[ch] || 0) + 1;
  return map;
};
console.log(countChars('apple'));             // { a: 1, p: 2, l: 1, e: 1 }

// 6. Count vowels
const vowels = s => (s.match(/[aeiou]/gi) || []).length;
console.log(vowels('Operomed'));              // 4

// 7. FizzBuzz                    → check 15 first
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log('FizzBuzz');
  else if (i % 3 === 0) console.log('Fizz');
  else if (i % 5 === 0) console.log('Buzz');
  else console.log(i);
}

// 8. Two Sum                     → remember what you've seen: O(n)
const twoSum = (arr, target) => {
  const seen = {};
  for (let i = 0; i < arr.length; i++) {
    const need = target - arr[i];
    if (need in seen) return [seen[need], i];
    seen[arr[i]] = i;
  }
  return null;
};
console.log(twoSum([2, 7, 11, 15], 9));       // [0, 1]

// 9. Flatten a nested array
console.log([1, [2, [3, [4]]]].flat(Infinity)); // [1, 2, 3, 4]

// 10. Second largest number
const second = arr => [...new Set(arr)].sort((a, b) => b - a)[1];
console.log(second([5, 1, 9, 9, 7]));          // 7

// 11. Debounce function          → closure remembers the timer
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// 12. Event loop output question
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);                               // 1 4 3 2  (normal → promise → timeout)`,
  },
  {
    id: "array", title: "Array methods on API data", where: "JavaScript · browser console or online compiler",
    note: "map, filter, reduce, find and sort on the practice users.",
    code: String.raw`fetch('https://toolbox.otaga.in/json/users')
  .then(res => res.json())
  .then(users => {
    const names = users.map(u => u.name);                            // map: change each
    const kochi = users.filter(u => u.address.city === 'Kochi');     // filter: keep some
    const one = users.find(u => u.id === 3);                         // find: first match
    const total = users.reduce((sum, u) => sum + u.id, 0);           // reduce: one value
    const sorted = [...users].sort((a, b) => a.name.localeCompare(b.name)); // copy, then sort
    console.log(names.length, kochi.length, one.name, total, sorted[0].name);
    // 10 2 'Fathima Rahman' 55 'Anu Thomas'
  });

// async/await version with error handling
async function getUsers() {
  try {
    const res = await fetch('https://toolbox.otaga.in/json/users');
    if (!res.ok) throw new Error('Status ' + res.status);
    return await res.json();
  } catch (e) {
    console.log('Failed:', e.message);
    return [];
  }
}
getUsers().then(users => console.log('loaded', users.length)); // loaded 10`,
  },
];
