using DAL.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace linguaflux.Server.Identity
{
    public class CurrentUserService : IUserService
    {
        private readonly AppIdentityDbContext _context;

        public string? CurrentUserId { get; set; }
        public string? CurrentUserName { get; set; }

        public async Task<string?> GetUserNameByIdAsync(string userId)
        {
            var user = await _context.Users
           .Where(u => u.Id == userId)
           .Select(u => u.UserName)
           .FirstOrDefaultAsync();

            return user;
        }

        public async Task<Dictionary<string, string>> GetUsernamesByIdsAsync(IEnumerable<string> userIds)
        {
            var users = await _context.Users
                .Where(u => userIds.Contains(u.Id))
                .Select(u => new { u.Id, u.UserName })
                .ToListAsync();

            return users.ToDictionary(u => u.Id, u => u.UserName);
        }

        public CurrentUserService(AppIdentityDbContext context, IHttpContextAccessor accessor)
        {
            _context = context;

            CurrentUserId = accessor.HttpContext?
                .User?
                .FindFirstValue(ClaimTypes.NameIdentifier);

            CurrentUserName = accessor.HttpContext?
                .User?
                .Identity?
                .Name;
        }
    }
}
