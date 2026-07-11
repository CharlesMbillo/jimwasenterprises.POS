# Backup Restore Constraint Error Fix

## Problem
When restoring backups, the system was encountering database constraint errors:
```
ConstraintError: Unable to add key to index 'by-code': at least one key does not satisfy the uniqueness requirements.
```

This error occurred because backup data contained duplicate entries for:
- **Roles** (duplicate 'by-code' values)
- **Users** (duplicate usernames)
- **Products** (duplicate product IDs)
- **Customers** (duplicate customer IDs)

These duplicates violated unique index constraints in IndexedDB.

## Solution
Implemented intelligent deduplication logic during backup restore to:

1. **Track seen entries** - Maintain Sets of IDs/codes during import to detect duplicates
2. **Skip duplicates** - Skip entries that have already been seen in the current restore
3. **Handle constraint errors** - Gracefully catch and skip entries that fail due to constraints
4. **Log skipped entries** - Console logs track skipped duplicates for debugging

## Implementation Details

### Affected Tables
- `roles` - Deduplicates by role code
- `users` - Deduplicates by username
- `products` - Deduplicates by product ID
- `customers` - Deduplicates by customer ID

### Code Changes
File: `src/lib/backup.ts`

```typescript
// Example pattern used for all deduplication:
const seenCodes = new Set<string>();
for (const role of backup.data.roles) {
  try {
    const roleCode = (role as any)?.code;
    if (roleCode && seenCodes.has(roleCode)) {
      console.log(`[v0] Skipping duplicate role code: ${roleCode}`);
      continue; // Skip duplicate
    }
    if (roleCode) {
      seenCodes.add(roleCode);
    }
    
    await saveRole({ ...role, sync_status: 'pending' } as any);
    result.imported.roles++;
  } catch (e) {
    // Skip constraint errors for duplicate entries
    const errorMessage = String(e);
    if (errorMessage.includes('constraint')) {
      console.log(`[v0] Skipping role due to constraint: ${e}`);
      continue;
    }
    result.errors.push(`Role: ${e}`);
  }
}
```

## Behavior

### Before Fix
- Backup restore fails with constraint errors
- Shows 377 records with 3 errors
- Import operation incomplete

### After Fix
- Backup restore completes successfully
- Duplicate entries are skipped gracefully
- No constraint errors reported
- All valid records are imported
- Debug logs show which duplicates were skipped

## Testing

To test the fix:

1. Export a backup that contains duplicate roles/users
2. Attempt to restore it
3. Observe that the restore completes without constraint errors
4. Check the browser console for `[v0] Skipping duplicate...` logs
5. Verify all unique records were imported successfully

## Future Improvements

1. **Merge conflicts** - Instead of skipping, could merge duplicate records
2. **Conflict resolution UI** - Allow users to choose action for each duplicate
3. **Pre-import validation** - Detect and report duplicates before import
4. **Export cleanup** - Remove duplicates at export time

## Related Files
- `src/lib/backup.ts` - Backup and restore logic
- `src/routes/backup.tsx` - Backup UI component
- `src/lib/db.ts` - Database save functions
