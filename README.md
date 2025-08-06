# JavaScript Custom Hash Function

A JavaScript implementation of a hash table with a custom polynomial rolling hash function, separate chaining for collision resolution, dynamic resizing to maintain efficient load factors, and iterators for traversing keys, values, and entries.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Installation](#installation)
4. [Usage](#usage)
5. [Code Structure](#code-structure)
   - [Custom Hash Function](#custom-hash-function)
   - [Collision Handling](#collision-handling)
   - [Dynamic Resizing](#dynamic-resizing)
   - [Iterators](#iterators)
6. [API Reference](#api-reference)
   - `constructor(initialCapacity)`
   - `insert(key, value)`
   - `get(key)`
   - `delete(key)`
   - `size`
   - `entries()`, `keys()`, `values()`
   - `display()`
   - `_loadFactor`
   - `_resize(newCapacity)`
7. [Time Complexity (Big O)](#time-complexity-big-o)
8. [Error Handling](#error-handling)
9. [Test Cases & Expected Output](#test-cases--expected-output)

---

## Overview

This repository contains `CustomHashTable.js`, a from-scratch implementation of a hash table in JavaScript. It demonstrates:

- Designing a **custom hash function** for uniform key distribution.
- Handling **collisions** via separate chaining.
- Maintaining performance through **dynamic resizing** (auto-grow and auto-shrink).
- Providing **iterators** to traverse all entries, keys, or values.

Use this as an educational tool or as a lightweight map/dictionary alternative.

---

## Features

- **Polynomial Rolling Hash** for better spread than naive sum-of-characters.
- **Separate Chaining**: each bucket is an array of key–value pairs.
- **Dynamic Resizing**:
  - Upsize when load factor > 0.75
  - Downsize when load factor < 0.25 (but never below 10 buckets)
- **Iterators**: `entries()`, `keys()`, and `values()` support `for…of` loops.
- **Debugging**: `display()` prints non-empty buckets and their contents.

---

## Installation

#### Clone the repository
```
git clone https://github.com/daniiar-pro/hashing-in-js.git
```

---

## Usage

```js

// Create a table (default capacity = 50)
const ht = new CustomHashTable();

// Insert key-value pairs
ht.insert('apple', 100);
ht.insert('banana', 200);
ht.insert('orange', 300);

// Retrieve
console.log(ht.get('banana')); // → 200

// Delete
ht.delete('apple');
console.log(ht.get('apple')); // → undefined

// Iterate
for (const [key, value] of ht.entries()) {
  console.log(key, value);
}

// Display internal buckets
ht.display();
```

---

## Code Structure

### Custom Hash Function

```js
_hash(key) {
  const PRIME = 31;
  let hash = 0;
  for (const ch of key) {
    hash = (hash * PRIME + ch.charCodeAt(0)) % this._capacity;
  }
  return hash;
}
```

- **Polynomial rolling**: multiplies the running hash by a prime (31) before adding each character code.
- **Modulo** by current capacity ensures index within `[0..capacity-1]`.
- **Uniformity**: reduces clustering compared to simple summation.

### Collision Handling

- **Separate chaining**: each bucket is an array. Colliding entries are appended.
- **Lookup** and **delete** scan only the target bucket, not the entire table.

### Dynamic Resizing

- **Load Factor** = _size_ / _capacity_.
- **Upsize**: when > 0.75 → double capacity and rehash all entries.
- **Downsize**: when < 0.25 → halve capacity (min 10) and rehash.

This ensures average-case O(1) operations remain efficient.

### Iterators

```js
*entries() { ... }
*keys() { ... }
*values() { ... }
```

- Implemented as generator functions. Use `for (const item of ht.keys()) { ... }`.

---

## API Reference

| Method / Property                       | Description                                                                              |
|-----------------------------------------|------------------------------------------------------------------------------------------|
| `new CustomHashTable(initialCapacity)`  | Creates a table with given bucket count (default 50).                                   |
| `insert(key, value)`                   | Insert or update the pair.                                                               |
| `get(key)`                             | Return the value or `undefined` if not found.                                            |
| `delete(key)`                          | Remove entry, return `true` if existed, else `false`.                                    |
| `size`                                 | Current number of stored entries.                                                        |
| `entries()`                            | Iterator of `[key, value]` pairs.                                                        |
| `keys()`                               | Iterator of keys.                                                                        |
| `values()`                             | Iterator of values.                                                                      |
| `display()`                            | Log non-empty buckets and their pairs for debugging.                                     |
| `_loadFactor()`                        | Returns current load factor (size/capacity) to assess table fullness.                    |
| `_resize(newCapacity)`                 | Internal: rehashes all entries into a new bucket array of `newCapacity`.                 |
---

## Time Complexity (Big O)

| Operation         | Average Case     | Worst Case        | Notes                                            |
|-------------------|------------------|-------------------|--------------------------------------------------|
| **insert**           | O(1) amortized   | O(n)              | Resizing or heavy collisions cause O(n).         |
| **get**           | O(1)             | O(n)              | All entries in one bucket (adversarial input).   |
| **delete**        | O(1)             | O(n)              | Same as lookup + removal.                        |
| **resize**        | O(n)             | —                 | Occurs infrequently, keeps amortized costs low.  |
| **iteration**     | O(n + k)         | —                 | Visits every bucket (n = capacity, k = size).    |

- **Hash function**: O(m) to hash a key of length _m_. Typically very fast.
- **Load factor** control keeps average operations near O(1).

---

## Error Handling

- **Non-string keys**: Keys are coerced to strings via `String(key)`.  
- **Deleting non-existent**: `delete` returns `false` and no exception thrown.  
- **Capacity floor**: never resize below 10 buckets to avoid pathological shrinking.

---

## Test Cases & Expected Output

```js
const ht = new CustomHashTable(5);
// Basic inserts
ht.insert('a', 1);
ht.insert('b', 2);
console.assert(ht.get('a') === 1);
console.assert(ht.get('c') === undefined);

// Update existing
ht.insert('a', 100);
console.assert(ht.get('a') === 100);

// Deletion
console.assert(ht.delete('b') === true);
console.assert(ht.delete('b') === false);

// Collision handling (force two keys into same bucket)
const key1 = 'Aa';
const key2 = 'BB'; // same poly hash mod small capacity
ht.insert(key1, 10);
ht.insert(key2, 20);
console.assert(ht.get(key1) === 10);
console.assert(ht.get(key2) === 20);

// Resizing up and down
for (let i = 0; i < 100; i++) ht.insert('k' + i, i);
console.assert(ht.size === 102);
for (let i = 0; i < 100; i++) ht.delete('k' + i);
console.assert(ht.size === 2);

// Iterators
const keys = [...ht.keys()];
const values = [...ht.values()];
console.log(keys, values);

// Debug display
ht.display();
```

Most assertions should pass silently; mismatches will throw errors in the console.  
The `display()` call prints current non-empty buckets and their entries.

---

