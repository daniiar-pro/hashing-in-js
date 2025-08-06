class CustomHashTable {
  /**
   * @param {number} [initialCapacity=50] - Initial number of buckets
   */
  constructor(initialCapacity = 50) {
    this._capacity = initialCapacity;
    this._buckets = Array.from({ length: this._capacity }, () => []);
    this._size = 0;
  }

  /**
   * Simple custom hash function: polynomial rolling hash
   * Distributes strings more uniformly than sum of codes
   * @param {string} key
   * @returns {number} bucket index
   */
  _hash(key) {
    const PRIME = 31;
    let hash = 0;
    for (const ch of key) {
      hash = (hash * PRIME + ch.charCodeAt(0)) % this._capacity;
    }
    return hash;
  }

  /**
   * current number of key-value pairs
   */
  get size() {
    return this._size;
  }

  /**
   * load factor = size / capacity
   */
  _loadFactor() {
    return this._size / this._capacity;
  }

  /**
   * Resize the table to new capacity and rehash all entries
   * @param {number} newCapacity
   */
  _resize(newCapacity) {
    const oldBuckets = this._buckets;
    this._capacity = newCapacity;
    this._buckets = Array.from({ length: this._capacity }, () => []);
    this._size = 0;
    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.insert(key, value);
      }
    }
  }

  /**
   * Insert or update a key-value pair
   * @param {string} key
   * @param {*} value
   */
  insert(key, value) {
    const index = this._hash(key);
    const bucket = this._buckets[index];
    for (const pair of bucket) {
      if (pair[0] === key) {
        pair[1] = value;
        return;
      }
    }
    bucket.push([key, value]);
    this._size++;

    if (this._loadFactor() > 0.75) {
      this._resize(this._capacity * 2);
    }
  }

  /**
   * Retrieve the value for a given key
   * @param {string} key
   * @returns {*} value or undefined if not found
   */
  get(key) {
    const index = this._hash(key);
    for (const [k, v] of this._buckets[index]) {
      if (k === key) return v;
    }
    return undefined;
  }

  /**
   * Delete a key-value pair
   * @param {string} key
   * @returns {boolean} true if deleted, false if not found
   */
  delete(key) {
    const index = this._hash(key);
    const bucket = this._buckets[index];
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this._size--;

        if (this._capacity > 10 && this._loadFactor() < 0.25) {
          this._resize(Math.floor(this._capacity / 2));
        }
        return true;
      }
    }
    return false;
  }

  /**
   * Iterate through all key-value pairs
   * @returns {IterableIterator<[string, *]>}
   */
  *entries() {
    for (const bucket of this._buckets) {
      for (const pair of bucket) {
        yield pair;
      }
    }
  }

  /**
   * Iterate through all keys
   * @returns {IterableIterator<string>}
   */
  *keys() {
    for (const [key] of this.entries()) {
      yield key;
    }
  }

  /**
   * Iterate through all values
   * @returns {IterableIterator<*>}
   */
  *values() {
    for (const [, value] of this.entries()) {
      yield value;
    }
  }

  /**
   * Print each bucket and its entries
   */
  display() {
    this._buckets.forEach((bucket, i) => {
      if (bucket.length) {
        console.log(i, bucket.map(([k, v]) => `[${k}: ${v}]`).join(", "));
      }
    });
  }
}

const ht = new CustomHashTable(5);
ht.insert("apple", 100);
ht.insert("banana", 200);
ht.insert("orange", 300);
ht.insert("lemon", 400);
ht.insert("grape", 500); // triggers resize

console.log([...ht.entries()]);
console.log(ht.get("orange")); // 300
console.log(ht.delete("banana")); // true
console.log(ht.size); // 4
for (const key of ht.keys()) console.log(key);
for (const value of ht.values()) console.log(value);
ht.display();
