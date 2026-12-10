using DAL.Models.Domain;

namespace DAL.Services;

public class PracticeSession
{
    public DateTime StartAt { get; set; } = DateTime.UtcNow;
    public DateTime? FinishAt { get; set; }
    public bool IsCompleted { get; set; }

    public TimeSpan Duration { get; set; }
}

public class PracticeService
{
    public Task<List<Term>> BeginPracticeAsync(
        int dictionaryId,
        // PracticeMode mode,
        CancellationToken cancellationToken = default)
    {
        throw new NotImplementedException();
    }

    // public async Task<PracticeResult> FinishPracticeAsync(CancellationToken cancellationToken = default)
    public Task FinishPracticeAsync(CancellationToken cancellationToken = default)
    {
        var result = new PracticeResult
        {
            // UserId = GetCurrentUserIdOrSessionId(),
            // Score = score,
            // Duration = duration,
            // CompletedAt = DateTime.UtcNow
        };

        // Note: No need to persist the full session result; only apply data to analytics.
        // _db.QuizResults.Add(result);
        // await _db.SaveChangesAsync(cancellationToken);

        return Task.CompletedTask;
    }

    public Task StopPracticeAsync(CancellationToken cancellationToken = default)
    {
        throw new NotImplementedException();
    }
}
