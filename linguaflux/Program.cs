using linguaflux.Services;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;

namespace linguaflux
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebAssemblyHostBuilder.CreateDefault(args);
            builder.RootComponents.Add<App>("#app");
            builder.RootComponents.Add<HeadOutlet>("head::after");

            builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });
            builder.Services.AddScoped<LocalStorageService>();
            builder.Services.AddScoped<PopupService>();
            builder.Services.AddScoped<ToastService>();
            builder.Services.AddScoped<ThemeManager>();
            builder.Services.AddSingleton<TrainerService>();

            await builder.Build().RunAsync();
        }
    }
}