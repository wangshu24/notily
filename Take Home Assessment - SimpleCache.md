## Code Review

You are reviewing the following code submitted as part of a task to implement an item cache in a highly concurrent application. The anticipated load includes: thousands of reads per second, hundreds of writes per second, tens of concurrent threads.
Your objective is to identify and explain the issues in the implementation that must be addressed before deploying the code to production. Please provide a clear explanation of each issue and its potential impact on production behaviour.

```kotlin
import java.util.concurrent.ConcurrentHashMap

class SimpleCache<K, V> {
    private val cache = ConcurrentHashMap<K, CacheEntry<V>>()
    private val ttlMs = 60000 // 1 minute
    
    data class CacheEntry<V>(val value: V, val timestamp: Long)
    
    fun put(key: K, value: V) {
        cache[key] = CacheEntry(value, System.currentTimeMillis())
    }
    
    fun get(key: K): V? {
        val entry = cache[key]
        if (entry != null) {
            if (System.currentTimeMillis() - entry.timestamp < ttlMs) {
                return entry.value
            }
        }
        return null
    }
    
    fun size(): Int {
        return cache.size
    }
}
```

1. Cache invalidation Problems:
- The current implementations lack cache eviction on read expired entry and write for close to expiration

2. Misused of time utils for TTL
- Using the currentTimeMillis can lead to timestamp being backward or forward, leading to keys never expering or all being evicted, uncertain behaviour and random spike latency
- Better to use nanotime since all keys are within the same JVM cache instance

3. Non thread safe - race condition 
- There is no synchronized to guard the entries from being written while in read
- Addiotionally, we can add fuzzer to the TTL to have variants of TTL, avoiding mass key eviction

4. Size function is misleading
- Since expired entries are not evicted, size can return stale key included