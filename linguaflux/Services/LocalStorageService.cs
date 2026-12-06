using linguaflux.Models;
using Microsoft.JSInterop;
using System.Net.Http.Json;
using System.Text.Json;

namespace linguaflux.Services;

public class LocalStorageService(IJSRuntime js, HttpClient http)
{
    private const string StorageKey = "linguaflux_data";
    public AppData Data { get; set; } = new();

    public async Task LoadAsync()
    {
        var json = await js.InvokeAsync<string?>("localStorage.getItem", StorageKey);
        if (!string.IsNullOrEmpty(json))
            Data = JsonSerializer.Deserialize<AppData>(json) ?? new();
    }

    public async Task PullFromServerAsync(string serverUrl)
    {
        var serverData = await http.GetFromJsonAsync<AppData>($"{serverUrl}/sync");
        if (serverData != null)
        {
            Data = serverData;
            await SaveAsync();
        }
    }

    public async Task PushToServerAsync(string serverUrl)
    {
        await SaveAsync();
        await http.PostAsJsonAsync($"{serverUrl}/sync", Data);
    }

    public async Task SaveAsync()
    {
        var json = JsonSerializer.Serialize(Data);
        await js.InvokeVoidAsync("localStorage.setItem", StorageKey, json);
    }
}