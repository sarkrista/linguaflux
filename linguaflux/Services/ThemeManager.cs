using Microsoft.JSInterop;

namespace linguaflux.Services;

public enum Theme
{
    Auto,
    Light,
    Dark
}

public class ThemeManager
{
    private const string StorageKey = "pico-preferred-theme";
    private readonly IJSRuntime _js;

    public ThemeManager(IJSRuntime js)
    {
        _js = js;
    }

    public event Action? OnThemeChanged;

    public Theme CurrentPreference { get; private set; } = Theme.Auto;
    public bool IsDarkActive { get; private set; }

    public async Task InitializeAsync()
    {
        var saved = await _js.InvokeAsync<string?>("localStorage.getItem", StorageKey);

        CurrentPreference = saved switch
        {
            "light" => Theme.Light,
            "dark" => Theme.Dark,
            _ => Theme.Auto
        };

        await ApplyThemeAsync(CurrentPreference);
    }

    public async Task SetThemeAsync(Theme theme)
    {
        CurrentPreference = theme;

        if (theme == Theme.Auto)
        {
            await _js.InvokeVoidAsync("localStorage.removeItem", StorageKey);
        }
        else
        {
            await _js.InvokeVoidAsync("localStorage.setItem", StorageKey, theme.ToString().ToLower());
        }

        await ApplyThemeAsync(theme);
    }

    public async Task ToggleThemeAsync()
    {
        var next = IsDarkActive ? Theme.Light : Theme.Dark;
        await SetThemeAsync(next);
    }

    private async Task ApplyThemeAsync(Theme theme)
    {
        string effectiveTheme;

        if (theme == Theme.Auto)
        {
            var isSystemDark = await _js.InvokeAsync<bool>("eval", "window.matchMedia('(prefers-color-scheme: dark)').matches");
            effectiveTheme = isSystemDark ? "dark" : "light";
        }
        else
        {
            effectiveTheme = theme.ToString().ToLower();
        }

        await _js.InvokeVoidAsync("document.documentElement.setAttribute", "data-theme", effectiveTheme);

        IsDarkActive = effectiveTheme == "dark";
        OnThemeChanged?.Invoke();
    }
}