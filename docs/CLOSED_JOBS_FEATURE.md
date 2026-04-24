# Closed Jobs Feature - Implementation Guide

## Overview

The UI now supports displaying error states for jobs that are no longer accepting applications, similar to how LinkedIn and other job boards handle expired postings.

## Frontend Implementation

### 1. Updated JobData Interface

```typescript
export interface JobData {
  id: string;
  title: string;
  company?: string;
  // ... other fields
  isAcceptingApplications?: boolean;    // NEW: defaults to true if not provided
  applicationDeadline?: string;         // NEW: optional deadline date (ISO format)
}
```

### 2. Visual Indicators

#### Job Card (Jobs List Page)
- **Closed Badge**: Red "Closed" badge displayed in top-right corner
- **Grayed Out**: Card has reduced opacity and gray background
- **Disabled Controls**: Checkbox and save button are disabled
- **Visual Feedback**: Border changes to red-tinted color

#### Job Detail Modal
- **Error Banner**: Red alert banner at top with warning icon
  - Shows: "This job is no longer accepting applications"
  - Displays deadline date if available
- **Disabled Actions**: Save and Select buttons are disabled
- **Clear Messaging**: Button text changes to "Not Accepting Applications"

### 3. Application Flow Protection

The system prevents applying to closed jobs at multiple levels:

```typescript
// Filters out closed jobs when applying
const jobsToApply = Array.from(selectedJobIds).filter(jobId => {
  const job = jobs.find(j => j.id === jobId)
  return job?.isAcceptingApplications !== false
})

// Shows toast notifications
if (closedJobsCount > 0) {
  toast.warning(`${closedJobsCount} closed jobs skipped`)
}
```

## Backend Integration

### Required API Changes

Update your jobs API endpoint to include the new fields:

#### Example Response:

```json
{
  "page": 1,
  "total": 100,
  "jobs": [
    {
      "id": "12345",
      "title": "Software Engineer",
      "company": "Tech Corp",
      "location": "Remote",
      "isAcceptingApplications": false,        // ← Mark as closed
      "applicationDeadline": "2025-01-15T00:00:00Z",  // ← Optional deadline
      "description": "...",
      "salaryRange": "$100K-150K"
    },
    {
      "id": "67890",
      "title": "Product Manager",
      "company": "Startup Inc",
      "location": "San Francisco, CA",
      "isAcceptingApplications": true,          // ← Still accepting
      "description": "...",
      "salaryRange": "$120K-180K"
    }
  ]
}
```

### Database Schema Suggestion

Add these columns to your jobs table:

```sql
ALTER TABLE jobs
ADD COLUMN is_accepting_applications BOOLEAN DEFAULT TRUE,
ADD COLUMN application_deadline TIMESTAMP;

-- Create index for filtering
CREATE INDEX idx_jobs_accepting ON jobs(is_accepting_applications);
```

### API Endpoint Logic

```python
# FastAPI example
@router.get("/api/jobs")
async def get_jobs(
    db: Session = Depends(get_db),
    include_closed: bool = False  # Optional: filter closed jobs
):
    query = db.query(Job)

    # Optionally filter out closed jobs by default
    if not include_closed:
        query = query.filter(Job.is_accepting_applications == True)

    jobs = query.all()

    return {
        "jobs": [
            {
                **job.dict(),
                "isAcceptingApplications": job.is_accepting_applications,
                "applicationDeadline": job.application_deadline.isoformat() if job.application_deadline else None
            }
            for job in jobs
        ]
    }
```

### Automatic Job Closure

You can automatically close jobs based on deadline:

```python
# Background task or cron job
def close_expired_jobs():
    from datetime import datetime

    db.query(Job).filter(
        Job.application_deadline < datetime.now(),
        Job.is_accepting_applications == True
    ).update({
        "is_accepting_applications": False
    })
    db.commit()
```

## Testing

### Manual Testing

1. **Test Closed Job Display**:
   ```json
   // POST /api/jobs (create test job)
   {
     "title": "Test Position",
     "company": "Test Corp",
     "isAcceptingApplications": false,
     "applicationDeadline": "2025-01-01T00:00:00Z"
   }
   ```

2. **Verify UI**:
   - Job card shows "Closed" badge
   - Clicking job shows error banner
   - Cannot select or save job
   - Trying to apply shows warning toast

3. **Test Mixed Selection**:
   - Select multiple jobs (some open, some closed)
   - Click "Apply to X Jobs"
   - Verify closed jobs are filtered out
   - Check toast notification shows count of skipped jobs

### Automated Tests

```typescript
// Frontend test example
describe('Closed Jobs', () => {
  it('should display closed badge for jobs not accepting applications', () => {
    const closedJob = {
      id: '123',
      title: 'Software Engineer',
      company: 'Tech Corp',
      isAcceptingApplications: false
    }

    render(<EnhancedJobCard job={closedJob} {...props} />)

    expect(screen.getByText('Closed')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).toBeDisabled()
  })

  it('should prevent applying to closed jobs', async () => {
    // Test application flow...
  })
})
```

## Edge Cases Handled

1. **Missing Field**: If `isAcceptingApplications` is not provided, defaults to `true` (backward compatible)
2. **Mixed Selection**: When applying to multiple jobs, closed jobs are filtered out automatically
3. **User Feedback**: Clear toast notifications when closed jobs are skipped
4. **Visual Clarity**: Multiple visual indicators (badge, disabled state, error banner)
5. **Accessibility**: Disabled buttons include proper `title` attributes for tooltips

## Benefits

✅ **User Experience**: Clear communication when jobs are no longer available
✅ **Data Integrity**: Prevents applying to expired postings
✅ **Professional UI**: Matches industry standards (LinkedIn, Indeed, etc.)
✅ **Backward Compatible**: Works with existing jobs (defaults to open)
✅ **Flexible**: Can set deadline dates or manually close jobs

## Future Enhancements

- [ ] Add "Notify me if reopens" feature
- [ ] Show "Recently closed" filter in search
- [ ] Track closure reasons (deadline, filled, cancelled)
- [ ] Analytics on job closure rates
- [ ] Bulk close jobs by company or criteria
