namespace linguaflux.Services;

public enum ToastLevel
{ Info, Success, Warning, Error }

public record ToastMessage(Guid Id, string Message, ToastLevel Level);

public class ToastService
{
    public event Action? OnChange;

    public List<ToastMessage> Messages { get; } = new();

    public void Error(string message, int durationMs = 5000) => Show(message, ToastLevel.Error, durationMs);

    public void Info(string message, int durationMs = 3500) => Show(message, ToastLevel.Info, durationMs);

    public void Remove(Guid id)
    {
        var item = Messages.FirstOrDefault(x => x.Id == id);
        if (item != null)
        {
            Messages.Remove(item);
            OnChange?.Invoke();
        }
    }

    public void Show(string message, ToastLevel level = ToastLevel.Info, int durationMs = 3500)
    {
        var toast = new ToastMessage(Guid.NewGuid(), message, level);
        Messages.Add(toast);
        OnChange?.Invoke();

        _ = RemoveAfterDelayAsync(toast.Id, durationMs);
    }

    public void Success(string message, int durationMs = 3500) => Show(message, ToastLevel.Success, durationMs);

    public void Warning(string message, int durationMs = 4000) => Show(message, ToastLevel.Warning, durationMs);

    private async Task RemoveAfterDelayAsync(Guid id, int delayMs)
    {
        await Task.Delay(delayMs);
        Remove(id);
    }
}