using Microsoft.AspNetCore.Components;

namespace linguaflux.Services;

public class PopupService
{
    private TaskCompletionSource<object?>? _tcs;

    public event Action<RenderFragment?>? OnShow;

    public void Close(object? result = null)
    {
        OnShow?.Invoke(null);
        _tcs?.TrySetResult(result);
    }

    public Task<TResult?> ShowAsync<TComponent, TResult>(Dictionary<string, object>? parameters = null)
            where TComponent : IComponent
    {
        _tcs?.TrySetCanceled();
        var tcs = new TaskCompletionSource<object?>();
        _tcs = tcs;

        RenderFragment content = builder =>
        {
            builder.OpenComponent(0, typeof(TComponent));
            if (parameters != null)
            {
                int seq = 1;
                foreach (var param in parameters)
                {
                    builder.AddAttribute(seq++, param.Key, param.Value);
                }
            }
            builder.CloseComponent();
        };

        OnShow?.Invoke(content);

        return tcs.Task.ContinueWith(t =>
        {
            if (t.IsCanceled || t.Result == null)
                return default;
            return (TResult)t.Result;
        });
    }
}