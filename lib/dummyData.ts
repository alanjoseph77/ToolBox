// Free dummy data for practice and interviews, served at /json/<resource> (like jsonplaceholder).
// Everything here is made up: names, emails (example.com is reserved for examples) and phone numbers are not real.

export interface User { id: number; name: string; username: string; email: string; phone: string; website: string; address: { street: string; city: string; zipcode: string }; company: { name: string } }
export interface Post { id: number; userId: number; title: string; body: string }
export interface Todo { id: number; userId: number; title: string; completed: boolean }
export interface Product { id: number; name: string; category: string; price: number; rating: number; inStock: boolean }
export interface Claim { id: number; patient: string; amount: number; status: "paid" | "denied" | "pending"; date: string }

const people: [string, string, string, string][] = [
  ["Anu Thomas", "anu", "Kochi", "682001"], ["Rahul Nair", "rahul", "Thiruvananthapuram", "695001"], ["Fathima Rahman", "fathima", "Kozhikode", "673001"],
  ["Arjun Menon", "arjun", "Bengaluru", "560001"], ["Meera Pillai", "meera", "Chennai", "600001"], ["Joseph Mathew", "joseph", "Kochi", "682016"],
  ["Priya Iyer", "priya", "Mumbai", "400001"], ["Kiran Das", "kiran", "Kolkata", "700001"], ["Sana Khan", "sana", "Hyderabad", "500001"], ["Vivek Sharma", "vivek", "Delhi", "110001"],
];
const companies = ["Spice Garden Foods", "Blue Wave Tech", "Green Leaf Organics", "Metro Prints", "Sunrise Clinics", "Coastal Traders", "Pixel Studio", "River Logistics", "Lotus Textiles", "Peak Fitness"];
const streets = ["MG Road", "Market Road", "Beach Road", "Church Street", "Temple Road", "Station Road", "Park Avenue", "Lake View Road", "Gandhi Nagar", "Hill Street"];

export const users: User[] = people.map(([name, username, city, zipcode], i) => ({
  id: i + 1, name, username, email: `${username}@example.com`, phone: `+91 90000 0${String(1001 + i).padStart(4, "0")}`,
  website: `${username}.example.com`, address: { street: `${12 + i * 7} ${streets[i]}`, city, zipcode }, company: { name: companies[i] },
}));

const postTitles = [
  ["Getting started with React Native", "Set up Expo, create your first screen and run it on your phone in minutes."],
  ["Why useEffect runs twice in development", "React Strict Mode mounts components twice to find side effects. It does not happen in production."],
  ["Five array methods you use every day", "map, filter, reduce, find and sort cover most list work in JavaScript apps."],
  ["Handling API errors the right way", "fetch does not throw on 404 or 500, so always check res.ok before reading the body."],
  ["FlatList vs ScrollView", "FlatList renders only what is on screen, so it stays fast with long lists."],
  ["Debouncing a search box", "Wait until the user stops typing before calling the API, and cancel the old timer each time."],
  ["Keeping state immutable", "Never push into state arrays. Create a new array with spread, map or filter."],
  ["useMemo and useCallback in plain words", "useMemo remembers a value, useCallback remembers a function, both until their inputs change."],
  ["Building a login form", "Controlled inputs, simple validation, a loading state and clear error messages."],
  ["Async/await vs then", "Both work with promises. async/await reads top to bottom and pairs well with try/catch."],
];
export const posts: Post[] = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, userId: (i % 10) + 1, title: postTitles[i % 10][0] + (i >= 10 ? " (part 2)" : ""), body: postTitles[i % 10][1] }));

const todoTitles = ["Buy groceries", "Pay electricity bill", "Call the bank", "Finish the report", "Book train tickets", "Water the plants", "Renew the passport", "Reply to emails", "Go for a walk", "Back up the phone",
  "Update the resume", "Practise coding questions", "Clean the desk", "Plan the weekend trip", "Read one chapter", "Fix the bike tyre", "Send invoice to client", "Cook dinner", "Pay rent", "Learn one new shortcut"];
export const todos: Todo[] = todoTitles.map((title, i) => ({ id: i + 1, userId: (i % 10) + 1, title, completed: i % 3 === 0 }));

export const products: Product[] = [
  ["Masala Chai Pack", "Groceries", 249, 4.5, true], ["Cotton Kurti", "Clothing", 799, 4.2, true], ["Wireless Earbuds", "Electronics", 1499, 4.1, true], ["Steel Water Bottle", "Home", 399, 4.6, true],
  ["Running Shoes", "Footwear", 2199, 4.3, false], ["Coconut Oil 1 L", "Groceries", 320, 4.7, true], ["Phone Stand", "Electronics", 199, 3.9, true], ["Yoga Mat", "Fitness", 699, 4.4, true],
  ["Notebook Set", "Stationery", 149, 4.0, false], ["Ceramic Mug", "Home", 299, 4.5, true],
].map(([name, category, price, rating, inStock], i) => ({ id: i + 1, name, category, price, rating, inStock } as Product));

const statuses: Claim["status"][] = ["paid", "denied", "pending"];
export const claims: Claim[] = users.map((u, i) => ({ id: i + 1, patient: u.name, amount: (i + 1) * 1500, status: statuses[i % 3], date: `2026-11-${String(i + 1).padStart(2, "0")}` }));

/** Every resource served under /json/<name>. */
export const RESOURCES: Record<string, Record<string, unknown>[]> = {
  users: users as unknown as Record<string, unknown>[], posts: posts as unknown as Record<string, unknown>[], todos: todos as unknown as Record<string, unknown>[],
  products: products as unknown as Record<string, unknown>[], claims: claims as unknown as Record<string, unknown>[],
};
export const RESOURCE_NOTES: Record<string, string> = {
  users: "10 people with email, phone, address and company",
  posts: "20 blog posts, each with a userId",
  todos: "20 tasks with completed true or false",
  products: "10 shop products with price, rating and stock",
  claims: "10 insurance claims: paid, denied or pending",
};
