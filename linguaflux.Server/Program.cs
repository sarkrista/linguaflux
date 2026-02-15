using DAL;
using DAL.Interfaces;
using DAL.Repositories;
using DAL.Services;
using linguaflux.Server.Converters;
using linguaflux.Server.Identity;
using linguaflux.Server.Identity.Authorization.Handlers;
using linguaflux.Server.Identity.Authorization.Requirements;
using linguaflux.Server.Identity.Services;
using linguaflux.Server.MappingProfiles;
using linguaflux.Server.Middleware;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Text.Json;

namespace linguaflux.Server
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("AllowClient", policy =>
                {
                    policy.WithOrigins("http://localhost:63984")
                          .AllowAnyHeader()
                          .AllowAnyMethod()
                          .AllowCredentials();
                });
            });

            builder.Services.AddControllers()
                .AddNewtonsoftJson(options =>
                {
                    options.SerializerSettings.Converters.Add(
                        new NullableStringToEnumConverter()
                    );
                });

            builder.Services.AddControllers()
                .AddJsonOptions(options =>
                {
                    options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
                });

            builder.Services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));
            builder.Services.AddDbContext<AppIdentityDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("DefaultConnection"),
                    sqlOptions => sqlOptions.MigrationsAssembly("linguaflux.Server")));

            builder.Services.AddIdentityCore<IdentityUser>()
                .AddEntityFrameworkStores<AppIdentityDbContext>()
                .AddSignInManager()
                .AddDefaultTokenProviders();

            builder.Services.AddHttpContextAccessor();

            builder.Services.AddScoped<IUserService, CurrentUserService>();

            builder.Services.AddScoped<UserDataRepository>();
            builder.Services.AddScoped<DictionaryRepository>();

            builder.Services.AddScoped<UserDataService>();
            builder.Services.AddScoped<DictionaryService>();

            builder.Services.AddScoped<AuthService>();

            // JWT Authentication
            var key = Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("JWT_SECRET"));
            builder.Services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(key)
                };

                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        context.Token = context.Request.Cookies["access_token"];
                        return Task.CompletedTask;
                    }
                };
            });

            // Add services
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();

            builder.Services.AddAuthorization(options =>
            {
                options.AddPolicy("DictionaryOwner", policy =>
                    policy.Requirements.Add(new DictionaryOwnerRequirement()));
            });

            builder.Services.AddSingleton<IAuthorizationHandler, DictionaryOwnerHandler>();

            builder.Services.AddAutoMapper(typeof(DictionaryMappingProfile));

            var app = builder.Build();

            app.UseMiddleware<ExceptionMiddleware>();

            // Enable Swagger middleware
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            // Db Migrations
            using (var scope = app.Services.CreateScope())
            {
                var services = scope.ServiceProvider;

                var appDb = services.GetRequiredService<AppDbContext>();
                var identityDb = services.GetRequiredService<AppIdentityDbContext>();

                appDb.Database.Migrate();
                identityDb.Database.Migrate();
            }

            app.UseDefaultFiles();
            app.UseStaticFiles();

            app.UseHttpsRedirection();

            app.UseCors("AllowClient");

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();

            app.MapFallbackToFile("/index.html");

            app.Run();
        }
    }
}
