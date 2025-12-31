# Ocean Fish Delivery - Future Upgrades Plan

## Scaling Upgrades (When Needed)

For when traffic exceeds **200 concurrent users**:

### 1. Upgrade VPS
- **Current**: KVM 2 (2 cores, ~2-4GB RAM)
- **Upgrade to**: KVM 4 (4 cores, 8GB RAM) - ~$12-20/mo
- **Benefit**: Handles 400-500 concurrent users

### 2. Migrate to PostgreSQL
- **Current**: SQLite (single-file database)
- **Upgrade to**: PostgreSQL (multi-connection database)
- **Benefit**: Better concurrent write operations
- **Cost**: Free (just setup time)

### 3. Add Redis Caching
- **Purpose**: Cache frequently accessed data (fish menu, categories)
- **Benefit**: Reduces database load by 60-80%
- **Cost**: Free (just setup time)

---

## When to Upgrade?

| Sign | Action |
|------|--------|
| Response times > 3 seconds | Consider KVM 4 |
| Frequent "Too many requests" errors | Already fixed (rate limits increased) |
| Database lock errors in logs | Migrate to PostgreSQL |
| 200+ concurrent users regularly | Full scaling upgrade |

---

## Priority Order

1. [ ] Upgrade VPS to KVM 4 (easiest, most impact)
2. [ ] Migrate SQLite → PostgreSQL (medium effort)
3. [ ] Add Redis caching (optional optimization)

---

*Created: December 30, 2025*
